export type Lang = "de" | "en";

export type GeoCategory = "Depot" | "Ladepunkt" | "Kundencenter";
export type GeoCategoryFilter = "Alle" | GeoCategory;
export type GeoStatus = "Aktiv" | "Wartung";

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
