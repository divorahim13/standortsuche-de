-- StandortSuche DE · PostgreSQL + PostGIS Schema for Supabase (eu-central-1 Frankfurt)
-- Run this once inside Supabase Dashboard -> SQL Editor.

create extension if not exists postgis with schema extensions;

create table if not exists public.geo_locations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  category text not null check (category in ('Depot', 'Ladepunkt', 'Kundencenter')),
  city text not null default 'Frankfurt am Main',
  address text not null check (char_length(address) between 3 and 200),
  status text not null default 'Aktiv' check (status in ('Aktiv', 'Wartung')),
  notes text not null default '',
  is_seed boolean not null default false,
  coordinates extensions.geography(Point, 4326) not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists geo_locations_coords_gist_idx
  on public.geo_locations
  using gist (coordinates);

alter table public.geo_locations enable row level security;

drop policy if exists "Allow public read geo_locations" on public.geo_locations;
create policy "Allow public read geo_locations"
  on public.geo_locations
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow demo insert custom geo_locations" on public.geo_locations;
create policy "Allow demo insert custom geo_locations"
  on public.geo_locations
  for insert
  to anon, authenticated
  with check (is_seed = false);

drop policy if exists "Allow demo update status geo_locations" on public.geo_locations;
create policy "Allow demo update status geo_locations"
  on public.geo_locations
  for update
  to anon, authenticated
  using (id is not null)
  with check (status in ('Aktiv', 'Wartung'));

drop policy if exists "Allow demo delete custom geo_locations" on public.geo_locations;
create policy "Allow demo delete custom geo_locations"
  on public.geo_locations
  for delete
  to anon, authenticated
  using (is_seed = false);

create table if not exists public.geo_audit_logs (
  id uuid primary key default gen_random_uuid(),
  action text not null check (action in ('CREATE', 'UPDATE', 'DELETE', 'CSV_IMPORT')),
  location_id uuid,
  location_name text not null check (char_length(location_name) between 1 and 140),
  actor text not null default 'admin@standortsuche.de',
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists geo_audit_logs_created_idx
  on public.geo_audit_logs (created_at desc);

alter table public.geo_audit_logs enable row level security;

drop policy if exists "Allow public read geo_audit_logs" on public.geo_audit_logs;
create policy "Allow public read geo_audit_logs"
  on public.geo_audit_logs
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow demo insert geo_audit_logs" on public.geo_audit_logs;
create policy "Allow demo insert geo_audit_logs"
  on public.geo_audit_logs
  for insert
  to anon, authenticated
  with check (char_length(location_name) between 1 and 140);

create or replace function public.find_locations_within_radius(
  center_lat double precision,
  center_lng double precision,
  radius_meters double precision default 5000,
  filter_category text default null
)
returns table (
  id uuid,
  name text,
  category text,
  city text,
  address text,
  status text,
  notes text,
  is_seed boolean,
  lat double precision,
  lng double precision,
  distance_meters double precision,
  created_at timestamptz
)
language sql
stable
set search_path = public, extensions
as $$
  select
    g.id,
    g.name,
    g.category,
    g.city,
    g.address,
    g.status,
    g.notes,
    g.is_seed,
    st_y(g.coordinates::geometry) as lat,
    st_x(g.coordinates::geometry) as lng,
    round(
      st_distance(
        g.coordinates,
        st_setsrid(st_makepoint(center_lng, center_lat), 4326)::geography
      )::numeric,
      1
    )::double precision as distance_meters,
    g.created_at
  from public.geo_locations g
  where st_dwithin(
    g.coordinates,
    st_setsrid(st_makepoint(center_lng, center_lat), 4326)::geography,
    radius_meters
  )
    and (filter_category is null or filter_category = 'Alle' or g.category = filter_category)
  order by g.coordinates <-> st_setsrid(st_makepoint(center_lng, center_lat), 4326)::geography;
$$;

create or replace function public.create_geo_location(
  p_name text,
  p_category text,
  p_city text,
  p_address text,
  p_status text,
  p_notes text,
  p_lat double precision,
  p_lng double precision
)
returns table (
  id uuid,
  name text,
  category text,
  city text,
  address text,
  status text,
  notes text,
  is_seed boolean,
  lat double precision,
  lng double precision,
  created_at timestamptz
)
language sql
volatile
set search_path = public, extensions
as $$
  insert into public.geo_locations (
    name, category, city, address, status, notes, is_seed, coordinates
  )
  values (
    p_name,
    p_category,
    coalesce(nullif(p_city, ''), 'Frankfurt am Main'),
    p_address,
    coalesce(nullif(p_status, ''), 'Aktiv'),
    coalesce(p_notes, ''),
    false,
    st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography
  )
  returning
    id,
    name,
    category,
    city,
    address,
    status,
    notes,
    is_seed,
    st_y(coordinates::geometry) as lat,
    st_x(coordinates::geometry) as lng,
    created_at;
$$;

insert into public.geo_locations (name, category, city, address, status, notes, is_seed, coordinates)
select v.name, v.category, v.city, v.address, v.status, v.notes, true,
       extensions.st_setsrid(extensions.st_makepoint(v.lng, v.lat), 4326)::extensions.geography
from (
  values
    ('Hub Hauptbahnhof Süd', 'Kundencenter', 'Frankfurt am Main', 'Mannheimer Str. 15, 60329 Frankfurt', 'Aktiv', 'Zentraler Service- & Abholpunkt am Hbf', 50.1065, 8.6621),
    ('Cargo City Nord Depot', 'Depot', 'Frankfurt am Main', 'CargoCity Nord Tor 25, 60549 Frankfurt', 'Aktiv', '24/7 Verteilzentrum Flughafen', 50.0507, 8.5542),
    ('Messe Schnellladepark', 'Ladepunkt', 'Frankfurt am Main', 'Ludwig-Erhard-Anlage 1, 60327 Frankfurt', 'Aktiv', '8x 300 kW HPC Ladesäulen', 50.1119, 8.6496),
    ('Osthafen Logistik-Terminal', 'Depot', 'Frankfurt am Main', 'Lindleystraße 12, 60314 Frankfurt', 'Aktiv', 'Innenstadt-Mikrodepot Rhein-Main', 50.1105, 8.7186),
    ('Sachsenhausen Süd Hub', 'Kundencenter', 'Frankfurt am Main', 'Mörfelder Landstraße 119, 60598 Frankfurt', 'Aktiv', 'Kundenannahme & Paketstation', 50.0928, 8.6795),
    ('Industriepark Höchst Ladehof', 'Ladepunkt', 'Frankfurt am Main', 'Brüningstraße 50, 65929 Frankfurt', 'Wartung', 'Geplante Transformator-Wartung KW 51', 50.0977, 8.5382),
    ('Niederrad Büro-Campus', 'Kundencenter', 'Frankfurt am Main', 'Lyoner Straße 20, 60528 Frankfurt', 'Aktiv', 'B2B-Standort Bürostadt Niederrad', 50.0837, 8.6285),
    ('Offenbach Kaiserlei Hub', 'Depot', 'Offenbach am Main', 'Berliner Straße 255, 63065 Offenbach', 'Aktiv', 'Regional-Knotenpunkt Ost', 50.1072, 8.7429)
) as v(name, category, city, address, status, notes, lat, lng)
where not exists (select 1 from public.geo_locations limit 1);
