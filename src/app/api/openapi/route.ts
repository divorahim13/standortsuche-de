import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    openapi: "3.1.0",
    info: {
      title: "StandortSuche DE · PostGIS & Geo-Location API",
      version: "1.0.0",
      description:
        "TypeScript REST API backed by PostgreSQL + PostGIS (Supabase eu-central-1) for spatial radius search (ST_DWithin / ST_Distance), GeoJSON export, and Standort CRUD.",
    },
    servers: [{ url: "/", description: "Active Next.js App Router Origin" }],
    paths: {
      "/api/health": {
        get: {
          summary: "Check PostGIS DB connection status",
          responses: { "200": { description: "Health & mode metadata" } },
        },
      },
      "/api/locations": {
        get: {
          summary: "Spatial radius query via PostGIS ST_DWithin & ST_Distance",
          parameters: [
            { name: "lat", in: "query", schema: { type: "number", example: 50.1109 } },
            { name: "lng", in: "query", schema: { type: "number", example: 8.6821 } },
            { name: "radiusMeters", in: "query", schema: { type: "number", example: 5000 } },
            {
              name: "category",
              in: "query",
              schema: { type: "string", enum: ["Alle", "Depot", "Ladepunkt", "Kundencenter"] },
            },
          ],
          responses: { "200": { description: "Ordered locations within spatial radius" } },
        },
        post: {
          summary: "Create a new geo-location using ST_SetSRID(ST_MakePoint(lng, lat), 4326)",
          responses: {
            "201": { description: "Created geo_locations row" },
            "400": { description: "Zod validation error" },
          },
        },
      },
      "/api/locations/{id}": {
        patch: {
          summary: "Update status (Aktiv/Wartung) or notes for a geo_location",
          responses: { "200": { description: "Updated" } },
        },
        delete: {
          summary: "Delete a custom geo_location record",
          responses: { "200": { description: "Deleted" }, "403": { description: "Seed rows protected" } },
        },
      },
      "/api/locations/export": {
        get: {
          summary: "Download matching points as RFC 7946 GeoJSON FeatureCollection",
          responses: { "200": { description: "application/geo+json payload" } },
        },
      },
    },
  });
}
