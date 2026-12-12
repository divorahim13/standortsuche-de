import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    openapi: "3.1.0",
    info: {
      title: "StandortSuche DE · Production Geo-Location & PostGIS API",
      version: "1.1.0",
      description:
        "Production REST API backed by PostgreSQL + PostGIS (Supabase eu-central-1), HMAC Admin Auth, Photon OSM Geocoding, OSRM Driving Estimates, Audit Log, and GeoJSON export.",
    },
    servers: [{ url: "/", description: "Active Next.js App Router Origin" }],
    paths: {
      "/api/health": { get: { summary: "Check PostGIS DB connection status" } },
      "/api/auth/session": {
        get: { summary: "Inspect Admin session status" },
        post: { summary: "Sign in to Admin mode (HMAC httpOnly cookie)" },
        delete: { summary: "Sign out" },
      },
      "/api/geocode": {
        get: { summary: "Live German address autocomplete via Photon OSM (Rhein-Main biased)" },
      },
      "/api/route-estimate": {
        get: { summary: "Calculate real road driving distance & duration via OSRM" },
      },
      "/api/locations": {
        get: { summary: "Spatial radius query via PostGIS ST_DWithin & ST_Distance" },
        post: { summary: "Admin-protected location insert via PostGIS ST_MakePoint" },
      },
      "/api/locations/import": {
        post: { summary: "Admin-protected batch CSV / JSON location import" },
      },
      "/api/locations/{id}": {
        patch: { summary: "Admin-protected status/notes update + audit log" },
        delete: { summary: "Admin-protected deletion of non-seed locations" },
      },
      "/api/locations/export": {
        get: { summary: "Download RFC 7946 GeoJSON FeatureCollection" },
      },
      "/api/audit": {
        get: { summary: "Read recent geo_audit_logs history" },
      },
    },
  });
}
