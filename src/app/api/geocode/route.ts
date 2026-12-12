import { NextRequest, NextResponse } from "next/server";
import { DISTRICT_PRESETS, SEED_LOCATIONS } from "@/domain/geoMath";
import { geocodeQuerySchema } from "@/domain/schemas";
import type { GeocodeSuggestion } from "@/domain/types";

interface PhotonFeature {
  geometry?: { coordinates?: [number, number] };
  properties?: {
    name?: string;
    street?: string;
    housenumber?: string;
    postcode?: string;
    city?: string;
    district?: string;
    country?: string;
  };
}

export async function GET(req: NextRequest) {
  const qRaw = new URL(req.url).searchParams.get("q") ?? "";
  const parsed = geocodeQuerySchema.safeParse({ q: qRaw });
  if (!parsed.success) {
    return NextResponse.json({ suggestions: [] as GeocodeSuggestion[] });
  }

  const q = parsed.data.q;
  const suggestions: GeocodeSuggestion[] = [];

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&lat=50.1109&lon=8.6821&limit=5&lang=de`;
    const res = await fetch(url, { signal: controller.signal, cache: "no-store" });
    clearTimeout(timer);

    if (res.ok) {
      const json = (await res.json()) as { features?: PhotonFeature[] };
      for (const feat of json.features ?? []) {
        const coords = feat.geometry?.coordinates;
        const p = feat.properties;
        if (!coords || coords.length < 2) continue;
        const streetLine = [p?.street, p?.housenumber].filter(Boolean).join(" ");
        const label = p?.name || streetLine || p?.city || q;
        const subtitle = [streetLine !== label ? streetLine : "", p?.postcode, p?.city || p?.district]
          .filter(Boolean)
          .join(" · ");
        suggestions.push({
          label,
          subtitle: subtitle || "Rhein-Main / Deutschland",
          lat: Number(coords[1]),
          lng: Number(coords[0]),
          source: "photon-osm",
        });
      }
    }
  } catch {
    // Fall back cleanly to local Frankfurt index below
  }

  if (suggestions.length === 0) {
    const lower = q.toLowerCase();
    for (const preset of DISTRICT_PRESETS) {
      if (
        preset.label.toLowerCase().includes(lower) ||
        preset.subtitle.toLowerCase().includes(lower)
      ) {
        suggestions.push({
          label: preset.label,
          subtitle: preset.subtitle,
          lat: preset.lat,
          lng: preset.lng,
          source: "local-index",
        });
      }
    }
    for (const loc of SEED_LOCATIONS) {
      if (
        loc.name.toLowerCase().includes(lower) ||
        loc.address.toLowerCase().includes(lower)
      ) {
        suggestions.push({
          label: loc.name,
          subtitle: loc.address,
          lat: loc.lat,
          lng: loc.lng,
          source: "local-index",
        });
      }
    }
  }

  return NextResponse.json({ suggestions: suggestions.slice(0, 6) });
}
