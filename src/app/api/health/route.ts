import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabaseGeoStore";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "standortsuche-de",
    mode: isSupabaseConfigured() ? "supabase-postgis" : "local-geo-fallback",
    supabaseConfigured: isSupabaseConfigured(),
    region: "eu-central-1",
    timestamp: new Date().toISOString(),
  });
}
