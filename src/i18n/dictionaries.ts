import type { Lang } from "@/domain/types";

export const DICTIONARY: Record<
  Lang,
  {
    appSubtitle: string;
    modePostgis: string;
    modeFallback: string;
    districtLabel: string;
    radiusLabel: string;
    categoryLabel: string;
    addBtn: string;
    pickMapHint: string;
    exportGeoJson: string;
    apiDrawerBtn: string;
    resultsHeading: string;
    noResults: string;
    emptyRadiusAction: string;
    statusActive: string;
    statusMaint: string;
    toggleStatusBtn: string;
    deleteBtn: string;
    seedProtected: string;
    modalTitle: string;
    nameLabel: string;
    addressLabel: string;
    cityLabel: string;
    notesLabel: string;
    coordsLabel: string;
    saveBtn: string;
    cancelBtn: string;
    clickMapGuide: string;
    drawerTitle: string;
    sqlHeading: string;
    openapiHeading: string;
    ciHeading: string;
    envNoticeTitle: string;
    envNoticeBody: string;
  }
> = {
  de: {
    appSubtitle: "Frankfurt · PostGIS & Geodaten Workbench",
    modePostgis: "Supabase PostGIS Live",
    modeFallback: "Lokale Geo-Engine (Demo)",
    districtLabel: "Suchzentrum Frankfurt",
    radiusLabel: "Suchradius (ST_DWithin)",
    categoryLabel: "Kategorie-Filter",
    addBtn: "Standort hinzufügen",
    pickMapHint: "Tipp: Klicke auf die Karte, um das Suchzentrum zu verschieben oder Koordinaten zu übernehmen.",
    exportGeoJson: "GeoJSON Export",
    apiDrawerBtn: "SQL · OpenAPI",
    resultsHeading: "Treffer im Umkreis",
    noResults: "Keine Standorte im gewählten Radius gefunden.",
    emptyRadiusAction: "Radius auf 12 km erweitern",
    statusActive: "Aktiv",
    statusMaint: "Wartung",
    toggleStatusBtn: "Status wechseln",
    deleteBtn: "Entfernen",
    seedProtected: "Seed-Referenz",
    modalTitle: "Neuen Geo-Standort speichern",
    nameLabel: "Standortname",
    addressLabel: "Straße & PLZ",
    cityLabel: "Stadt",
    notesLabel: "Notiz / Kapazität",
    coordsLabel: "PostGIS Point (Breite / Länge)",
    saveBtn: "In PostGIS speichern",
    cancelBtn: "Abbrechen",
    clickMapGuide: "Klicke auf die Karte, um das Zentrum (blauer Ring) neu zu setzen",
    drawerTitle: "PostGIS SQL · OpenAPI 3.1 · Cloud Setup",
    sqlHeading: "Zuletzt ausgeführte PostGIS-Abfrage",
    openapiHeading: "REST & OpenAPI 3.1 Kontrakt",
    ciHeading: "CI/CD & Cloud-Readiness",
    envNoticeTitle: "Live-Anbindung an eigenes Supabase (eu-central-1)",
    envNoticeBody:
      "Schema unter supabase/schema.sql im Supabase SQL Editor ausführen und SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY in .env.local oder Vercel hinterlegen.",
  },
  en: {
    appSubtitle: "Frankfurt · PostGIS & Geodata Workbench",
    modePostgis: "Supabase PostGIS Live",
    modeFallback: "Local Geo Engine (Demo)",
    districtLabel: "Search Center Frankfurt",
    radiusLabel: "Search Radius (ST_DWithin)",
    categoryLabel: "Category Filter",
    addBtn: "Add Location",
    pickMapHint: "Tip: Click anywhere on the map to reposition the search center or pick coordinates.",
    exportGeoJson: "Export GeoJSON",
    apiDrawerBtn: "SQL · OpenAPI",
    resultsHeading: "Locations in Radius",
    noResults: "No locations found inside the selected radius.",
    emptyRadiusAction: "Expand radius to 12 km",
    statusActive: "Aktiv",
    statusMaint: "Wartung",
    toggleStatusBtn: "Toggle Status",
    deleteBtn: "Delete",
    seedProtected: "Seed Reference",
    modalTitle: "Save New Geo-Location",
    nameLabel: "Location Name",
    addressLabel: "Street & Postal Code",
    cityLabel: "City",
    notesLabel: "Notes / Capacity",
    coordsLabel: "PostGIS Point (Lat / Lng)",
    saveBtn: "Save to PostGIS",
    cancelBtn: "Cancel",
    clickMapGuide: "Click anywhere on the map to move the spatial radius center",
    drawerTitle: "PostGIS SQL · OpenAPI 3.1 · Cloud Setup",
    sqlHeading: "Last Executed PostGIS Query",
    openapiHeading: "REST & OpenAPI 3.1 Contract",
    ciHeading: "CI/CD & Cloud Readiness",
    envNoticeTitle: "Connect Your Live Supabase (eu-central-1)",
    envNoticeBody:
      "Run supabase/schema.sql inside Supabase SQL Editor and configure SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY in .env.local or Vercel Env.",
  },
};
