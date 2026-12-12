import { NextRequest, NextResponse } from "next/server";
import { buildLocationsGeoJson, FRANKFURT_CENTER } from "@/domain/geoMath";
import { nearbyQuerySchema } from "@/domain/schemas";
import { queryNearbyLocations } from "@/lib/supabaseGeoStore";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const parsed = nearbyQuerySchema.safeParse({
    lat: searchParams.get("lat") ?? FRANKFURT_CENTER.lat,
    lng: searchParams.get("lng") ?? FRANKFURT_CENTER.lng,
    radiusMeters: searchParams.get("radiusMeters") ?? 25000,
    category: searchParams.get("category") ?? "Alle",
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "VALIDATION_ERROR" }, { status: 400 });
  }

  const result = await queryNearbyLocations(parsed.data);
  const geojson = buildLocationsGeoJson(result.locations);

  return new NextResponse(JSON.stringify(geojson, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/geo+json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="frankfurt-standorte.geojson"',
    },
  });
}
