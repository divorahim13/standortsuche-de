import { describe, expect, it } from "vitest";
import {
  buildLocationsGeoJson,
  buildPostgisSqlPreview,
  buildRadiusPolygonGeoJson,
  formatDistanceLabel,
  FRANKFURT_CENTER,
  haversineDistanceMeters,
  parseLocationsCsvText,
  SAMPLE_IMPORT_CSV,
  SEED_LOCATIONS,
} from "@/domain/geoMath";
import { createLocationSchema, nearbyQuerySchema } from "@/domain/schemas";

describe("geoMath & Zod spatial contracts", () => {
  it("computes realistic Haversine distance across Frankfurt am Main", () => {
    // Hauptbahnhof (50.1065, 8.6621) to Osthafen (50.1105, 8.7186) ~ 4.05 km
    const dist = haversineDistanceMeters(50.1065, 8.6621, 50.1105, 8.7186);
    expect(dist).toBeGreaterThan(3800);
    expect(dist).toBeLessThan(4300);
  });

  it("formats German meter & kilometer labels cleanly", () => {
    expect(formatDistanceLabel(420)).toBe("420 m");
    expect(formatDistanceLabel(2450)).toBe("2,45 km");
  });

  it("builds a closed 65-point GeoJSON polygon buffer circle", () => {
    const poly = buildRadiusPolygonGeoJson(FRANKFURT_CENTER.lat, FRANKFURT_CENTER.lng, 5000);
    expect(poly.geometry.type).toBe("Polygon");
    const ring = poly.geometry.coordinates[0] ?? [];
    expect(ring.length).toBe(65);
    expect(ring[0]).toEqual(ring[ring.length - 1]);
  });

  it("rejects out-of-range coordinates or radius via Zod", () => {
    const bad = nearbyQuerySchema.safeParse({
      lat: 120,
      lng: 8.6,
      radiusMeters: 5000,
    });
    expect(bad.success).toBe(false);

    const badCreate = createLocationSchema.safeParse({
      name: "A",
      category: "Depot",
      address: "Frankfurt",
      lat: 50.1,
      lng: 8.6,
    });
    expect(badCreate.success).toBe(false);
  });

  it("builds RFC 7946 GeoJSON FeatureCollection and SQL preview", () => {
    const fc = buildLocationsGeoJson(
      SEED_LOCATIONS.map((s) => ({ ...s, distanceMeters: 100 })),
    );
    expect(fc.type).toBe("FeatureCollection");
    expect(fc.features).toHaveLength(8);

    const sql = buildPostgisSqlPreview(50.1109, 8.6821, 5000, "Depot");
    expect(sql).toContain("ST_DWithin");
    expect(sql).toContain("ST_Distance");
    expect(sql).toContain("'Depot'");
  });

  it("parses valid CSV batch rows and flags out-of-range coordinates", () => {
    const ok = parseLocationsCsvText(SAMPLE_IMPORT_CSV);
    expect(ok.errors).toHaveLength(0);
    expect(ok.rows).toHaveLength(2);
    expect(ok.rows[0]?.name).toBe("Bockenheim E-Hub");

    const bad = parseLocationsCsvText(
      "name;address;lat;lng\nBad;Zeil;999;8.6",
    );
    expect(bad.rows).toHaveLength(0);
    expect(bad.errors).toHaveLength(1);
  });
});
