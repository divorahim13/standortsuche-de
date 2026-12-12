import { NextRequest, NextResponse } from "next/server";
import { FRANKFURT_CENTER } from "@/domain/geoMath";
import { createLocationSchema, nearbyQuerySchema } from "@/domain/schemas";
import { getServerAdminSession } from "@/lib/adminAuth";
import { insertGeoLocation, queryNearbyLocations } from "@/lib/supabaseGeoStore";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const parsed = nearbyQuerySchema.safeParse({
    lat: searchParams.get("lat") ?? FRANKFURT_CENTER.lat,
    lng: searchParams.get("lng") ?? FRANKFURT_CENTER.lng,
    radiusMeters: searchParams.get("radiusMeters") ?? 8000,
    category: searchParams.get("category") ?? "Alle",
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "VALIDATION_ERROR", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const result = await queryNearbyLocations(parsed.data);
  return NextResponse.json(result);
}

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

  const parsed = createLocationSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "VALIDATION_ERROR", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const created = await insertGeoLocation(parsed.data, session.email);
  return NextResponse.json(created, { status: 201 });
}
