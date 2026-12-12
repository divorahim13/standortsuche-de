import { NextRequest, NextResponse } from "next/server";
import { batchImportSchema } from "@/domain/schemas";
import { getServerAdminSession } from "@/lib/adminAuth";
import { batchInsertGeoLocations } from "@/lib/supabaseGeoStore";

export async function POST(req: NextRequest) {
  const session = await getServerAdminSession();
  if (!session.authenticated || !session.email) {
    return NextResponse.json(
      { error: "UNAUTHORIZED", message: "Admin-Anmeldung erforderlich." },
      { status: 401 },
    );
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const parsed = batchImportSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "VALIDATION_ERROR", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const result = await batchInsertGeoLocations(parsed.data.items, session.email);
  return NextResponse.json(result, { status: 201 });
}
