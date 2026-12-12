"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Building2,
  Car,
  ChevronRight,
  Code2,
  Database,
  Download,
  FileSpreadsheet,
  History,
  LayoutDashboard,
  Lock,
  LogOut,
  MapPin,
  Menu,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  Truck,
  X,
  Zap,
} from "lucide-react";
import { DISTRICT_PRESETS, formatDistanceLabel } from "@/domain/geoMath";
import type {
  AdminSessionInfo,
  GeoCategory,
  GeoCategoryFilter,
  GeocodeSuggestion,
  GeoLocationItem,
  GeoStatus,
  RouteEstimate,
  SpatialSearchResponse,
} from "@/domain/types";
import { DICTIONARY } from "@/i18n/dictionaries";
import { AddLocationModal } from "./AddLocationModal";
import { AdminAuthModal } from "./AdminAuthModal";
import { ApiInspectorDrawer } from "./ApiInspectorDrawer";
import { CsvImportModal } from "./CsvImportModal";
import { FrankfurtMap } from "./FrankfurtMap";
import { LanguageSwitcher, usePersistedLang } from "./LanguageSwitcher";

interface StandortWorkspaceProps {
  initialData: SpatialSearchResponse;
  initialSession: AdminSessionInfo;
}

type StatusFilter = "Alle" | GeoStatus;

const CATEGORY_TILES: readonly {
  key: GeoCategory;
  icon: typeof Truck;
  activeCls: string;
  badgeCls: string;
  dotCls: string;
}[] = [
  {
    key: "Depot",
    icon: Truck,
    activeCls: "border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8] ring-1 ring-[#2563EB]/20",
    badgeCls: "bg-[#DBEAFE] text-[#1D4ED8]",
    dotCls: "bg-[#2563EB]",
  },
  {
    key: "Ladepunkt",
    icon: Zap,
    activeCls: "border-[#059669] bg-[#ECFDF5] text-[#047857] ring-1 ring-[#059669]/20",
    badgeCls: "bg-[#D1FAE5] text-[#047857]",
    dotCls: "bg-[#059669]",
  },
  {
    key: "Kundencenter",
    icon: Building2,
    activeCls: "border-[#7C3AED] bg-[#F5F3FF] text-[#6D28D9] ring-1 ring-[#7C3AED]/20",
    badgeCls: "bg-[#EDE9FE] text-[#6D28D9]",
    dotCls: "bg-[#7C3AED]",
  },
];

const CATEGORY_THUMBNAIL: Record<GeoCategory, string> = {
  Depot: "/images/cat-depot.jpg",
  Ladepunkt: "/images/cat-ladepunkt.jpg",
  Kundencenter: "/images/cat-kundencenter.jpg",
};

export function StandortWorkspace({
  initialData,
  initialSession,
}: StandortWorkspaceProps) {
  const [lang, setLang] = usePersistedLang();
  const t = DICTIONARY[lang];

  const [session, setSession] = useState<AdminSessionInfo>(initialSession);
  const [centerLat, setCenterLat] = useState(initialData.query.lat);
  const [centerLng, setCenterLng] = useState(initialData.query.lng);
  const [radiusMeters, setRadiusMeters] = useState(initialData.query.radiusMeters);
  const [category, setCategory] = useState<GeoCategoryFilter>(
    initialData.query.category,
  );
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("Alle");

  const [locations, setLocations] = useState<GeoLocationItem[]>(
    initialData.locations,
  );
  const [mode, setMode] = useState(initialData.mode);
  const [latencyMs, setLatencyMs] = useState(initialData.latencyMs);
  const [executedSql, setExecutedSql] = useState(initialData.executedSql);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialData.locations[0]?.id ?? null,
  );
  const [focusSelectedSeq, setFocusSelectedSeq] = useState(0);
  const [selectedRouteEst, setSelectedRouteEst] = useState<RouteEstimate | null>(null);
  const [loading, setLoading] = useState(false);

  const [searchInput, setSearchInput] = useState("");
  const [suggestions, setSuggestions] = useState<GeocodeSuggestion[]>([]);
  const [searchingAddr, setSearchingAddr] = useState(false);
  const [districtMenuOpen, setDistrictMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<"add" | "csv" | null>(null);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [inspectorTab, setInspectorTab] = useState<"sql" | "audit">("sql");

  const runSearch = useCallback(
    async (lat: number, lng: number, rad: number, cat: GeoCategoryFilter) => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          lat: String(lat),
          lng: String(lng),
          radiusMeters: String(rad),
          category: cat,
        });
        const res = await fetch(`/api/locations?${params.toString()}`);
        if (!res.ok) return;
        const json = (await res.json()) as SpatialSearchResponse;
        setLocations(json.locations);
        setMode(json.mode);
        setLatencyMs(json.latencyMs);
        setExecutedSql(json.executedSql);
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void runSearch(centerLat, centerLng, radiusMeters, category);
    }, 140);
    return () => clearTimeout(timer);
  }, [centerLat, centerLng, radiusMeters, category, runSearch]);

  const visibleLocations = useMemo(() => {
    if (statusFilter === "Alle") return locations;
    return locations.filter((item) => item.status === statusFilter);
  }, [locations, statusFilter]);

  useEffect(() => {
    setSelectedId((prev) =>
      visibleLocations.some((item) => item.id === prev)
        ? prev
        : (visibleLocations[0]?.id ?? null),
    );
  }, [visibleLocations]);

  const kpiCounts = useMemo(() => {
    let depots = 0;
    let chargers = 0;
    let centers = 0;
    let activeTotal = 0;
    for (const loc of locations) {
      if (loc.category === "Depot") depots += 1;
      else if (loc.category === "Ladepunkt") chargers += 1;
      else if (loc.category === "Kundencenter") centers += 1;
      if (loc.status === "Aktiv") activeTotal += 1;
    }
    return { depots, chargers, centers, activeTotal };
  }, [locations]);

  const activeDistrict = useMemo(() => {
    return (
      DISTRICT_PRESETS.find(
        (preset) =>
          Math.abs(preset.lat - centerLat) < 0.002 &&
          Math.abs(preset.lng - centerLng) < 0.002,
      ) ?? null
    );
  }, [centerLat, centerLng]);

  const selectedLocation = useMemo(
    () => visibleLocations.find((item) => item.id === selectedId) ?? null,
    [visibleLocations, selectedId],
  );

  // Live address autocomplete (Photon OSM / local Frankfurt index)
  useEffect(() => {
    const q = searchInput.trim();
    if (q.length < 2) {
      setSuggestions([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearchingAddr(true);
      try {
        const res = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const json = (await res.json()) as { suggestions?: GeocodeSuggestion[] };
        setSuggestions(json.suggestions ?? []);
      } catch {
        // aborted
      } finally {
        setSearchingAddr(false);
      }
    }, 260);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchInput]);

  const requireAdmin = (next: "add" | "csv") => {
    if (session.authenticated) {
      if (next === "add") setAddModalOpen(true);
      if (next === "csv") setCsvModalOpen(true);
    } else {
      setPendingAction(next);
      setAuthModalOpen(true);
    }
  };

  const handleToggleStatus = async (loc: GeoLocationItem) => {
    if (!session.authenticated) {
      setAuthModalOpen(true);
      return;
    }
    const nextStatus = loc.status === "Aktiv" ? "Wartung" : "Aktiv";
    const res = await fetch(`/api/locations/${loc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      await runSearch(centerLat, centerLng, radiusMeters, category);
    }
  };

  const handleDelete = async (loc: GeoLocationItem) => {
    if (!session.authenticated) {
      setAuthModalOpen(true);
      return;
    }
    const res = await fetch(`/api/locations/${loc.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await runSearch(centerLat, centerLng, radiusMeters, category);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/session", { method: "DELETE" });
    setSession({ authenticated: false, email: null, role: "guest" });
  };

  const openInspectorOn = (tab: "sql" | "audit") => {
    setInspectorTab(tab);
    setInspectorOpen(true);
    setMobileNavOpen(false);
  };

  const exportUrl = `/api/locations/export?lat=${centerLat}&lng=${centerLng}&radiusMeters=${radiusMeters}&category=${encodeURIComponent(category)}`;

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-gradient-to-b from-[#091A34] via-[#0D2345] to-[#08172E] px-3.5 py-4 text-white">
      <div>
        {/* Brand Lockup */}
        <div className="flex items-center justify-between gap-2 px-1.5 pb-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#2563EB] shadow-md shadow-[#2563EB]/30">
              <svg width="20" height="20" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <circle
                  cx="16"
                  cy="16"
                  r="10"
                  stroke="#BFDBFE"
                  strokeWidth="2.2"
                  strokeDasharray="3 2"
                />
                <circle cx="16" cy="16" r="4.5" fill="#10B981" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight text-white">StandortSuche.DE</p>
              <a
                href="https://www.devdivo.my.id"
                target="_blank"
                rel="noreferrer"
                className="text-[10px] font-medium text-[#93C5FD] hover:text-white"
              >
                by devdivo.my.id
              </a>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label={t.cancelBtn}
            className="rounded-lg p-1 text-[#93C5FD] hover:bg-white/10 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Section 1: Network & Categories */}
        <p className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
          {t.navSectionExplore}
        </p>
        <nav className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setCategory("Alle");
              setStatusFilter("Alle");
              setMobileNavOpen(false);
            }}
            className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium transition ${
              category === "Alle" && statusFilter === "Alle"
                ? "bg-[#2563EB] text-white shadow-sm"
                : "text-[#CBD5E1] hover:bg-white/8 hover:text-white"
            }`}
          >
            <LayoutDashboard className="h-4 w-4 shrink-0" />
            <span>{t.navDashboard}</span>
          </button>

          {CATEGORY_TILES.map(({ key, icon: Icon }) => {
            const active = category === key;
            const subtitle =
              key === "Depot"
                ? t.catSubDepot
                : key === "Ladepunkt"
                  ? t.catSubLadepunkt
                  : t.catSubKundencenter;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setCategory(key);
                  setMobileNavOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition ${
                  active
                    ? "bg-white/15 text-white ring-1 ring-white/20"
                    : "text-[#CBD5E1] hover:bg-white/8 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0 text-[#93C5FD]" />
                  <span>
                    <span className="block text-xs font-medium leading-tight">
                      {t.categoryNames[key]}
                    </span>
                    <span className="block text-[10px] text-[#94A3B8]">{subtitle}</span>
                  </span>
                </span>
                {active && <ChevronRight className="h-3.5 w-3.5 text-[#93C5FD]" />}
              </button>
            );
          })}
        </nav>

        {/* Navigation Section 2: Platform, SQL & Audit */}
        <p className="mt-6 px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
          {t.navSectionPlatform}
        </p>
        <nav className="space-y-1">
          <button
            type="button"
            onClick={() => openInspectorOn("sql")}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#CBD5E1] transition hover:bg-white/8 hover:text-white"
          >
            <Database className="h-4 w-4 shrink-0 text-[#60A5FA]" />
            <span>{t.navSql}</span>
          </button>
          <button
            type="button"
            onClick={() => openInspectorOn("audit")}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#CBD5E1] transition hover:bg-white/8 hover:text-white"
          >
            <History className="h-4 w-4 shrink-0 text-[#34D399]" />
            <span>{t.navAudit}</span>
          </button>
          {session.authenticated ? (
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium text-[#6EE7B7] transition hover:bg-white/8"
            >
              <span className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>{t.adminActiveLabel}</span>
              </span>
              <LogOut className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setAuthModalOpen(true);
                setMobileNavOpen(false);
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#CBD5E1] transition hover:bg-white/8 hover:text-white"
            >
              <Lock className="h-4 w-4 shrink-0 text-[#93C5FD]" />
              <span>{t.adminLoginBtn}</span>
            </button>
          )}
        </nav>
      </div>

      {/* Live Infrastructure Health & Legal Footer inside Sidebar (replaces fake marketing banner) */}
      <div className="space-y-3 border-t border-white/10 pt-3">
        <div
          data-testid="db-mode-badge"
          className="rounded-xl border border-white/10 bg-white/5 p-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white">
              <span
                className={`h-2 w-2 rounded-full ${
                  mode === "supabase-postgis" ? "bg-[#10B981]" : "bg-[#60A5FA]"
                }`}
              />
              {mode === "supabase-postgis" ? t.modePostgis : t.modeFallback}
            </span>
            <span className="font-mono-tabular text-[10px] text-[#93C5FD]">
              {latencyMs}ms
            </span>
          </div>
          <p className="mt-1 text-[10px] text-[#94A3B8]">
            PostgreSQL + PostGIS · eu-central-1
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 px-1 text-[10px] text-[#94A3B8]">
          <Link href="/impressum" className="hover:text-white hover:underline">
            {t.legalImpressum}
          </Link>
          <Link href="/datenschutz" className="hover:text-white hover:underline">
            {t.legalPrivacy}
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F1F5F9] text-[#0F172A]">
      {/* Fixed Enterprise Navigation Rail (Desktop lg+) */}
      <aside className="hidden w-[228px] shrink-0 lg:block xl:w-[240px]">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 max-w-[80vw] shadow-2xl">{sidebarContent}</div>
          <button
            type="button"
            aria-label={t.cancelBtn}
            onClick={() => setMobileNavOpen(false)}
            className="flex-1 bg-[#0F172A]/50 backdrop-blur-xs"
          />
        </div>
      )}

      {/* Right Main Enterprise Content Canvas */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Utility Header with Live OSM Address Search, Language & Admin */}
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2.5 border-b border-[#E2E8F0] bg-white/95 px-4 py-2.5 backdrop-blur lg:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
              className="rounded-lg border border-[#E2E8F0] p-2 text-[#334155] hover:bg-[#F8FAFC] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="relative w-full max-w-md">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#94A3B8]" />
              <input
                id="address-geocode-input"
                aria-label={t.addressSearchLabel}
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={t.addressSearchPlaceholder}
                className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] py-2 pl-8.5 pr-8 text-xs text-[#0F172A] outline-none transition focus:border-[#2563EB] focus:bg-white focus:ring-2 focus:ring-[#2563EB]/15"
              />
              {searchingAddr && (
                <RefreshCw className="absolute right-3 top-2.5 h-3.5 w-3.5 animate-spin text-[#2563EB]" />
              )}

              {suggestions.length > 0 && (
                <ul
                  data-testid="geocode-suggestions"
                  className="absolute left-0 right-0 top-full z-40 mt-1 max-h-56 overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white p-1 shadow-xl"
                >
                  {suggestions.map((s, idx) => (
                    <li key={`${s.label}-${idx}`}>
                      <button
                        type="button"
                        onClick={() => {
                          setCenterLat(s.lat);
                          setCenterLng(s.lng);
                          setSearchInput(s.label);
                          setSuggestions([]);
                        }}
                        className="flex w-full items-start justify-between gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-[#F8FAFC]"
                      >
                        <div>
                          <div className="text-xs font-semibold text-[#0F172A]">{s.label}</div>
                          <div className="text-[11px] text-[#64748B]">{s.subtitle}</div>
                        </div>
                        <span className="shrink-0 rounded bg-[#EFF6FF] px-1.5 py-0.5 text-[9px] font-medium text-[#2563EB]">
                          {s.source === "photon-osm" ? t.geocodeSourceOsm : t.geocodeSourceIndex}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {session.authenticated ? (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800">
                <ShieldCheck className="h-3.5 w-3.5 text-[#059669]" />
                <span className="hidden sm:inline">{t.adminActiveLabel}</span>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  aria-label={t.logoutBtn}
                  className="rounded p-0.5 text-emerald-700 hover:bg-emerald-100"
                >
                  <LogOut className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                <Lock className="h-3.5 w-3.5 text-[#2563EB]" />
                <span className="hidden sm:inline">{t.adminLoginBtn}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => openInspectorOn("sql")}
              className="hidden items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC] sm:inline-flex"
            >
              <Code2 className="h-3.5 w-3.5 text-[#2563EB]" />
              <span>{t.apiDrawerBtn}</span>
            </button>

            <LanguageSwitcher lang={lang} onChange={setLang} />
          </div>
        </header>

        {/* Compact Skyline Context Header */}
        <section className="relative overflow-hidden border-b border-[#E2E8F0] bg-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-full bg-cover bg-right opacity-25 md:w-2/3 md:opacity-45"
            style={{ backgroundImage: "url('/images/frankfurt-skyline.jpg')" }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white via-white/92 to-white/25"
          />

          <div className="relative flex flex-wrap items-center justify-between gap-3 px-4 py-4 lg:px-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#DBEAFE] bg-[#EFF6FF] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#1D4ED8]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
                {t.heroBadge}
              </div>
              <div className="mt-1.5 flex flex-wrap items-baseline gap-2.5">
                <h1 className="text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl">
                  StandortSuche DE
                </h1>
                <span className="text-xs font-medium text-[#64748B]">
                  <span className="hidden sm:inline">· </span>
                  {t.appSubtitle}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#475569]">{t.heroSubline}</p>
            </div>

            {/* Interactive Frankfurt District Selector Pill */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setDistrictMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-2.5 rounded-xl border border-[#CBD5E1] bg-[#0F172A]/90 px-3.5 py-2 text-left text-white shadow-sm backdrop-blur transition hover:bg-[#0F172A]"
              >
                <MapPin className="h-4 w-4 shrink-0 text-[#60A5FA]" />
                <span>
                  <span className="block text-xs font-semibold leading-tight">
                    {activeDistrict ? activeDistrict.label : t.regionBadge}
                  </span>
                  <span className="block text-[10px] text-[#CBD5E1]">
                    {activeDistrict ? activeDistrict.subtitle : t.regionSubtitle}
                  </span>
                </span>
                <ChevronRight className="h-3.5 w-3.5 rotate-90 text-[#94A3B8]" />
              </button>

              {districtMenuOpen && (
                <div className="absolute right-0 top-full z-40 mt-1.5 w-60 rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-xl">
                  <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#64748B]">
                    {t.districtLabel}
                  </p>
                  {DISTRICT_PRESETS.map((preset) => {
                    const isActive =
                      Math.abs(preset.lat - centerLat) < 0.002 &&
                      Math.abs(preset.lng - centerLng) < 0.002;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setCenterLat(preset.lat);
                          setCenterLng(preset.lng);
                          setDistrictMenuOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                          isActive
                            ? "bg-[#EFF6FF] font-semibold text-[#1D4ED8]"
                            : "text-[#334155] hover:bg-[#F8FAFC]"
                        }`}
                      >
                        <span>{preset.label}</span>
                        <span className="text-[10px] text-[#94A3B8]">{preset.subtitle}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Main 3-Column Bento Spatial Workspace */}
        <main className="grid flex-1 grid-cols-1 gap-4 p-4 lg:p-5 xl:grid-cols-[290px_minmax(0,1fr)_325px]">
          {/* Column 1: Search Controls, 3-Tile Category Picker, Radius & Actions */}
          <section className="flex flex-col gap-4">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
              <div className="flex items-center justify-between gap-2 pb-3">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-[#2563EB]" />
                  <h2 className="text-sm font-semibold text-[#0F172A]">
                    {t.filterCardTitle}
                  </h2>
                </div>
                {category !== "Alle" && (
                  <button
                    type="button"
                    onClick={() => setCategory("Alle")}
                    className="rounded-md bg-[#F1F5F9] px-2 py-0.5 text-[10px] font-semibold text-[#475569] hover:bg-[#E2E8F0]"
                  >
                    {t.categoryNames.Alle}
                  </button>
                )}
              </div>

              {/* 3-Tile Visual Category Switcher */}
              <div className="grid grid-cols-3 gap-2">
                {CATEGORY_TILES.map(({ key, icon: Icon, activeCls }) => {
                  const isActive = category === key;
                  const subtitle =
                    key === "Depot"
                      ? t.catSubDepot
                      : key === "Ladepunkt"
                        ? t.catSubLadepunkt
                        : t.catSubKundencenter;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setCategory((prev) => (prev === key ? "Alle" : key))}
                      aria-pressed={isActive}
                      className={`flex flex-col items-center rounded-xl border p-2.5 text-center transition ${
                        isActive
                          ? activeCls
                          : "border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:border-[#CBD5E1] hover:bg-white"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="mt-1.5 text-[11px] font-semibold leading-tight">
                        {t.categoryNames[key]}
                      </span>
                      <span className="mt-0.5 text-[9px] opacity-75">{subtitle}</span>
                    </button>
                  );
                })}
              </div>

              {/* Quick District Pills */}
              <div className="mt-4">
                <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                  {t.districtLabel}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {DISTRICT_PRESETS.slice(0, 4).map((preset) => {
                    const isActive =
                      Math.abs(preset.lat - centerLat) < 0.002 &&
                      Math.abs(preset.lng - centerLng) < 0.002;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setCenterLat(preset.lat);
                          setCenterLng(preset.lng);
                        }}
                        className={`rounded-lg border px-2 py-1 text-[11px] font-medium transition ${
                          isActive
                            ? "border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]"
                            : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1]"
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* PostGIS ST_DWithin Radius Slider */}
              <div className="mt-4">
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="radius-slider"
                    className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]"
                  >
                    {t.radiusLabel}
                  </label>
                  <span
                    data-testid="radius-readout"
                    className="font-mono-tabular rounded-md bg-[#2563EB] px-2 py-0.5 text-[11px] font-semibold text-white"
                  >
                    {formatDistanceLabel(radiusMeters)}
                  </span>
                </div>
                <input
                  id="radius-slider"
                  type="range"
                  min={1000}
                  max={15000}
                  step={500}
                  value={radiusMeters}
                  onChange={(e) => setRadiusMeters(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer accent-[#2563EB]"
                />
                <div className="font-mono-tabular mt-1 flex justify-between text-[10px] text-[#94A3B8]">
                  <span>1 km</span>
                  <span>5 km</span>
                  <span>10 km</span>
                  <span>15 km</span>
                </div>
              </div>

              {/* Operational Status Filter */}
              <div className="mt-4">
                <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                  {t.statusFilterLabel}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(["Alle", "Aktiv", "Wartung"] as const).map((st) => {
                    const active = statusFilter === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatusFilter(st)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                          active
                            ? "border-[#0F172A] bg-[#0F172A] text-white"
                            : "border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]"
                        }`}
                      >
                        {st === "Aktiv" && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                        )}
                        {st === "Wartung" && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
                        )}
                        <span>{st === "Alle" ? t.statusAll : t.statusNames[st]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Primary Write & Export Actions */}
              <div className="mt-5 space-y-2 border-t border-[#F1F5F9] pt-4">
                <button
                  type="button"
                  onClick={() => requireAdmin("add")}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#1D4ED8]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{t.addBtn}</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => requireAdmin("csv")}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5 text-[#2563EB]" />
                    <span>{t.csvImportBtn}</span>
                  </button>
                  <a
                    href={exportUrl}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
                  >
                    <Download className="h-3.5 w-3.5 text-[#475569]" />
                    <span>{t.exportGeoJson}</span>
                  </a>
                </div>
                <p className="text-[11px] leading-snug text-[#64748B]">{t.pickMapHint}</p>
              </div>
            </div>
          </section>

          {/* Column 2: Dominant Interactive Map Stage + Engineering Telemetry Panel */}
          <section className="flex min-w-0 flex-col gap-4">
            <div className="h-[460px] overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs lg:h-[520px] xl:h-[560px]">
              <FrankfurtMap
                lang={lang}
                centerLat={centerLat}
                centerLng={centerLng}
                radiusMeters={radiusMeters}
                locations={visibleLocations}
                selectedId={selectedId}
                focusSelectedSeq={focusSelectedSeq}
                onMapClickCenter={(lat, lng) => {
                  setCenterLat(lat);
                  setCenterLng(lng);
                }}
                onSelectLocation={(loc) => setSelectedId(loc.id)}
                onRouteUpdate={setSelectedRouteEst}
              />
            </div>

            {/* Functional Below-Map Bar (Replaces marketing banner per Point #2) */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                    {t.selectedSitePanelTitle}
                  </span>
                  {selectedLocation && (
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                        selectedLocation.status === "Aktiv"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {t.statusNames[selectedLocation.status]}
                    </span>
                  )}
                </div>

                {selectedLocation ? (
                  <div className="mt-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[#0F172A]">
                          {selectedLocation.name}
                        </p>
                        <p className="text-xs text-[#64748B]">{selectedLocation.address}</p>
                      </div>
                      <span className="font-mono-tabular shrink-0 rounded-md bg-[#F1F5F9] px-2 py-0.5 text-xs font-semibold text-[#0F172A]">
                        {formatDistanceLabel(selectedLocation.distanceMeters)}
                      </span>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] text-[#334155]">
                      {selectedRouteEst && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#EFF6FF] px-2 py-1 font-medium text-[#1D4ED8]">
                          <Car className="h-3 w-3" />
                          <span className="font-mono-tabular">
                            ~{selectedRouteEst.durationMinutes} {t.routeMinSuffix} ·{" "}
                            {formatDistanceLabel(selectedRouteEst.distanceMeters)}
                          </span>
                        </span>
                      )}
                      <span className="font-mono-tabular text-[10px] text-[#64748B]">
                        {selectedLocation.lat.toFixed(4)}° N, {selectedLocation.lng.toFixed(4)}° E
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-[#64748B]">{t.noResults}</p>
                )}
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                    {t.sqlPreviewPanelTitle}
                  </span>
                  <button
                    type="button"
                    onClick={() => openInspectorOn("sql")}
                    className="text-[11px] font-semibold text-[#2563EB] hover:underline"
                  >
                    {t.openInspectorBtn} →
                  </button>
                </div>
                <pre className="clean-scroll mt-2 max-h-20 overflow-x-auto rounded-xl bg-[#0F172A] p-2.5 font-mono-tabular text-[10px] leading-relaxed text-[#E2E8F0]">
                  <code>{executedSql}</code>
                </pre>
              </div>
            </div>
          </section>

          {/* Column 3: Single Network KPI Card + Locations List + Quick Actions */}
          <section className="flex flex-col gap-4">
            {/* Single Dark-Navy Live Network KPI Card */}
            <div className="rounded-2xl bg-gradient-to-br from-[#0F2747] via-[#13325C] to-[#0B1D36] p-4 text-white shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-[#BFDBFE]">
                  {t.networkOverviewTitle}
                </h2>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium text-[#6EE7B7]">
                  {kpiCounts.activeTotal} {t.networkActiveSuffix}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-white/8 p-2.5 text-center">
                  <Truck className="mx-auto h-3.5 w-3.5 text-[#60A5FA]" />
                  <p className="font-mono-tabular mt-1 text-lg font-bold leading-none">
                    {kpiCounts.depots}
                  </p>
                  <p className="mt-1 text-[10px] text-[#CBD5E1]">{t.kpiDepots}</p>
                </div>
                <div className="rounded-xl bg-white/8 p-2.5 text-center">
                  <Zap className="mx-auto h-3.5 w-3.5 text-[#34D399]" />
                  <p className="font-mono-tabular mt-1 text-lg font-bold leading-none">
                    {kpiCounts.chargers}
                  </p>
                  <p className="mt-1 text-[10px] text-[#CBD5E1]">{t.kpiChargers}</p>
                </div>
                <div className="rounded-xl bg-white/8 p-2.5 text-center">
                  <Building2 className="mx-auto h-3.5 w-3.5 text-[#C4B5FD]" />
                  <p className="font-mono-tabular mt-1 text-lg font-bold leading-none">
                    {kpiCounts.centers}
                  </p>
                  <p className="mt-1 text-[10px] text-[#CBD5E1]">{t.kpiCenters}</p>
                </div>
              </div>
            </div>

            {/* Aktuelle Standorte List with Category Photos */}
            <div className="flex flex-1 flex-col rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
                  {t.resultsHeading} ({visibleLocations.length})
                </h2>
                {loading && <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#2563EB]" />}
              </div>

              {visibleLocations.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-5 text-center">
                  <p className="text-xs text-[#475569]">{t.noResults}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setRadiusMeters(12000);
                      setStatusFilter("Alle");
                    }}
                    className="mt-2.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#2563EB] hover:bg-[#EFF6FF]"
                  >
                    {t.emptyRadiusAction}
                  </button>
                </div>
              ) : (
                <ul
                  data-testid="locations-list"
                  className="clean-scroll max-h-[340px] space-y-2.5 overflow-y-auto pr-1"
                >
                  {visibleLocations.map((loc) => {
                    const selected = loc.id === selectedId;
                    const tileMeta = CATEGORY_TILES.find((c) => c.key === loc.category);
                    return (
                      <li
                        key={loc.id}
                        className={`rounded-xl border p-2.5 transition ${
                          selected
                            ? "border-[#2563EB] bg-[#EFF6FF]/45 ring-1 ring-[#2563EB]/20"
                            : "border-[#E2E8F0] bg-white hover:border-[#CBD5E1]"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedId(loc.id);
                            setFocusSelectedSeq((n) => n + 1);
                          }}
                          className="flex w-full items-start gap-2.5 text-left"
                        >
                          <Image
                            src={CATEGORY_THUMBNAIL[loc.category]}
                            alt={t.categoryNames[loc.category]}
                            width={44}
                            height={44}
                            className="h-11 w-11 shrink-0 rounded-lg border border-[#E2E8F0] object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <span className="truncate text-xs font-semibold text-[#0F172A]">
                                {loc.name}
                              </span>
                              <span className="font-mono-tabular shrink-0 rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[10px] font-semibold text-[#0F172A]">
                                {formatDistanceLabel(loc.distanceMeters)}
                              </span>
                            </div>
                            <p className="mt-0.5 truncate text-[11px] text-[#64748B]">
                              {loc.address}
                            </p>
                          </div>
                        </button>

                        <div className="mt-2 flex items-center justify-between gap-2 border-t border-[#F1F5F9] pt-2">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                tileMeta?.badgeCls ?? "bg-[#F8FAFC] text-[#475569]"
                              }`}
                            >
                              {t.categoryNames[loc.category]}
                            </span>
                            <span
                              className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                loc.status === "Aktiv"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-amber-50 text-amber-700"
                              }`}
                            >
                              {t.statusNames[loc.status]}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleToggleStatus(loc)}
                              className="rounded border border-[#E2E8F0] bg-white px-2 py-0.5 text-[10px] font-medium text-[#334155] hover:bg-[#F8FAFC]"
                            >
                              {t.toggleStatusBtn}
                            </button>
                            {!loc.isSeed && (
                              <button
                                type="button"
                                aria-label={`${t.deleteBtn} ${loc.name}`}
                                onClick={() => void handleDelete(loc)}
                                className="rounded border border-red-200 bg-white p-1 text-red-600 hover:bg-red-50"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Quick Access Functional Grid (Schnellzugriff) */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
              <h2 className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-[#475569]">
                {t.quickAccessTitle}
              </h2>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setFocusSelectedSeq((n) => n + 1)}
                  className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-left text-[11px] font-semibold text-[#0F172A] hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]"
                >
                  <Car className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
                  <span>{t.quickRouteTitle}</span>
                </button>
                <button
                  type="button"
                  onClick={() => requireAdmin("csv")}
                  className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-left text-[11px] font-semibold text-[#0F172A] hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
                  <span>{t.quickCsvTitle}</span>
                </button>
                <a
                  href={exportUrl}
                  className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-left text-[11px] font-semibold text-[#0F172A] hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]"
                >
                  <Download className="h-3.5 w-3.5 shrink-0 text-[#059669]" />
                  <span>{t.quickGeoJsonTitle}</span>
                </a>
                <button
                  type="button"
                  onClick={() => openInspectorOn("sql")}
                  className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-left text-[11px] font-semibold text-[#0F172A] hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]"
                >
                  <Code2 className="h-3.5 w-3.5 shrink-0 text-[#7C3AED]" />
                  <span>{t.quickSystemTitle}</span>
                </button>
              </div>
            </div>
          </section>
        </main>
      </div>

      <AdminAuthModal
        open={authModalOpen}
        lang={lang}
        onClose={() => {
          setAuthModalOpen(false);
          setPendingAction(null);
        }}
        onAuthenticated={(newSession) => {
          setSession(newSession);
          setAuthModalOpen(false);
          if (pendingAction === "add") setAddModalOpen(true);
          if (pendingAction === "csv") setCsvModalOpen(true);
          setPendingAction(null);
        }}
      />

      <AddLocationModal
        open={addModalOpen}
        lang={lang}
        initialLat={centerLat}
        initialLng={centerLng}
        onClose={() => setAddModalOpen(false)}
        onCreated={(created) => {
          setAddModalOpen(false);
          setCenterLat(created.lat);
          setCenterLng(created.lng);
          setSelectedId(created.id);
          void runSearch(created.lat, created.lng, radiusMeters, category);
        }}
      />

      <CsvImportModal
        open={csvModalOpen}
        lang={lang}
        onClose={() => setCsvModalOpen(false)}
        onImported={() => {
          setCsvModalOpen(false);
          void runSearch(centerLat, centerLng, 15000, "Alle");
          setRadiusMeters(15000);
          setCategory("Alle");
          setStatusFilter("Alle");
        }}
      />

      <ApiInspectorDrawer
        open={inspectorOpen}
        initialTab={inspectorTab}
        lang={lang}
        mode={mode}
        latencyMs={latencyMs}
        executedSql={executedSql}
        onClose={() => setInspectorOpen(false)}
      />
    </div>
  );
}
