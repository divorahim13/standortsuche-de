import crypto from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  buildPostgisSqlPreview,
  haversineDistanceMeters,
  SEED_LOCATIONS,
} from "@/domain/geoMath";
import type {
  AuditAction,
  GeoAuditLogEntry,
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

interface AuditDbRow {
  id: string;
  action: AuditAction;
  location_id: string | null;
  location_name: string;
  actor: string;
  details: Record<string, unknown>;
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

const globalStore = globalThis as unknown as {
  __standortFallbackRows?: Omit<GeoLocationItem, "distanceMeters">[];
  __standortAuditRows?: GeoAuditLogEntry[];
};

function getFallbackRows(): Omit<GeoLocationItem, "distanceMeters">[] {
  if (!globalStore.__standortFallbackRows) {
    globalStore.__standortFallbackRows = SEED_LOCATIONS.map((item) => ({ ...item }));
  }
  return globalStore.__standortFallbackRows;
}

function getFallbackAuditRows(): GeoAuditLogEntry[] {
  if (!globalStore.__standortAuditRows) {
    globalStore.__standortAuditRows = [
      {
        id: "22222222-2222-4222-8222-000000000001",
        action: "CREATE",
        locationId: null,
        locationName: "Rhein-Main Standort-Netzwerk",
        actor: "system@standortsuche.de",
        details: { source: "seed_init", region: "eu-central-1" },
        createdAt: "2026-12-01T08:00:00.000Z",
      },
    ];
  }
  return globalStore.__standortAuditRows;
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

export async function recordAuditLog(params: {
  action: AuditAction;
  locationId: string | null;
  locationName: string;
  actor: string;
  details?: Record<string, unknown>;
}): Promise<void> {
  const client = getSupabaseServerClient();
  if (client) {
    await client.from("geo_audit_logs").insert({
      action: params.action,
      location_id: params.locationId,
      location_name: params.locationName,
      actor: params.actor,
      details: params.details ?? {},
    });
    return;
  }

  getFallbackAuditRows().unshift({
    id: crypto.randomUUID(),
    action: params.action,
    locationId: params.locationId,
    locationName: params.locationName,
    actor: params.actor,
    details: params.details ?? {},
    createdAt: new Date().toISOString(),
  });
}

export async function fetchAuditLogs(limit = 20): Promise<GeoAuditLogEntry[]> {
  const client = getSupabaseServerClient();
  if (client) {
    const { data, error } = await client
      .from("geo_audit_logs")
      .select("id, action, location_id, location_name, actor, details, created_at")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (!error && Array.isArray(data)) {
      return (data as AuditDbRow[]).map((r) => ({
        id: r.id,
        action: r.action,
        locationId: r.location_id,
        locationName: r.location_name,
        actor: r.actor,
        details: r.details ?? {},
        createdAt: r.created_at,
      }));
    }
  }
  return getFallbackAuditRows().slice(0, limit);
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
  actor = "admin@standortsuche.de",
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
      await recordAuditLog({
        action: "CREATE",
        locationId: r.id,
        locationName: r.name,
        actor,
        details: { category: r.category, lat: r.lat, lng: r.lng },
      });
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
  await recordAuditLog({
    action: "CREATE",
    locationId: created.id,
    locationName: created.name,
    actor,
    details: { category: created.category, lat: created.lat, lng: created.lng },
  });
  return {
    mode: "local-geo-fallback",
    item: { ...created, distanceMeters: 0 },
  };
}

export async function batchInsertGeoLocations(
  items: CreateLocationPayload[],
  actor = "admin@standortsuche.de",
): Promise<{ importedCount: number; created: GeoLocationItem[] }> {
  const created: GeoLocationItem[] = [];
  for (const item of items) {
    const res = await insertGeoLocation(item, actor);
    created.push(res.item);
  }
  await recordAuditLog({
    action: "CSV_IMPORT",
    locationId: null,
    locationName: `Batch-Import (${created.length} Standorte)`,
    actor,
    details: { count: created.length },
  });
  return { importedCount: created.length, created };
}

export async function updateGeoLocation(
  id: string,
  payload: UpdateLocationPayload,
  actor = "admin@standortsuche.de",
): Promise<{ ok: boolean; status?: GeoStatus; error?: string }> {
  const client = getSupabaseServerClient();
  const patch: Record<string, string> = {};
  if (payload.status !== undefined) patch.status = payload.status;
  if (payload.notes !== undefined) patch.notes = payload.notes;
  if (payload.name !== undefined) patch.name = payload.name;

  if (client) {
    const { data: row } = await client
      .from("geo_locations")
      .select("name")
      .eq("id", id)
      .maybeSingle();

    const { error } = await client
      .from("geo_locations")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", id);

    if (!error) {
      await recordAuditLog({
        action: "UPDATE",
        locationId: id,
        locationName: (row?.name as string | undefined) ?? id,
        actor,
        details: patch,
      });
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
  await recordAuditLog({
    action: "UPDATE",
    locationId: id,
    locationName: target.name,
    actor,
    details: patch,
  });
  return { ok: true, status: target.status };
}

export async function deleteGeoLocation(
  id: string,
  actor = "admin@standortsuche.de",
): Promise<{ ok: boolean; error?: string }> {
  const client = getSupabaseServerClient();

  if (client) {
    const { data: existing } = await client
      .from("geo_locations")
      .select("is_seed, name")
      .eq("id", id)
      .maybeSingle();

    if (!existing) {
      return { ok: false, error: "Location not found" };
    }
    if (existing.is_seed) {
      return { ok: false, error: "Demo-Seed-Standorte können nicht gelöscht werden." };
    }
    const { error } = await client.from("geo_locations").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };
    await recordAuditLog({
      action: "DELETE",
      locationId: id,
      locationName: (existing.name as string | undefined) ?? id,
      actor,
    });
    return { ok: true };
  }

  const rows = getFallbackRows();
  const idx = rows.findIndex((r) => r.id === id);
  if (idx === -1) {
    return { ok: false, error: "Location not found" };
  }
  const target = rows[idx];
  if (target?.isSeed) {
    return { ok: false, error: "Demo-Seed-Standorte können nicht gelöscht werden." };
  }
  rows.splice(idx, 1);
  await recordAuditLog({
    action: "DELETE",
    locationId: id,
    locationName: target?.name ?? id,
    actor,
  });
  return { ok: true };
}
