import crypto from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  buildPostgisSqlPreview,
  haversineDistanceMeters,
  SEED_LOCATIONS,
} from "@/domain/geoMath";
import type {
  GeoCategory,
  GeoLocationItem,
  GeoStatus,
  SpatialSearchQuery,
  SpatialSearchResponse,
} from "@/domain/types";

interface RpcRadiusRow {
  id: string;
  name: string;
  category: GeoCategory;
  city: string;
  address: string;
  status: GeoStatus;
  notes: string;
  is_seed: boolean;
  lat: number;
  lng: number;
  distance_meters: number;
  created_at: string;
}

interface RpcCreateRow {
  id: string;
  name: string;
  category: GeoCategory;
  city: string;
  address: string;
  status: GeoStatus;
  notes: string;
  is_seed: boolean;
  lat: number;
  lng: number;
  created_at: string;
}

export interface CreateLocationPayload {
  name: string;
  category: GeoCategory;
  city: string;
  address: string;
  status: GeoStatus;
  notes: string;
  lat: number;
  lng: number;
}

export interface UpdateLocationPayload {
  status?: GeoStatus | undefined;
  notes?: string | undefined;
  name?: string | undefined;
}

// Keep deterministic fallback store across hot reloads during local dev / E2E
const globalStore = globalThis as unknown as {
  __standortFallbackRows?: Omit<GeoLocationItem, "distanceMeters">[];
};

function getFallbackRows(): Omit<GeoLocationItem, "distanceMeters">[] {
  if (!globalStore.__standortFallbackRows) {
    globalStore.__standortFallbackRows = SEED_LOCATIONS.map((item) => ({ ...item }));
  }
  return globalStore.__standortFallbackRows;
}

function getSupabaseServerClient(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL?.trim();
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !key) {
    return null;
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL?.trim() &&
      (process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
        process.env.SUPABASE_PUBLISHABLE_KEY?.trim()),
  );
}

export async function queryNearbyLocations(
  query: SpatialSearchQuery,
): Promise<SpatialSearchResponse> {
  const start = performance.now();
  const executedSql = buildPostgisSqlPreview(
    query.lat,
    query.lng,
    query.radiusMeters,
    query.category,
  );
  const client = getSupabaseServerClient();

  if (client) {
    const { data, error } = await client.rpc("find_locations_within_radius", {
      center_lat: query.lat,
      center_lng: query.lng,
      radius_meters: query.radiusMeters,
      filter_category: query.category === "Alle" ? null : query.category,
    });

    if (!error && Array.isArray(data)) {
      const rows = (data as RpcRadiusRow[]).map((r) => ({
        id: r.id,
        name: r.name,
        category: r.category,
        city: r.city,
        address: r.address,
        status: r.status,
        notes: r.notes,
        isSeed: r.is_seed,
        lat: Number(r.lat),
        lng: Number(r.lng),
        distanceMeters: Number(r.distance_meters),
        createdAt: r.created_at,
      }));
      return {
        mode: "supabase-postgis",
        latencyMs: Math.max(1, Math.round(performance.now() - start)),
        executedSql,
        query,
        totalFound: rows.length,
        locations: rows,
      };
    }
  }

  const fallbackMatches = getFallbackRows()
    .map((item) => ({
      ...item,
      distanceMeters: haversineDistanceMeters(query.lat, query.lng, item.lat, item.lng),
    }))
    .filter(
      (item) =>
        item.distanceMeters <= query.radiusMeters &&
        (query.category === "Alle" || item.category === query.category),
    )
    .sort((a, b) => a.distanceMeters - b.distanceMeters);

  return {
    mode: "local-geo-fallback",
    latencyMs: Math.max(1, Math.round(performance.now() - start)),
    executedSql,
    query,
    totalFound: fallbackMatches.length,
    locations: fallbackMatches,
  };
}

export async function insertGeoLocation(
  payload: CreateLocationPayload,
): Promise<{ mode: "supabase-postgis" | "local-geo-fallback"; item: GeoLocationItem }> {
  const client = getSupabaseServerClient();

  if (client) {
    const { data, error } = await client.rpc("create_geo_location", {
      p_name: payload.name,
      p_category: payload.category,
      p_city: payload.city,
      p_address: payload.address,
      p_status: payload.status,
      p_notes: payload.notes,
      p_lat: payload.lat,
      p_lng: payload.lng,
    });

    if (!error && Array.isArray(data) && data[0]) {
      const r = data[0] as RpcCreateRow;
      return {
        mode: "supabase-postgis",
        item: {
          id: r.id,
          name: r.name,
          category: r.category,
          city: r.city,
          address: r.address,
          status: r.status,
          notes: r.notes,
          isSeed: r.is_seed,
          lat: Number(r.lat),
          lng: Number(r.lng),
          distanceMeters: 0,
          createdAt: r.created_at,
        },
      };
    }
  }

  const created: Omit<GeoLocationItem, "distanceMeters"> = {
    id: crypto.randomUUID(),
    name: payload.name,
    category: payload.category,
    city: payload.city,
    address: payload.address,
    status: payload.status,
    notes: payload.notes,
    isSeed: false,
    lat: payload.lat,
    lng: payload.lng,
    createdAt: new Date().toISOString(),
  };
  getFallbackRows().unshift(created);
  return {
    mode: "local-geo-fallback",
    item: { ...created, distanceMeters: 0 },
  };
}

export async function updateGeoLocation(
  id: string,
  payload: UpdateLocationPayload,
): Promise<{ ok: boolean; status?: GeoStatus; error?: string }> {
  const client = getSupabaseServerClient();
  const patch: Record<string, string> = {};
  if (payload.status !== undefined) patch.status = payload.status;
  if (payload.notes !== undefined) patch.notes = payload.notes;
  if (payload.name !== undefined) patch.name = payload.name;

  if (client) {
    const { error } = await client
      .from("geo_locations")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (!error) {
      return payload.status ? { ok: true, status: payload.status } : { ok: true };
    }
    return { ok: false, error: error.message };
  }

  const rows = getFallbackRows();
  const target = rows.find((r) => r.id === id);
  if (!target) {
    return { ok: false, error: "Location not found" };
  }
  if (payload.status !== undefined) target.status = payload.status;
  if (payload.notes !== undefined) target.notes = payload.notes;
  if (payload.name !== undefined) target.name = payload.name;
  return { ok: true, status: target.status };
}

export async function deleteGeoLocation(
  id: string,
): Promise<{ ok: boolean; error?: string }> {
  const client = getSupabaseServerClient();

  if (client) {
    const { data: existing } = await client
      .from("geo_locations")
      .select("is_seed")
      .eq("id", id)
      .maybeSingle();

    if (!existing) {
      return { ok: false, error: "Location not found" };
    }
    if (existing.is_seed) {
      return { ok: false, error: "Demo-Seed-Standorte können nicht gelöscht werden." };
    }
    const { error } = await client.from("geo_locations").delete().eq("id", id);
    return error ? { ok: false, error: error.message } : { ok: true };
  }

  const rows = getFallbackRows();
  const idx = rows.findIndex((r) => r.id === id);
  if (idx === -1) {
    return { ok: false, error: "Location not found" };
  }
  if (rows[idx]?.isSeed) {
    return { ok: false, error: "Demo-Seed-Standorte können nicht gelöscht werden." };
  }
  rows.splice(idx, 1);
  return { ok: true };
}
