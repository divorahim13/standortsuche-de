import { NextRequest, NextResponse } from "next/server";
import { updateLocationSchema } from "@/domain/schemas";
import { getServerAdminSession } from "@/lib/adminAuth";
import { deleteGeoLocation, updateGeoLocation } from "@/lib/supabaseGeoStore";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  const session = await getServerAdminSession();
  if (!session.authenticated || !session.email) {
    return NextResponse.json(
      { error: "UNAUTHORIZED", message: "Admin-Anmeldung erforderlich." },
      { status: 401 },
    );
  }

  const { id } = await context.params;
  if (!id || id.length < 8) {
    return NextResponse.json({ error: "INVALID_ID" }, { status: 400 });
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const parsed = updateLocationSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "VALIDATION_ERROR", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const res = await updateGeoLocation(id, parsed.data, session.email);
  if (!res.ok) {
    return NextResponse.json({ error: res.error ?? "UPDATE_FAILED" }, { status: 404 });
  }
  return NextResponse.json(res);
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  const session = await getServerAdminSession();
  if (!session.authenticated || !session.email) {
    return NextResponse.json(
      { error: "UNAUTHORIZED", message: "Admin-Anmeldung erforderlich." },
      { status: 401 },
    );
  }

  const { id } = await context.params;
  if (!id || id.length < 8) {
    return NextResponse.json({ error: "INVALID_ID" }, { status: 400 });
  }

  const res = await deleteGeoLocation(id, session.email);
  if (!res.ok) {
    const status = res.error?.includes("Seed") ? 403 : 404;
    return NextResponse.json({ error: res.error ?? "DELETE_FAILED" }, { status });
  }
  return NextResponse.json({ ok: true, id });
}
