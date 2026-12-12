import type { DistrictPreset, GeoLocationItem } from "./types";

const EARTH_RADIUS_METERS = 6_371_000;

export const FRANKFURT_CENTER = {
  lat: 50.1109,
  lng: 8.6821,
} as const;

export const DISTRICT_PRESETS: readonly DistrictPreset[] = [
  {
    id: "ffm-zentrum",
    label: "Innenstadt / Zeil",
    subtitle: "Zentrum Frankfurt",
    lat: 50.1142,
    lng: 8.6819,
  },
  {
    id: "ffm-hbf",
    label: "Hauptbahnhof",
    subtitle: "Westend / Bahnhofsviertel",
    lat: 50.1071,
    lng: 8.6638,
  },
  {
    id: "ffm-messe",
    label: "Messe / Europaviertel",
    subtitle: "B2B Messe-Korridor",
    lat: 50.1119,
    lng: 8.6496,
  },
  {
    id: "ffm-osthafen",
    label: "Osthafen",
    subtitle: "Logistik-Korridor Ost",
    lat: 50.1105,
    lng: 8.7186,
  },
  {
    id: "ffm-airport",
    label: "CargoCity / Flughafen",
    subtitle: "Südwest Fracht-Hub",
    lat: 50.0507,
    lng: 8.5542,
  },
] as const;

export const SEED_LOCATIONS: readonly Omit<GeoLocationItem, "distanceMeters">[] = [
  {
    id: "11111111-1111-4111-8111-000000000001",
    name: "Hub Hauptbahnhof Süd",
    category: "Kundencenter",
    city: "Frankfurt am Main",
    address: "Mannheimer Str. 15, 60329 Frankfurt",
    status: "Aktiv",
    notes: "Zentraler Service- & Abholpunkt am Hbf",
    isSeed: true,
    lat: 50.1065,
    lng: 8.6621,
    createdAt: "2026-12-01T08:00:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-000000000002",
    name: "Cargo City Nord Depot",
    category: "Depot",
    city: "Frankfurt am Main",
    address: "CargoCity Nord Tor 25, 60549 Frankfurt",
    status: "Aktiv",
    notes: "24/7 Verteilzentrum Flughafen",
    isSeed: true,
    lat: 50.0507,
    lng: 8.5542,
    createdAt: "2026-12-01T08:05:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-000000000003",
    name: "Messe Schnellladepark",
    category: "Ladepunkt",
    city: "Frankfurt am Main",
    address: "Ludwig-Erhard-Anlage 1, 60327 Frankfurt",
    status: "Aktiv",
    notes: "8x 300 kW HPC Ladesäulen",
    isSeed: true,
    lat: 50.1119,
    lng: 8.6496,
    createdAt: "2026-12-01T08:10:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-000000000004",
    name: "Osthafen Logistik-Terminal",
    category: "Depot",
    city: "Frankfurt am Main",
    address: "Lindleystraße 12, 60314 Frankfurt",
    status: "Aktiv",
    notes: "Innenstadt-Mikrodepot Rhein-Main",
    isSeed: true,
    lat: 50.1105,
    lng: 8.7186,
    createdAt: "2026-12-01T08:15:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-000000000005",
    name: "Sachsenhausen Süd Hub",
    category: "Kundencenter",
    city: "Frankfurt am Main",
    address: "Mörfelder Landstraße 119, 60598 Frankfurt",
    status: "Aktiv",
    notes: "Kundenannahme & Paketstation",
    isSeed: true,
    lat: 50.0928,
    lng: 8.6795,
    createdAt: "2026-12-01T08:20:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-000000000006",
    name: "Industriepark Höchst Ladehof",
    category: "Ladepunkt",
    city: "Frankfurt am Main",
    address: "Brüningstraße 50, 65929 Frankfurt",
    status: "Wartung",
    notes: "Geplante Transformator-Wartung KW 51",
    isSeed: true,
    lat: 50.0977,
    lng: 8.5382,
    createdAt: "2026-12-01T08:25:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-000000000007",
    name: "Niederrad Büro-Campus",
    category: "Kundencenter",
    city: "Frankfurt am Main",
    address: "Lyoner Straße 20, 60528 Frankfurt",
    status: "Aktiv",
    notes: "B2B-Standort Bürostadt Niederrad",
    isSeed: true,
    lat: 50.0837,
    lng: 8.6285,
    createdAt: "2026-12-01T08:30:00.000Z",
  },
  {
    id: "11111111-1111-4111-8111-000000000008",
    name: "Offenbach Kaiserlei Hub",
    category: "Depot",
    city: "Offenbach am Main",
    address: "Berliner Straße 255, 63065 Offenbach",
    status: "Aktiv",
    notes: "Regional-Knotenpunkt Ost",
    isSeed: true,
    lat: 50.1072,
    lng: 8.7429,
    createdAt: "2026-12-01T08:35:00.000Z",
  },
] as const;

export function haversineDistanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_METERS * c * 10) / 10;
}

export function formatDistanceLabel(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(2).replace(".", ",")} km`;
}

export function buildRadiusPolygonGeoJson(
  centerLat: number,
  centerLng: number,
  radiusMeters: number,
  steps = 64,
): GeoJSON.Feature<GeoJSON.Polygon> {
  const coords: [number, number][] = [];
  const latRad = (centerLat * Math.PI) / 180;
  const degLat = radiusMeters / 111_320;
  const degLng = radiusMeters / (111_320 * Math.max(0.1, Math.cos(latRad)));

  for (let i = 0; i <= steps; i++) {
    const theta = (i / steps) * 2 * Math.PI;
    coords.push([
      centerLng + Math.cos(theta) * degLng,
      centerLat + Math.sin(theta) * degLat,
    ]);
  }

  return {
    type: "Feature",
    properties: { radiusMeters },
    geometry: {
      type: "Polygon",
      coordinates: [coords],
    },
  };
}

export function buildLocationsGeoJson(
  items: readonly GeoLocationItem[],
): GeoJSON.FeatureCollection<GeoJSON.Point> {
  return {
    type: "FeatureCollection",
    features: items.map((item) => ({
      type: "Feature",
      id: item.id,
      properties: {
        id: item.id,
        name: item.name,
        category: item.category,
        city: item.city,
        address: item.address,
        status: item.status,
        notes: item.notes,
        distanceMeters: item.distanceMeters,
        isSeed: item.isSeed,
      },
      geometry: {
        type: "Point",
        coordinates: [item.lng, item.lat],
      },
    })),
  };
}

export function buildPostgisSqlPreview(
  lat: number,
  lng: number,
  radiusMeters: number,
  category: string,
): string {
  const catFilter = category === "Alle" ? "NULL" : `'${category}'`;
  return `SELECT id, name, category, address, status,
  ROUND(ST_Distance(coordinates, ST_SetSRID(ST_MakePoint(${lng.toFixed(4)}, ${lat.toFixed(4)}), 4326)::geography)::numeric, 1) AS distance_meters
FROM public.geo_locations
WHERE ST_DWithin(coordinates, ST_SetSRID(ST_MakePoint(${lng.toFixed(4)}, ${lat.toFixed(4)}), 4326)::geography, ${Math.round(radiusMeters)})
  AND (${catFilter} IS NULL OR category = ${catFilter})
ORDER BY coordinates <-> ST_SetSRID(ST_MakePoint(${lng.toFixed(4)}, ${lat.toFixed(4)}), 4326)::geography;`;
}
