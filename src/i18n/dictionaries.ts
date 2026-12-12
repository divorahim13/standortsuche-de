import type { GeoCategoryFilter, GeoStatus, Lang } from "@/domain/types";

export interface DictionarySchema {
  appSubtitle: string;
  modePostgis: string;
  modeFallback: string;
  addressSearchLabel: string;
  addressSearchPlaceholder: string;
  geocodeSourceOsm: string;
  geocodeSourceIndex: string;
  districtLabel: string;
  radiusLabel: string;
  categoryLabel: string;
  categoryNames: Record<GeoCategoryFilter, string>;
  statusNames: Record<GeoStatus, string>;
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
  namePlaceholder: string;
  addressLabel: string;
  addressPlaceholder: string;
  cityLabel: string;
  notesLabel: string;
  notesPlaceholder: string;
  coordsLabel: string;
  saveBtn: string;
  savingBtn: string;
  saveErrorFallback: string;
  networkSaveError: string;
  cancelBtn: string;
  clickMapGuide: string;
  mapFallbackTitle: string;
  routeSourceOsrm: string;
  routeSourceEstimated: string;
  routeMinSuffix: string;
  zoomInLabel: string;
  zoomOutLabel: string;
  resetViewLabel: string;
  legendCenter: string;
  legendActive: string;
  legendMaint: string;
  drawerTitle: string;
  closeInspectorLabel: string;
  sqlHeading: string;
  openapiHeading: string;
  openApiLoading: string;
  ciHeading: string;
  archBullets: readonly string[];
  envNoticeTitle: string;
  envNoticeBody: string;
  auditTab: string;
  sqlTab: string;
  auditLoadingLabel: string;
  auditActorLabel: string;
  auditDateLocale: string;
  auditEmpty: string;
  authTitle: string;
  authSubtitle: string;
  demoAdminBtn: string;
  orManualLabel: string;
  emailLabel: string;
  passwordLabel: string;
  loginSubmitBtn: string;
  authFailedError: string;
  networkError: string;
  csvModalTitle: string;
  csvChooseFile: string;
  csvLoadTemplate: string;
  csvContentLabel: string;
  csvPreviewTitle: string;
  csvValidRowsSuffix: string;
  csvImportingBtn: string;
  csvImportSubmitSuffix: string;
  csvImportFailed: string;
  csvNetworkError: string;
  legalImpressum: string;
  legalPrivacy: string;
  legalBackBtn: string;
  navSectionExplore: string;
  navSectionPlatform: string;
  navDashboard: string;
  navSql: string;
  navAudit: string;
  heroBadge: string;
  heroHeadline: string;
  heroSubline: string;
  regionBadge: string;
  regionSubtitle: string;
  filterCardTitle: string;
  statusFilterLabel: string;
  statusAll: string;
  catSubDepot: string;
  catSubLadepunkt: string;
  catSubKundencenter: string;
  networkOverviewTitle: string;
  networkActiveSuffix: string;
  kpiDepots: string;
  kpiChargers: string;
  kpiCenters: string;
  quickAccessTitle: string;
  quickRouteTitle: string;
  quickCsvTitle: string;
  quickGeoJsonTitle: string;
  quickSystemTitle: string;
  selectedSitePanelTitle: string;
  sqlPreviewPanelTitle: string;
  openInspectorBtn: string;
  brandTagline: string;
  navAnalyses: string;
  navReports: string;
  navSettings: string;
  navHelp: string;
  sidebarCardHeadline: string;
  learnMoreBtn: string;
  heroGreeting: string;
  viewMapTab: string;
  viewListTab: string;
  radiusSelectLabel: string;
  filterAndStatusLabel: string;
  moreFiltersBtn: string;
  findLocationsBtn: string;
  exportCsvBtn: string;
  detailsBtn: string;
  showAllBtn: string;
  overviewBottomTitle: string;
  evBannerEyebrow: string;
  evBannerTitle: string;
  evBannerDesc: string;
  allToolsBtn: string;
  quickRouteFullTitle: string;
  quickCsvFullTitle: string;
  quickGeoJsonFullTitle: string;
  quickSystemFullTitle: string;
  impressum: {
    title: string;
    introPrefix: string;
    introSuffix: string;
    contactLabel: string;
    opsLabel: string;
    opsBody: string;
    demoNotice: string;
  };
  datenschutz: {
    title: string;
    sec1Title: string;
    sec1Body: string;
    sec2Title: string;
    sec2Body: string;
    sec3Title: string;
    sec3Body: string;
  };
}

export const DICTIONARY: Record<Lang, DictionarySchema> = {
  de: {
    appSubtitle: "Frankfurt · PostGIS & Geodaten Workbench",
    modePostgis: "Supabase PostGIS Live",
    modeFallback: "Lokale Geo-Engine (Demo)",
    addressSearchLabel: "Adress- & Geokodierung (OpenStreetMap)",
    addressSearchPlaceholder: "Straße, PLZ oder Ort (z. B. Zeil 106, Eschborn)...",
    geocodeSourceOsm: "OSM",
    geocodeSourceIndex: "Index",
    districtLabel: "Suchzentrum Frankfurt",
    radiusLabel: "Suchradius (ST_DWithin)",
    categoryLabel: "Kategorie-Filter",
    categoryNames: {
      Alle: "Alle",
      Depot: "Depot",
      Ladepunkt: "Ladepunkt",
      Kundencenter: "Kundencenter",
    },
    statusNames: {
      Aktiv: "Aktiv",
      Wartung: "Wartung",
    },
    addBtn: "Standort hinzufügen",
    csvImportBtn: "CSV Import",
    adminLoginBtn: "Admin-Login",
    adminActiveLabel: "Admin aktiv",
    logoutBtn: "Abmelden",
    pickMapHint:
      "Öffentlicher Suchmodus aktiv. Für Änderungen & CSV-Import genügt 1 Klick im Admin-Login.",
    exportGeoJson: "GeoJSON",
    apiDrawerBtn: "SQL · Audit · API",
    resultsHeading: "Treffer im Umkreis",
    noResults: "Keine Standorte im gewählten Radius gefunden.",
    emptyRadiusAction: "Radius auf 12 km erweitern",
    toggleStatusBtn: "Status wechseln",
    deleteBtn: "Entfernen",
    modalTitle: "Neuen Geo-Standort speichern",
    nameLabel: "Standortname",
    namePlaceholder: "z. B. Bornheim City-Depot",
    addressLabel: "Straße & PLZ",
    addressPlaceholder: "Berger Straße 140, 60385 Frankfurt",
    cityLabel: "Stadt",
    notesLabel: "Notiz / Kapazität",
    notesPlaceholder: "z. B. 4 Schnelllader · 06:00–22:00",
    coordsLabel: "PostGIS Point (Breite / Länge)",
    saveBtn: "In PostGIS speichern",
    savingBtn: "Speichert...",
    saveErrorFallback: "Speichern fehlgeschlagen.",
    networkSaveError: "Netzwerkfehler beim Speichern.",
    cancelBtn: "Abbrechen",
    clickMapGuide: "Klicke auf die Karte, um das Zentrum (blauer Ring) neu zu setzen",
    mapFallbackTitle: "Rhein-Main Raumkarte (Klicken zum Verschieben)",
    routeSourceOsrm: "OSRM",
    routeSourceEstimated: "Route",
    routeMinSuffix: "Min.",
    zoomInLabel: "Vergrößern",
    zoomOutLabel: "Verkleinern",
    resetViewLabel: "Frankfurt-Ansicht zurücksetzen",
    legendCenter: "Zentrum",
    legendActive: "Aktiv",
    legendMaint: "Wartung",
    drawerTitle: "PostGIS SQL · Audit-Log · OpenAPI 3.1",
    closeInspectorLabel: "Inspektor schließen",
    sqlHeading: "Zuletzt ausgeführte PostGIS-Abfrage",
    openapiHeading: "REST & OpenAPI 3.1 Kontrakt",
    openApiLoading: "OpenAPI 3.1 Schema wird geladen...",
    ciHeading: "Produktions- & DSGVO-Architektur",
    archBullets: [
      "Serverseitige HMAC-Admin-Authentifizierung schützt CREATE, UPDATE, CSV_IMPORT & DELETE",
      "Live-Geokodierung über Photon OSM & Fahrzeitabschätzung via OSRM",
      "Supabase eu-central-1 (Frankfurt) PostgreSQL + PostGIS GiST-Index & RLS",
      "Playwright E2E + Vitest + .gitlab-ci.yml & Multi-Stage Dockerfile",
    ],
    envNoticeTitle: "Live-Anbindung Supabase (eu-central-1 Frankfurt)",
    envNoticeBody:
      "Alle räumlichen Abfragen laufen über PostGIS GiST-Indizes und parametrisierte RPCs in Frankfurt.",
    auditTab: "Audit-Log",
    sqlTab: "SQL & OpenAPI",
    auditLoadingLabel: "Laden...",
    auditActorLabel: "Akteur",
    auditDateLocale: "de-DE",
    auditEmpty: "Noch keine Audit-Einträge vorhanden.",
    authTitle: "Workspace Admin-Anmeldung",
    authSubtitle:
      "Schreibzugriffe (Standort anlegen, Status ändern, CSV-Import, Löschen) sind serverseitig durch HMAC-Session & Audit-Log geschützt.",
    demoAdminBtn: "1-Klick Recruiter Demo-Admin anmelden",
    orManualLabel: "oder manuell",
    emailLabel: "E-Mail",
    passwordLabel: "Passwort",
    loginSubmitBtn: "Anmelden",
    authFailedError: "Anmeldung fehlgeschlagen.",
    networkError: "Netzwerkfehler.",
    csvModalTitle: "CSV Batch-Import → Supabase PostGIS",
    csvChooseFile: ".CSV Datei wählen",
    csvLoadTemplate: "Vorlage laden",
    csvContentLabel: "CSV-Inhalt (`name;category;city;address;status;notes;lat;lng`)",
    csvPreviewTitle: "Vorschau & Zod-Prüfung",
    csvValidRowsSuffix: "gültige Zeilen",
    csvImportingBtn: "Importiere...",
    csvImportSubmitSuffix: "Standorte importieren",
    csvImportFailed: "Import fehlgeschlagen.",
    csvNetworkError: "Netzwerkfehler beim Batch-Import.",
    legalImpressum: "Impressum",
    legalPrivacy: "Datenschutz (DSGVO)",
    legalBackBtn: "← Zurück zu StandortSuche DE",
    navSectionExplore: "Geodaten & Netz",
    navSectionPlatform: "System & Compliance",
    navDashboard: "Dashboard & Suche",
    navSql: "PostGIS SQL & API",
    navAudit: "Änderungs-Audit",
    heroBadge: "Geospatial Intelligence Platform · eu-central-1",
    heroHeadline: "StandortSuche.DE",
    heroSubline:
      "Echtzeit-Standortanalyse für Logistik-Depots, E-Mobility-Ladehubs & Service-Netzwerke im Raum Frankfurt.",
    regionBadge: "Frankfurt am Main",
    regionSubtitle: "Metropolregion Rhein-Main",
    filterCardTitle: "Standortsuche & Filter",
    statusFilterLabel: "Betriebsstatus",
    statusAll: "Alle Status",
    catSubDepot: "Logistik",
    catSubLadepunkt: "E-Mobility",
    catSubKundencenter: "Service",
    networkOverviewTitle: "Netzwerk-Übersicht",
    networkActiveSuffix: "aktiv im Radius",
    kpiDepots: "Depots",
    kpiChargers: "Ladepunkte",
    kpiCenters: "Service-Hubs",
    quickAccessTitle: "Schnellzugriff",
    quickRouteTitle: "OSRM Route",
    quickCsvTitle: "CSV Import",
    quickGeoJsonTitle: "GeoJSON Export",
    quickSystemTitle: "SQL · OpenAPI",
    selectedSitePanelTitle: "Ausgewählter Standort & OSRM-Route",
    sqlPreviewPanelTitle: "Aktive PostGIS-Abfrage (EPSG:4326)",
    openInspectorBtn: "Inspektor öffnen",
    brandTagline: "Find. Connect. Optimize.",
    navAnalyses: "Analysen",
    navReports: "Berichte",
    navSettings: "Einstellungen",
    navHelp: "Hilfe & Support",
    sidebarCardHeadline: "Effiziente Standortlösungen für eine vernetzte Zukunft.",
    learnMoreBtn: "Mehr erfahren",
    heroGreeting: "Willkommen bei StandortSuche.DE",
    viewMapTab: "Karte",
    viewListTab: "Liste",
    radiusSelectLabel: "Umkreis wählen",
    filterAndStatusLabel: "Filter & Status",
    moreFiltersBtn: "Weitere Filter",
    findLocationsBtn: "Standorte finden",
    exportCsvBtn: "Daten exportieren (CSV / GeoJSON)",
    detailsBtn: "Details",
    showAllBtn: "Alle anzeigen",
    overviewBottomTitle: "Ihre Standortübersicht",
    evBannerEyebrow: "E-MOBILITY INFRASTRUKTUR",
    evBannerTitle: "Ladeinfrastruktur intelligent verwalten",
    evBannerDesc:
      "Finden Sie verfügbare Ladepunkte in Ihrer Region und planen Sie Ihre Routen effizient.",
    allToolsBtn: "Alle Tools",
    quickRouteFullTitle: "Routenplanung (OSRM)",
    quickCsvFullTitle: "CSV Import / Export",
    quickGeoJsonFullTitle: "GeoJSON Download",
    quickSystemFullTitle: "System-Status",
    impressum: {
      title: "Impressum & Projektkennzeichnung",
      introPrefix:
        "ist ein produktionsnah betriebenes Referenz- und Portfolio-Projekt von",
      introSuffix: ".",
      contactLabel: "Kontakt",
      opsLabel: "Technischer Betrieb",
      opsBody:
        "Next.js 15 auf Vercel (Edge/Node) mit Supabase PostgreSQL + PostGIS Datenbank-Hosting in der EU-Region Frankfurt (eu-central-1).",
      demoNotice:
        "Hinweis zu Demodaten: Die voreingespeisten 40 Standort-Einträge im Raum Frankfurt am Main dienen der technischen Demonstration räumlicher PostGIS-Abfragen (ST_DWithin, ST_Distance, GeoJSON, CSV-Import) und stellen keine amtliche Betriebsstätten-Auskunft dar.",
    },
    datenschutz: {
      title: "Datenschutzhinweise (DSGVO)",
      sec1Title: "1. Datenverarbeitung & Serverstandort",
      sec1Body:
        "Alle georeferenzierten Standortdaten (geo_locations) sowie Änderungsprotokolle (geo_audit_logs) werden in einer PostgreSQL/PostGIS-Datenbank von Supabase in Frankfurt am Main (eu-central-1) gespeichert.",
      sec2Title: "2. Adresssuche & Routenberechnung",
      sec2Body:
        "Bei Nutzung der Adresssuche werden Suchbegriffe serverseitig an die OpenStreetMap-basierte Schnittstelle von Photon (Komoot) übermittelt; bei der Fahrzeitabschätzung werden Start-/Zielkoordinaten an OSRM gesendet. Es werden dabei keine personenbezogenen Nutzerprofile gespeichert.",
      sec3Title: "3. Session-Cookies",
      sec3Body:
        "Für die geschützte Admin-Funktion wird ausschließlich ein technisch notwendiges httpOnly HMAC-Session-Cookie (standort_admin_session) gesetzt. Tracking- oder Werbe-Cookies werden nicht verwendet.",
    },
  },
  en: {
    appSubtitle: "Frankfurt · PostGIS & Geodata Workbench",
    modePostgis: "Supabase PostGIS Live",
    modeFallback: "Local Geo Engine (Demo)",
    addressSearchLabel: "Address Geocoding (OpenStreetMap)",
    addressSearchPlaceholder: "Street, ZIP or district (e.g. Zeil 106, Eschborn)...",
    geocodeSourceOsm: "OSM",
    geocodeSourceIndex: "Index",
    districtLabel: "Search Center Frankfurt",
    radiusLabel: "Search Radius (ST_DWithin)",
    categoryLabel: "Category Filter",
    categoryNames: {
      Alle: "All",
      Depot: "Depot",
      Ladepunkt: "EV Charger",
      Kundencenter: "Service Hub",
    },
    statusNames: {
      Aktiv: "Active",
      Wartung: "Maintenance",
    },
    addBtn: "Add Location",
    csvImportBtn: "CSV Import",
    adminLoginBtn: "Admin Login",
    adminActiveLabel: "Admin active",
    logoutBtn: "Sign out",
    pickMapHint:
      "Public read/search active. Unlock writes & CSV import in 1 click via Admin Login.",
    exportGeoJson: "GeoJSON",
    apiDrawerBtn: "SQL · Audit · API",
    resultsHeading: "Locations in Radius",
    noResults: "No locations found inside the selected radius.",
    emptyRadiusAction: "Expand radius to 12 km",
    toggleStatusBtn: "Toggle Status",
    deleteBtn: "Delete",
    modalTitle: "Save New Geo-Location",
    nameLabel: "Location Name",
    namePlaceholder: "e.g. Bornheim City-Depot",
    addressLabel: "Street & Postal Code",
    addressPlaceholder: "Berger Straße 140, 60385 Frankfurt",
    cityLabel: "City",
    notesLabel: "Notes / Capacity",
    notesPlaceholder: "e.g. 4 Fast Chargers · 06:00–22:00",
    coordsLabel: "PostGIS Point (Lat / Lng)",
    saveBtn: "Save to PostGIS",
    savingBtn: "Saving...",
    saveErrorFallback: "Failed to save location.",
    networkSaveError: "Network error while saving.",
    cancelBtn: "Cancel",
    clickMapGuide: "Click anywhere on the map to move the spatial radius center",
    mapFallbackTitle: "Rhein-Main Spatial Canvas (Click to reposition)",
    routeSourceOsrm: "OSRM",
    routeSourceEstimated: "Est. Route",
    routeMinSuffix: "min",
    zoomInLabel: "Zoom in",
    zoomOutLabel: "Zoom out",
    resetViewLabel: "Reset Frankfurt view",
    legendCenter: "Center",
    legendActive: "Active",
    legendMaint: "Maintenance",
    drawerTitle: "PostGIS SQL · Audit Log · OpenAPI 3.1",
    closeInspectorLabel: "Close inspector",
    sqlHeading: "Last Executed PostGIS Query",
    openapiHeading: "REST & OpenAPI 3.1 Contract",
    openApiLoading: "Loading OpenAPI 3.1 schema...",
    ciHeading: "Production & GDPR Architecture",
    archBullets: [
      "Server-enforced HMAC Admin Auth gating CREATE, UPDATE, CSV_IMPORT & DELETE",
      "Live Photon OSM geocoding & OSRM driving duration estimates",
      "Supabase eu-central-1 (Frankfurt) PostgreSQL + PostGIS GiST index & RLS",
      "Playwright E2E + Vitest + .gitlab-ci.yml & multi-stage Dockerfile",
    ],
    envNoticeTitle: "Live Supabase Region (eu-central-1 Frankfurt)",
    envNoticeBody:
      "All spatial queries execute over PostGIS GiST indexes and parameterized RPCs in Frankfurt.",
    auditTab: "Audit Log",
    sqlTab: "SQL & OpenAPI",
    auditLoadingLabel: "Loading...",
    auditActorLabel: "Actor",
    auditDateLocale: "en-US",
    auditEmpty: "No audit log records yet.",
    authTitle: "Workspace Admin Sign-In",
    authSubtitle:
      "Write mutations (create, status toggle, CSV import, delete) are protected server-side by an HMAC session cookie & audit trail.",
    demoAdminBtn: "1-Click Recruiter Demo-Admin Sign-In",
    orManualLabel: "or manual",
    emailLabel: "Email",
    passwordLabel: "Password",
    loginSubmitBtn: "Sign In",
    authFailedError: "Authentication failed.",
    networkError: "Network error.",
    csvModalTitle: "CSV Batch Import → Supabase PostGIS",
    csvChooseFile: "Choose .CSV file",
    csvLoadTemplate: "Download sample",
    csvContentLabel: "CSV Content (`name;category;city;address;status;notes;lat;lng`)",
    csvPreviewTitle: "Preview & Zod Validation",
    csvValidRowsSuffix: "valid rows",
    csvImportingBtn: "Importing...",
    csvImportSubmitSuffix: "Import locations",
    csvImportFailed: "Import failed.",
    csvNetworkError: "Network error during batch import.",
    legalImpressum: "Legal Notice",
    legalPrivacy: "Privacy (GDPR)",
    legalBackBtn: "← Back to StandortSuche DE",
    navSectionExplore: "Geodata & Network",
    navSectionPlatform: "Platform & Compliance",
    navDashboard: "Dashboard & Search",
    navSql: "PostGIS SQL & API",
    navAudit: "Audit Trail",
    heroBadge: "Geospatial Intelligence Platform · eu-central-1",
    heroHeadline: "StandortSuche.DE",
    heroSubline:
      "Real-time spatial intelligence for logistics depots, EV charging hubs & B2B service networks across Frankfurt.",
    regionBadge: "Frankfurt am Main",
    regionSubtitle: "Rhein-Main Metro Area",
    filterCardTitle: "Spatial Search & Filters",
    statusFilterLabel: "Operational Status",
    statusAll: "All Statuses",
    catSubDepot: "Logistics",
    catSubLadepunkt: "E-Mobility",
    catSubKundencenter: "Service",
    networkOverviewTitle: "Network Overview",
    networkActiveSuffix: "active in radius",
    kpiDepots: "Depots",
    kpiChargers: "EV Chargers",
    kpiCenters: "Service Hubs",
    quickAccessTitle: "Quick Actions",
    quickRouteTitle: "OSRM Route",
    quickCsvTitle: "CSV Import",
    quickGeoJsonTitle: "GeoJSON Export",
    quickSystemTitle: "SQL · OpenAPI",
    selectedSitePanelTitle: "Selected Site & OSRM Route",
    sqlPreviewPanelTitle: "Live PostGIS Query (EPSG:4326)",
    openInspectorBtn: "Open Inspector",
    brandTagline: "Find. Connect. Optimize.",
    navAnalyses: "Analytics",
    navReports: "Reports",
    navSettings: "Settings",
    navHelp: "Help & Support",
    sidebarCardHeadline: "Efficient location solutions for a connected future.",
    learnMoreBtn: "Learn more",
    heroGreeting: "Welcome to StandortSuche.DE",
    viewMapTab: "Map",
    viewListTab: "List",
    radiusSelectLabel: "Select radius",
    filterAndStatusLabel: "Filter & Status",
    moreFiltersBtn: "More filters",
    findLocationsBtn: "Find locations",
    exportCsvBtn: "Export data (CSV / GeoJSON)",
    detailsBtn: "Details",
    showAllBtn: "Show all",
    overviewBottomTitle: "Your Location Overview",
    evBannerEyebrow: "E-MOBILITY INFRASTRUCTURE",
    evBannerTitle: "Manage charging infrastructure smartly",
    evBannerDesc:
      "Find available EV charging points in your region and plan routes efficiently.",
    allToolsBtn: "All Tools",
    quickRouteFullTitle: "Route Planning (OSRM)",
    quickCsvFullTitle: "CSV Import / Export",
    quickGeoJsonFullTitle: "GeoJSON Download",
    quickSystemFullTitle: "System Status",
    impressum: {
      title: "Legal Notice & Project Attribution",
      introPrefix: "is a production-grade reference and portfolio platform built by",
      introSuffix: ".",
      contactLabel: "Contact",
      opsLabel: "Technical Operations",
      opsBody:
        "Next.js 15 hosted on Vercel (Edge/Node) backed by Supabase PostgreSQL + PostGIS in the EU Frankfurt region (eu-central-1).",
      demoNotice:
        "Sample Data Notice: The pre-seeded 40 location records across the Frankfurt Rhein-Main area serve as technical demonstration data for PostGIS spatial queries (ST_DWithin, ST_Distance, GeoJSON, CSV batch import).",
    },
    datenschutz: {
      title: "Privacy Policy (GDPR)",
      sec1Title: "1. Data Processing & Server Location",
      sec1Body:
        "All georeferenced site records (geo_locations) and mutation logs (geo_audit_logs) are stored inside a Supabase PostgreSQL/PostGIS database in Frankfurt am Main (eu-central-1).",
      sec2Title: "2. Address Geocoding & Route Estimation",
      sec2Body:
        "When searching addresses, queries are forwarded server-side to Photon (Komoot/OpenStreetMap). Route estimates send origin/destination coordinates to OSRM. No personal user profiles are stored.",
      sec3Title: "3. Session Cookies",
      sec3Body:
        "Protected admin actions rely exclusively on a strictly necessary httpOnly HMAC session cookie (standort_admin_session). No tracking or advertising cookies are used.",
    },
  },
  id: {
    appSubtitle: "Frankfurt · Meja Kerja Spasial PostGIS & Geodata",
    modePostgis: "Supabase PostGIS Aktif",
    modeFallback: "Mesin Geo Lokal (Demo)",
    addressSearchLabel: "Pencarian Alamat & Geokode (OpenStreetMap)",
    addressSearchPlaceholder: "Nama jalan, kode pos, atau area (cth. Zeil 106, Eschborn)...",
    geocodeSourceOsm: "OSM",
    geocodeSourceIndex: "Indeks",
    districtLabel: "Pusat Pencarian Frankfurt",
    radiusLabel: "Radius Pencarian (ST_DWithin)",
    categoryLabel: "Filter Kategori",
    categoryNames: {
      Alle: "Semua",
      Depot: "Depot",
      Ladepunkt: "Pengisian EV",
      Kundencenter: "Pusat Layanan",
    },
    statusNames: {
      Aktiv: "Aktif",
      Wartung: "Pemeliharaan",
    },
    addBtn: "Tambah Lokasi",
    csvImportBtn: "Impor CSV",
    adminLoginBtn: "Login Admin",
    adminActiveLabel: "Admin aktif",
    logoutBtn: "Keluar",
    pickMapHint:
      "Mode pencarian publik aktif. Buka fitur ubah data & impor CSV dalam 1 klik lewat Login Admin.",
    exportGeoJson: "GeoJSON",
    apiDrawerBtn: "SQL · Audit · API",
    resultsHeading: "Lokasi dalam Radius",
    noResults: "Tidak ada lokasi di dalam radius yang dipilih.",
    emptyRadiusAction: "Perluas radius ke 12 km",
    toggleStatusBtn: "Ubah Status",
    deleteBtn: "Hapus",
    modalTitle: "Simpan Geo-Lokasi Baru",
    nameLabel: "Nama Lokasi",
    namePlaceholder: "cth. Depot Kota Bornheim",
    addressLabel: "Jalan & Kode Pos",
    addressPlaceholder: "Berger Straße 140, 60385 Frankfurt",
    cityLabel: "Kota",
    notesLabel: "Catatan / Kapasitas",
    notesPlaceholder: "cth. 4 Charger Cepat · 06:00–22:00",
    coordsLabel: "Titik PostGIS (Lintang / Bujur)",
    saveBtn: "Simpan ke PostGIS",
    savingBtn: "Menyimpan...",
    saveErrorFallback: "Gagal menyimpan lokasi.",
    networkSaveError: "Gangguan jaringan saat menyimpan.",
    cancelBtn: "Batal",
    clickMapGuide: "Klik di mana saja pada peta untuk memindahkan pusat radius (cincin biru)",
    mapFallbackTitle: "Kanvas Spasial Rhein-Main (Klik untuk memindahkan pusat)",
    routeSourceOsrm: "OSRM",
    routeSourceEstimated: "Estimasi Rute",
    routeMinSuffix: "mnt",
    zoomInLabel: "Perbesar peta",
    zoomOutLabel: "Perkecil peta",
    resetViewLabel: "Reset tampilan ke pusat Frankfurt",
    legendCenter: "Pusat",
    legendActive: "Aktif",
    legendMaint: "Pemeliharaan",
    drawerTitle: "PostGIS SQL · Log Audit · OpenAPI 3.1",
    closeInspectorLabel: "Tutup inspektor",
    sqlHeading: "Kueri PostGIS Terakhir Dijalankan",
    openapiHeading: "Kontrak REST & OpenAPI 3.1",
    openApiLoading: "Memuat skema OpenAPI 3.1...",
    ciHeading: "Arsitektur Produksi & Kepatuhan GDPR",
    archBullets: [
      "Autentikasi Admin HMAC di sisi server melindungi aksi CREATE, UPDATE, CSV_IMPORT & DELETE",
      "Geokode alamat langsung Photon OSM & estimasi waktu tempuh berkendara OSRM",
      "Database Supabase eu-central-1 (Frankfurt) PostgreSQL + indeks spasial GiST & RLS",
      "Pengujian E2E Playwright + Vitest + .gitlab-ci.yml & multi-stage Dockerfile",
    ],
    envNoticeTitle: "Koneksi Langsung Supabase (eu-central-1 Frankfurt)",
    envNoticeBody:
      "Seluruh pencarian spasial dijalankan melalui indeks GiST PostGIS dan fungsi RPC terparameterisasi di Frankfurt.",
    auditTab: "Log Audit",
    sqlTab: "SQL & OpenAPI",
    auditLoadingLabel: "Memuat...",
    auditActorLabel: "Aktor",
    auditDateLocale: "id-ID",
    auditEmpty: "Belum ada catatan log audit.",
    authTitle: "Masuk Admin Workspace",
    authSubtitle:
      "Akses ubah data (tambah lokasi, ubah status, impor CSV, hapus) dilindungi di server menggunakan cookie sesi HMAC dan tercatat di Log Audit.",
    demoAdminBtn: "Masuk 1-Klik Demo Admin Rekruter",
    orManualLabel: "atau login manual",
    emailLabel: "Email",
    passwordLabel: "Kata Sandi",
    loginSubmitBtn: "Masuk",
    authFailedError: "Login gagal.",
    networkError: "Terjadi kesalahan jaringan.",
    csvModalTitle: "Impor Batch CSV → Supabase PostGIS",
    csvChooseFile: "Pilih File .CSV",
    csvLoadTemplate: "Unduh Contoh CSV",
    csvContentLabel: "Isi CSV (`name;category;city;address;status;notes;lat;lng`)",
    csvPreviewTitle: "Pratinjau & Validasi Skema Zod",
    csvValidRowsSuffix: "baris valid",
    csvImportingBtn: "Mengimpor...",
    csvImportSubmitSuffix: "Impor lokasi",
    csvImportFailed: "Impor batch gagal.",
    csvNetworkError: "Gangguan jaringan saat impor batch.",
    legalImpressum: "Profil & Legal",
    legalPrivacy: "Privasi (GDPR)",
    legalBackBtn: "← Kembali ke StandortSuche DE",
    navSectionExplore: "Geodata & Jaringan",
    navSectionPlatform: "Sistem & Kepatuhan",
    navDashboard: "Dasbor & Pencarian",
    navSql: "SQL PostGIS & API",
    navAudit: "Log Audit",
    heroBadge: "Platform Geospasial · eu-central-1 Frankfurt",
    heroHeadline: "StandortSuche.DE",
    heroSubline:
      "Analisis spasial real-time untuk depot logistik, stasiun pengisian EV & pusat layanan di wilayah Frankfurt.",
    regionBadge: "Frankfurt am Main",
    regionSubtitle: "Wilayah Metro Rhein-Main",
    filterCardTitle: "Pencarian Lokasi & Filter",
    statusFilterLabel: "Status Operasional",
    statusAll: "Semua Status",
    catSubDepot: "Logistik",
    catSubLadepunkt: "E-Mobility",
    catSubKundencenter: "Layanan",
    networkOverviewTitle: "Ringkasan Jaringan",
    networkActiveSuffix: "aktif di radius",
    kpiDepots: "Depot",
    kpiChargers: "Charger EV",
    kpiCenters: "Pusat Layanan",
    quickAccessTitle: "Akses Cepat",
    quickRouteTitle: "Rute OSRM",
    quickCsvTitle: "Impor CSV",
    quickGeoJsonTitle: "Ekspor GeoJSON",
    quickSystemTitle: "SQL · OpenAPI",
    selectedSitePanelTitle: "Lokasi Terpilih & Rute OSRM",
    sqlPreviewPanelTitle: "Kueri PostGIS Aktif (EPSG:4326)",
    openInspectorBtn: "Buka Inspektor",
    brandTagline: "Find. Connect. Optimize.",
    navAnalyses: "Analitik SQL",
    navReports: "Laporan & Audit",
    navSettings: "Pengaturan Admin",
    navHelp: "Bantuan & Legal",
    sidebarCardHeadline: "Solusi pemetaan lokasi efisien untuk jaringan modern.",
    learnMoreBtn: "Pelajari lebih lanjut",
    heroGreeting: "Selamat Datang di StandortSuche.DE",
    viewMapTab: "Peta",
    viewListTab: "Daftar",
    radiusSelectLabel: "Pilih radius",
    filterAndStatusLabel: "Filter & Status",
    moreFiltersBtn: "Filter lanjutan",
    findLocationsBtn: "Cari lokasi",
    exportCsvBtn: "Ekspor data (CSV / GeoJSON)",
    detailsBtn: "Detail",
    showAllBtn: "Lihat semua",
    overviewBottomTitle: "Ringkasan Lokasi Anda",
    evBannerEyebrow: "INFRASTRUKTUR E-MOBILITY",
    evBannerTitle: "Kelola jaringan pengisian EV secara cerdas",
    evBannerDesc:
      "Temukan titik pengisian daya tersedia di wilayah Anda dan rencanakan rute secara efisien.",
    allToolsBtn: "Semua Alat",
    quickRouteFullTitle: "Perencanaan Rute (OSRM)",
    quickCsvFullTitle: "Impor / Ekspor CSV",
    quickGeoJsonFullTitle: "Unduh GeoJSON",
    quickSystemFullTitle: "Status Sistem",
    impressum: {
      title: "Profil Proyek & Pemberitahuan Legal (Impressum)",
      introPrefix: "adalah platform referensi & portofolio setara produksi yang dibangun oleh",
      introSuffix: ".",
      contactLabel: "Kontak",
      opsLabel: "Operasional Teknis",
      opsBody:
        "Next.js 15 di-hosting di Vercel (Edge/Node) dengan database Supabase PostgreSQL + PostGIS di wilayah Uni Eropa Frankfurt (eu-central-1).",
      demoNotice:
        "Catatan Data Contoh: 40 data lokasi awal di wilayah Frankfurt Rhein-Main digunakan sebagai demonstrasi teknis kueri spasial PostGIS (ST_DWithin, ST_Distance, GeoJSON, impor batch CSV) dan bukan merupakan data resmi instansi.",
    },
    datenschutz: {
      title: "Kebijakan Privasi (DSGVO / GDPR)",
      sec1Title: "1. Pemrosesan Data & Lokasi Server",
      sec1Body:
        "Seluruh data lokasi berkoordinat (geo_locations) serta log perubahan (geo_audit_logs) disimpan di database PostgreSQL/PostGIS Supabase di Frankfurt am Main (eu-central-1).",
      sec2Title: "2. Pencarian Alamat & Estimasi Rute",
      sec2Body:
        "Saat mencari alamat, kata kunci diteruskan melalui server ke layanan Photon (Komoot/OpenStreetMap). Fitur estimasi rute mengirim koordinat awal/tujuan ke OSRM tanpa menyimpan profil pribadi pengguna.",
      sec3Title: "3. Cookie Sesi",
      sec3Body:
        "Fitur Admin yang terproteksi hanya menggunakan cookie sesi httpOnly HMAC yang wajib secara teknis (standort_admin_session). Tidak ada cookie pelacakan maupun iklan yang digunakan.",
    },
  },
};
