import { NextRequest, NextResponse } from "next/server";
import { haversineDistanceMeters } from "@/domain/geoMath";
import { routeEstimateQuerySchema } from "@/domain/schemas";
import type { RouteEstimate } from "@/domain/types";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const parsed = routeEstimateQuerySchema.safeParse({
    fromLat: searchParams.get("fromLat"),
    fromLng: searchParams.get("fromLng"),
    toLat: searchParams.get("toLat"),
    toLng: searchParams.get("toLng"),
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "VALIDATION_ERROR" }, { status: 400 });
  }

  const { fromLat, fromLng, toLat, toLng } = parsed.data;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3200);
    const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${fromLng},${fromLat};${toLng},${toLat}?overview=false`;
    const res = await fetch(osrmUrl, { signal: controller.signal, cache: "no-store" });
    clearTimeout(timer);

    if (res.ok) {
      const json = (await res.json()) as {
        routes?: Array<{ distance?: number; duration?: number }>;
      };
      const first = json.routes?.[0];
      if (first && typeof first.distance === "number" && typeof first.duration === "number") {
        const estimate: RouteEstimate = {
          distanceMeters: Math.round(first.distance),
          durationMinutes: Math.max(1, Math.round(first.duration / 60)),
          source: "osrm-driving",
        };
        return NextResponse.json(estimate);
      }
    }
  } catch {
    // Graceful fallback below
  }

  const straight = haversineDistanceMeters(fromLat, fromLng, toLat, toLng);
  const roadMeters = Math.round(straight * 1.28);
  const estimate: RouteEstimate = {
    distanceMeters: roadMeters,
    durationMinutes: Math.max(2, Math.round((roadMeters / 1000 / 32) * 60)),
    source: "estimated-road",
  };
  return NextResponse.json(estimate);
}
