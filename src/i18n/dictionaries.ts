import type { Lang } from "@/domain/types";

export const DICTIONARY: Record<
  Lang,
  {
    appSubtitle: string;
    modePostgis: string;
    modeFallback: string;
    addressSearchLabel: string;
    addressSearchPlaceholder: string;
    districtLabel: string;
    radiusLabel: string;
    categoryLabel: string;
    addBtn: string;
    csvImportBtn: string;
    adminLoginBtn: string;
    adminActiveLabel: string;
    logoutBtn: string;
    pickMapHint: string;
    exportGeoJson: string;
    apiDrawerBtn: string;
    resultsHeading: string;
    noResults: string;
    emptyRadiusAction: string;
    toggleStatusBtn: string;
    deleteBtn: string;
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
    auditTab: string;
    sqlTab: string;
    auditEmpty: string;
    authTitle: string;
    authSubtitle: string;
    demoAdminBtn: string;
    legalImpressum: string;
    legalPrivacy: string;
  }
> = {
  de: {
    appSubtitle: "Frankfurt · PostGIS & Geodaten Workbench",
    modePostgis: "Supabase PostGIS Live",
    modeFallback: "Lokale Geo-Engine (Demo)",
    addressSearchLabel: "Adress- & Geokodierung (OpenStreetMap)",
    addressSearchPlaceholder: "Straße, PLZ oder Ort (z. B. Zeil 106, Eschborn)...",
    districtLabel: "Suchzentrum Frankfurt",
    radiusLabel: "Suchradius (ST_DWithin)",
    categoryLabel: "Kategorie-Filter",
    addBtn: "Standort hinzufügen",
    csvImportBtn: "CSV Import",
    adminLoginBtn: "Admin-Login",
    adminActiveLabel: "Admin aktiv",
    logoutBtn: "Abmelden",
    pickMapHint: "Öffentlicher Suchmodus aktiv. Für Änderungen & CSV-Import genügt 1 Klick im Admin-Login.",
    exportGeoJson: "GeoJSON",
    apiDrawerBtn: "SQL · Audit · API",
    resultsHeading: "Treffer im Umkreis",
    noResults: "Keine Standorte im gewählten Radius gefunden.",
    emptyRadiusAction: "Radius auf 12 km erweitern",
    toggleStatusBtn: "Status wechseln",
    deleteBtn: "Entfernen",
    modalTitle: "Neuen Geo-Standort speichern",
    nameLabel: "Standortname",
    addressLabel: "Straße & PLZ",
    cityLabel: "Stadt",
    notesLabel: "Notiz / Kapazität",
    coordsLabel: "PostGIS Point (Breite / Länge)",
    saveBtn: "In PostGIS speichern",
    cancelBtn: "Abbrechen",
    clickMapGuide: "Klicke auf die Karte, um das Zentrum (blauer Ring) neu zu setzen",
    drawerTitle: "PostGIS SQL · Audit-Log · OpenAPI 3.1",
    sqlHeading: "Zuletzt ausgeführte PostGIS-Abfrage",
    openapiHeading: "REST & OpenAPI 3.1 Kontrakt",
    ciHeading: "Produktions- & DSGVO-Architektur",
    envNoticeTitle: "Live-Anbindung Supabase (eu-central-1 Frankfurt)",
    envNoticeBody:
      "Alle räumlichen Abfragen laufen über PostGIS GiST-Indizes und parametrisierte RPCs in Frankfurt.",
    auditTab: "Audit-Log",
    sqlTab: "SQL & OpenAPI",
    auditEmpty: "Noch keine Audit-Einträge vorhanden.",
    authTitle: "Workspace Admin-Anmeldung",
    authSubtitle:
      "Schreibzugriffe (Standort anlegen, Status ändern, CSV-Import, Löschen) sind serverseitig durch HMAC-Session & Audit-Log geschützt.",
    demoAdminBtn: "1-Klick Recruiter Demo-Admin anmelden",
    legalImpressum: "Impressum",
    legalPrivacy: "Datenschutz (DSGVO)",
  },
  en: {
    appSubtitle: "Frankfurt · PostGIS & Geodata Workbench",
    modePostgis: "Supabase PostGIS Live",
    modeFallback: "Local Geo Engine (Demo)",
    addressSearchLabel: "Address Geocoding (OpenStreetMap)",
    addressSearchPlaceholder: "Street, ZIP or district (e.g. Zeil 106, Eschborn)...",
    districtLabel: "Search Center Frankfurt",
    radiusLabel: "Search Radius (ST_DWithin)",
    categoryLabel: "Category Filter",
    addBtn: "Add Location",
    csvImportBtn: "CSV Import",
    adminLoginBtn: "Admin Login",
    adminActiveLabel: "Admin active",
    logoutBtn: "Sign out",
    pickMapHint: "Public read/search active. Unlock writes & CSV import in 1 click via Admin Login.",
    exportGeoJson: "GeoJSON",
    apiDrawerBtn: "SQL · Audit · API",
    resultsHeading: "Locations in Radius",
    noResults: "No locations found inside the selected radius.",
    emptyRadiusAction: "Expand radius to 12 km",
    toggleStatusBtn: "Toggle Status",
    deleteBtn: "Delete",
    modalTitle: "Save New Geo-Location",
    nameLabel: "Location Name",
    addressLabel: "Street & Postal Code",
    cityLabel: "City",
    notesLabel: "Notes / Capacity",
    coordsLabel: "PostGIS Point (Lat / Lng)",
    saveBtn: "Save to PostGIS",
    cancelBtn: "Cancel",
    clickMapGuide: "Click anywhere on the map to move the spatial radius center",
    drawerTitle: "PostGIS SQL · Audit Log · OpenAPI 3.1",
    sqlHeading: "Last Executed PostGIS Query",
    openapiHeading: "REST & OpenAPI 3.1 Contract",
    ciHeading: "Production & GDPR Architecture",
    envNoticeTitle: "Live Supabase Region (eu-central-1 Frankfurt)",
    envNoticeBody:
      "All spatial queries execute over PostGIS GiST indexes and parameterized RPCs in Frankfurt.",
    auditTab: "Audit Log",
    sqlTab: "SQL & OpenAPI",
    auditEmpty: "No audit log records yet.",
    authTitle: "Workspace Admin Sign-In",
    authSubtitle:
      "Write mutations (create, status toggle, CSV import, delete) are protected server-side by an HMAC session cookie & audit trail.",
    demoAdminBtn: "1-Click Recruiter Demo-Admin Sign-In",
    legalImpressum: "Legal Notice",
    legalPrivacy: "Privacy (GDPR)",
  },
};
