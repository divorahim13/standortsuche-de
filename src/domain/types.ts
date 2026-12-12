export type Lang = "de" | "en" | "id";

export type GeoCategory = "Depot" | "Ladepunkt" | "Kundencenter";
export type GeoCategoryFilter = "Alle" | GeoCategory;
export type GeoStatus = "Aktiv" | "Wartung";
export type AuditAction = "CREATE" | "UPDATE" | "DELETE" | "CSV_IMPORT";

export interface GeoLocationItem {
  id: string;
  name: string;
  category: GeoCategory;
  city: string;
  address: string;
  status: GeoStatus;
  notes: string;
  isSeed: boolean;
  lat: number;
  lng: number;
  distanceMeters: number;
  createdAt: string;
}

export interface SpatialSearchQuery {
  lat: number;
  lng: number;
  radiusMeters: number;
  category: GeoCategoryFilter;
}

export interface SpatialSearchResponse {
  mode: "supabase-postgis" | "local-geo-fallback";
  latencyMs: number;
  executedSql: string;
  query: SpatialSearchQuery;
  totalFound: number;
  locations: GeoLocationItem[];
}

export interface DistrictPreset {
  id: string;
  label: string;
  subtitle: string;
  lat: number;
  lng: number;
}

export interface GeocodeSuggestion {
  label: string;
  subtitle: string;
  lat: number;
  lng: number;
  source: "photon-osm" | "local-index";
}

export interface RouteEstimate {
  distanceMeters: number;
  durationMinutes: number;
  source: "osrm-driving" | "estimated-road";
}

export interface GeoAuditLogEntry {
  id: string;
  action: AuditAction;
  locationId: string | null;
  locationName: string;
  actor: string;
  details: Record<string, unknown>;
  createdAt: string;
}

export interface AdminSessionInfo {
  authenticated: boolean;
  email: string | null;
  role: "admin" | "guest";
}
