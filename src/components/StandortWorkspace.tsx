"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bell,
  Building2,
  ChevronDown,
  ChevronRight,
  Compass,
  Crosshair,
  Download,
  FileSpreadsheet,
  FileText,
  HelpCircle,
  Home,
  Lock,
  LogOut,
  MapPin,
  Menu,
  Plus,
  RefreshCw,
  Search,
  Settings,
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
  sparkStroke: string;
  sparkFill: string;
  sparkPath: string;
}[] = [
  {
    key: "Depot",
    icon: Truck,
    activeCls:
      "border-[#93C5FD] bg-[#DCEBFF] text-[#1E3A8A] shadow-xs ring-1 ring-[#60A5FA]/50",
    sparkStroke: "#3B82F6",
    sparkFill: "rgba(59,130,246,0.14)",
    sparkPath: "M0,22 C16,20 26,11 40,14 C54,17 64,6 80,10 C92,13 102,18 116,12",
  },
  {
    key: "Ladepunkt",
    icon: Zap,
    activeCls:
      "border-[#6EE7B7] bg-[#DCFCE7] text-[#065F46] shadow-xs ring-1 ring-[#34D399]/50",
    sparkStroke: "#10B981",
    sparkFill: "rgba(16,185,129,0.14)",
    sparkPath: "M0,24 C18,22 30,15 44,12 C60,9 72,16 86,8 C98,4 106,9 116,6",
  },
  {
    key: "Kundencenter",
    icon: Building2,
    activeCls:
      "border-[#C4B5FD] bg-[#EDE9FE] text-[#4C1D95] shadow-xs ring-1 ring-[#A78BFA]/50",
    sparkStroke: "#8B5CF6",
    sparkFill: "rgba(139,92,246,0.14)",
    sparkPath: "M0,20 C16,14 28,20 42,16 C56,12 70,19 84,11 C96,6 106,10 116,13",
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
  const [viewMode, setViewMode] = useState<"map" | "list">("map");
  const [mapExpanded, setMapExpanded] = useState(false);
  const [showMoreControls, setShowMoreControls] = useState(false);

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
    let depotsActive = 0;
    let chargers = 0;
    let chargersActive = 0;
    let centers = 0;
    let centersActive = 0;
    let maint = 0;
    for (const loc of locations) {
      if (loc.category === "Depot") {
        depots += 1;
        if (loc.status === "Aktiv") depotsActive += 1;
      } else if (loc.category === "Ladepunkt") {
        chargers += 1;
        if (loc.status === "Aktiv") chargersActive += 1;
      } else if (loc.category === "Kundencenter") {
        centers += 1;
        if (loc.status === "Aktiv") centersActive += 1;
      }
      if (loc.status === "Wartung") maint += 1;
    }
    const depotPct = depots > 0 ? Math.round((depotsActive / depots) * 100) : 100;
    const chargerPct = chargers > 0 ? Math.round((chargersActive / chargers) * 100) : 100;
    const centerPct = centers > 0 ? Math.round((centersActive / centers) * 100) : 100;
    return { depots, chargers, centers, maint, depotPct, chargerPct, centerPct };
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
  const radiusPercent = ((radiusMeters - 1000) / (15000 - 1000)) * 100;

  return (
    <div className="flex min-h-screen flex-col bg-[#EAF1F9] text-[#0F172A]">
      {/* Polished 3-Zone Deep-Navy Glass Top Navigation Bar */}
      <nav className="sticky top-0 z-40 border-b border-[#38BDF8]/20 bg-gradient-to-r from-[#05142C] via-[#0B234A] to-[#061836] text-white shadow-[0_8px_24px_rgba(6,21,48,0.22)]">
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-4 xl:flex-nowrap xl:px-5">
          {/* Zone 1: Custom Nano Banana 3D Brand Emblem */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label="Open navigation"
              className="rounded-xl border border-white/15 bg-white/5 p-1.5 text-white hover:bg-white/12 lg:hidden"
            >
              {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setCategory("Alle");
                setStatusFilter("Alle");
                setViewMode("map");
                setMapExpanded(false);
              }}
              className="group flex items-center gap-2.5 text-left"
            >
              <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#38BDF8]/35 bg-[#071A38] shadow-md shadow-[#2563EB]/25 ring-1 ring-white/10">
                <Image
                  src="/images/brand-logo-3d.jpg"
                  alt="StandortSuche.DE"
                  width={36}
                  height={36}
                  className="h-full w-full scale-115 object-cover transition-transform group-hover:scale-125"
                />
              </span>
              <span>
                <span className="flex items-center gap-1.5 text-sm font-bold leading-tight tracking-tight text-white">
                  <span>StandortSuche.DE</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#10B981] shadow-[0_0_8px_#10B981]" />
                </span>
                <span className="hidden text-[10px] font-medium text-[#93C5FD] sm:block">
                  {t.brandTagline}
                </span>
              </span>
            </button>
          </div>

          {/* Zone 2: Balanced Dual Frosted-Glass Navigation Pill Docks */}
          <div className="hidden items-center gap-1.5 lg:flex">
            <div className="flex items-center gap-0.5 rounded-full border border-white/12 bg-white/[0.06] p-1 backdrop-blur-md">
              <button
                type="button"
                onClick={() => {
                  setCategory("Alle");
                  setStatusFilter("Alle");
                  setViewMode("map");
                }}
                className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                  category === "Alle" && statusFilter === "Alle"
                    ? "bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white shadow-sm shadow-[#2563EB]/40"
                    : "text-[#CBD5E1] hover:bg-white/10 hover:text-white"
                }`}
              >
                <Home className="h-3.5 w-3.5 shrink-0" />
                <span>Dashboard</span>
              </button>

              {CATEGORY_TILES.map(({ key, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCategory((prev) => (prev === key ? "Alle" : key))}
                  className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                    category === key
                      ? "bg-white/18 text-white shadow-xs ring-1 ring-white/25"
                      : "text-[#CBD5E1] hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 text-[#60A5FA]" />
                  <span>{t.categoryNames[key]}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-0.5 rounded-full border border-white/10 bg-[#041126]/65 p-1 backdrop-blur-md">
              <button
                type="button"
                onClick={() => openInspectorOn("sql")}
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 text-[11px] font-medium text-[#CBD5E1] transition hover:bg-white/10 hover:text-white"
              >
                <BarChart3 className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
                <span>{t.navAnalyses}</span>
              </button>
              <button
                type="button"
                onClick={() => openInspectorOn("audit")}
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 text-[11px] font-medium text-[#CBD5E1] transition hover:bg-white/10 hover:text-white"
              >
                <FileText className="h-3.5 w-3.5 shrink-0 text-[#34D399]" />
                <span>{t.navReports}</span>
              </button>
              <button
                type="button"
                onClick={() => requireAdmin("add")}
                className="hidden items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 text-[11px] font-medium text-[#CBD5E1] transition hover:bg-white/10 hover:text-white 2xl:inline-flex"
              >
                <Settings className="h-3.5 w-3.5 shrink-0 text-[#93C5FD]" />
                <span>{t.navSettings}</span>
              </button>
              <Link
                href="/impressum"
                className="hidden items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 text-[11px] font-medium text-[#CBD5E1] transition hover:bg-white/10 hover:text-white 2xl:inline-flex"
              >
                <HelpCircle className="h-3.5 w-3.5 shrink-0 text-[#93C5FD]" />
                <span>{t.navHelp}</span>
              </Link>
            </div>
          </div>

          {/* Zone 3: Right Frosted Utility & Profile Dock */}
          <div className="flex shrink-0 items-center gap-1.5">
            <a
              href="https://www.devdivo.my.id"
              target="_blank"
              rel="noreferrer"
              className="hidden rounded-full border border-white/15 bg-white/[0.07] px-2.5 py-1 text-[11px] font-medium text-[#93C5FD] transition hover:border-[#38BDF8]/40 hover:bg-white/15 hover:text-white xl:inline-flex xl:items-center xl:gap-1"
            >
              <span>devdivo.my.id</span>
              <span className="text-[10px] opacity-75">↗</span>
            </a>

            <LanguageSwitcher lang={lang} onChange={setLang} variant="dark" />

            <button
              type="button"
              onClick={() => openInspectorOn("audit")}
              aria-label={t.auditTab}
              className="relative flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20"
            >
              <Bell className="h-3.5 w-3.5" />
              <span className="font-mono-tabular absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#EF4444] px-1 text-[9px] font-bold text-white">
                {kpiCounts.maint}
              </span>
            </button>

            {session.authenticated ? (
              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 py-0.5 pl-0.5 pr-2">
                <Image
                  src="/images/admin-avatar.jpg"
                  alt={t.adminActiveLabel}
                  width={26}
                  height={26}
                  className="h-6.5 w-6.5 rounded-full object-cover"
                />
                <span className="hidden text-[11px] font-semibold text-emerald-300 sm:inline">
                  {t.adminActiveLabel}
                </span>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  aria-label={t.logoutBtn}
                  className="rounded-full p-1 text-emerald-200 hover:bg-white/10"
                >
                  <LogOut className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                aria-label={t.adminLoginBtn}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 py-0.5 pl-0.5 pr-2.5 text-xs font-medium text-white hover:bg-white/20"
              >
                <Image
                  src="/images/admin-avatar.jpg"
                  alt={t.adminLoginBtn}
                  width={26}
                  height={26}
                  className="h-6.5 w-6.5 rounded-full object-cover"
                />
                <Lock className="h-3 w-3 text-[#93C5FD]" />
                <ChevronDown className="h-3 w-3 text-[#CBD5E1]" />
              </button>
            )}
          </div>
        </div>

        {/* Mobile Dropdown Nav */}
        {mobileNavOpen && (
          <div className="space-y-1 border-t border-white/10 px-4 py-3 lg:hidden">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setCategory("Alle");
                  setMobileNavOpen(false);
                }}
                className="rounded-lg bg-[#1D63DC] px-3 py-1.5 text-xs font-semibold text-white"
              >
                Dashboard
              </button>
              {CATEGORY_TILES.map(({ key }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setCategory(key);
                    setMobileNavOpen(false);
                  }}
                  className="rounded-lg bg-white/10 px-3 py-1.5 text-xs text-white"
                >
                  {t.categoryNames[key]}
                </button>
              ))}
              <button
                type="button"
                onClick={() => openInspectorOn("sql")}
                className="rounded-lg bg-white/10 px-3 py-1.5 text-xs text-white"
              >
                {t.navAnalyses}
              </button>
              <button
                type="button"
                onClick={() => openInspectorOn("audit")}
                className="rounded-lg bg-white/10 px-3 py-1.5 text-xs text-white"
              >
                {t.navReports}
              </button>
              <Link
                href="/impressum"
                className="rounded-lg bg-white/10 px-3 py-1.5 text-xs text-white"
              >
                {t.legalImpressum}
              </Link>
              <Link
                href="/datenschutz"
                className="rounded-lg bg-white/10 px-3 py-1.5 text-xs text-white"
              >
                {t.legalPrivacy}
              </Link>
              <a
                href="mailto:divo732@gmail.com?subject=StandortSuche.DE%20Hilfe%20%26%20Support"
                className="rounded-lg bg-[#2563EB]/40 px-3 py-1.5 text-xs text-white"
              >
                {t.navHelp}: divo732@gmail.com
              </a>
            </div>
          </div>
        )}
      </nav>

      {/* Compact Skyline Hero Strip with Address Search & District Pill */}
      <header className="relative border-b border-[#CBD5E1]/70 bg-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-85"
          style={{ backgroundImage: "url('/images/frankfurt-skyline-hero.jpg')" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#EFF5FC]/96 via-[#EFF5FC]/78 to-[#0F172A]/25"
        />

        <div className="relative flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 lg:px-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[10px] font-medium text-[#334155]">
              <span className="rounded-full bg-white/85 px-2.5 py-0.5 font-semibold text-[#1E3A8A] shadow-2xs backdrop-blur">
                {t.heroBadge}
              </span>
              <span
                data-testid="db-mode-badge"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-0.5 font-semibold text-[#0F172A] backdrop-blur"
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    mode === "supabase-postgis" ? "bg-[#059669]" : "bg-[#2563EB]"
                  }`}
                />
                <span>{mode === "supabase-postgis" ? t.modePostgis : t.modeFallback}</span>
                <span className="font-mono-tabular text-[#64748B]">{latencyMs}ms</span>
              </span>
            </div>

            <h1 className="mt-1.5 text-xl font-extrabold tracking-tight text-[#0B1D36] sm:text-2xl">
              {t.heroGreeting}
            </h1>
            <p className="text-xs font-medium text-[#334155]">{t.heroSubline}</p>
          </div>

          <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
            {/* Live OSM Address Search */}
            <div className="relative w-full sm:w-80">
              <Search className="pointer-events-none absolute left-3.5 top-2.5 h-3.5 w-3.5 text-[#64748B]" />
              <input
                id="address-geocode-input"
                aria-label={t.addressSearchLabel}
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={t.addressSearchPlaceholder}
                className="w-full rounded-full border border-white/90 bg-white/94 py-2 pl-9 pr-8 text-xs text-[#0F172A] shadow-sm backdrop-blur outline-none transition focus:border-[#2563EB] focus:bg-white focus:ring-2 focus:ring-[#2563EB]/20"
              />
              {searchingAddr && (
                <RefreshCw className="absolute right-3 top-2.5 h-3.5 w-3.5 animate-spin text-[#2563EB]" />
              )}

              {suggestions.length > 0 && (
                <ul
                  data-testid="geocode-suggestions"
                  className="absolute left-0 right-0 top-full z-40 mt-1.5 max-h-56 overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-white p-1.5 shadow-xl"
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
                        className="flex w-full items-start justify-between gap-2 rounded-xl px-3 py-2 text-left hover:bg-[#F8FAFC]"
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

            {/* Dark Glass Region Preset Selector */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setDistrictMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-[#0B1F3A]/88 px-3.5 py-2 text-left text-white shadow-md backdrop-blur-md transition hover:bg-[#0B1F3A]"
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
                <ChevronRight className="h-3.5 w-3.5 text-[#93C5FD]" />
              </button>

              {districtMenuOpen && (
                <div className="absolute right-0 top-full z-40 mt-1.5 w-60 rounded-2xl border border-[#E2E8F0] bg-white p-1.5 shadow-xl">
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
                        className={`flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-xs transition ${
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
        </div>
      </header>

      {/* Main Map-First Responsive Grid (2-col on md tablet, 3-col on xl desktop, 1-col on mobile) */}
      <main className="flex-1 p-3 sm:p-4 lg:p-5">
        <div
          className={`grid grid-cols-1 gap-4 ${
            mapExpanded
              ? "md:grid-cols-[265px_minmax(0,1fr)] xl:grid-cols-[276px_minmax(0,1fr)]"
              : "md:grid-cols-[265px_minmax(0,1fr)] xl:grid-cols-[276px_minmax(0,1fr)_320px]"
          }`}
        >
          {/* Column 1: Standortsuche + Ihre Standortübersicht Sparklines */}
          <div className="flex flex-col gap-4">
            <section className="flex flex-col justify-between rounded-2xl border border-white/90 bg-white p-4 shadow-sm">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Crosshair className="h-4 w-4 text-[#1D63DC]" />
                    <h2 className="text-sm font-bold text-[#0F172A]">
                      {(t.filterCardTitle.split("&")[0] ?? t.filterCardTitle).trim()}
                    </h2>
                  </div>

                  <div className="inline-flex rounded-full bg-[#F1F5F9] p-0.5 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => setViewMode("map")}
                      className={`rounded-full px-3 py-1 transition ${
                        viewMode === "map"
                          ? "bg-[#1D63DC] text-white shadow-xs"
                          : "text-[#475569]"
                      }`}
                    >
                      {t.viewMapTab}
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode("list")}
                      className={`rounded-full px-3 py-1 transition ${
                        viewMode === "list"
                          ? "bg-[#1D63DC] text-white shadow-xs"
                          : "text-[#475569]"
                      }`}
                    >
                      {t.viewListTab}
                    </button>
                  </div>
                </div>

                {/* 3 Category Switcher Tiles */}
                <div className="mt-3.5 grid grid-cols-3 gap-1.5">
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
                        className={`flex flex-col items-center rounded-xl border px-1 py-2 text-center transition ${
                          isActive
                            ? activeCls
                            : "border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:border-[#CBD5E1] hover:bg-white"
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="mt-1 text-[10.5px] font-semibold leading-tight">
                          {t.categoryNames[key]}
                        </span>
                        <span className="mt-0.5 text-[9px] opacity-75">({subtitle})</span>
                      </button>
                    );
                  })}
                </div>

                {/* Umkreis wählen Slider */}
                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="radius-slider"
                      className="text-xs font-semibold text-[#0F172A]"
                    >
                      {t.radiusSelectLabel}
                    </label>
                    <span
                      data-testid="radius-readout"
                      className="font-mono-tabular rounded-full bg-[#1D63DC] px-2.5 py-0.5 text-[11px] font-semibold text-white"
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
                    style={{
                      background: `linear-gradient(to right, #1D63DC ${radiusPercent}%, #E2E8F0 ${radiusPercent}%)`,
                    }}
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-full accent-[#1D63DC]"
                  />
                  <div className="font-mono-tabular mt-1 flex justify-between text-[10px] text-[#64748B]">
                    <span>1 km</span>
                    <span>5 km</span>
                    <span>10 km</span>
                    <span>15 km</span>
                  </div>
                </div>

                {/* Filter & Status Pills */}
                <div className="mt-4">
                  <span className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                    {t.filterAndStatusLabel}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(["Alle", "Aktiv", "Wartung"] as const).map((st) => {
                      const active = statusFilter === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setStatusFilter(st)}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                            active
                              ? "border-[#1D63DC] bg-[#1D63DC] text-white"
                              : "border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:bg-white"
                          }`}
                        >
                          {st === "Aktiv" && (
                            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                          )}
                          {st === "Wartung" && (
                            <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
                          )}
                          <span>{st === "Alle" ? t.categoryNames.Alle : t.statusNames[st]}</span>
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => setShowMoreControls((v) => !v)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-white px-2.5 py-1 text-[11px] font-medium text-[#475569] hover:bg-[#F8FAFC]"
                    >
                      <SlidersHorizontal className="h-3 w-3" />
                      <span>{t.moreFiltersBtn}</span>
                    </button>
                  </div>

                  {showMoreControls && (
                    <div className="mt-2 flex flex-wrap gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2">
                      {DISTRICT_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            setCenterLat(preset.lat);
                            setCenterLng(preset.lng);
                          }}
                          className="rounded-lg border border-[#E2E8F0] bg-white px-2 py-1 text-[10px] font-medium text-[#334155] hover:border-[#2563EB]"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-4 space-y-2">
                <button
                  type="button"
                  onClick={() => void runSearch(centerLat, centerLng, radiusMeters, category)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#1D63DC] to-[#1E40AF] px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-[#1D63DC]/25 transition hover:brightness-110"
                >
                  <Search className="h-3.5 w-3.5" />
                  <span>{t.findLocationsBtn}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>

                <a
                  href={exportUrl}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-medium text-[#334155] transition hover:bg-[#F8FAFC]"
                >
                  <Download className="h-3.5 w-3.5 text-[#475569]" />
                  <span>{t.exportCsvBtn}</span>
                </a>

                <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                  <button
                    type="button"
                    onClick={() => requireAdmin("add")}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#DBEAFE] bg-[#EFF6FF] px-2.5 py-1.5 text-[11px] font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE]"
                  >
                    <Plus className="h-3 w-3" />
                    <span>{t.addBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => requireAdmin("csv")}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-[11px] font-semibold text-[#334155] hover:bg-white"
                  >
                    <FileSpreadsheet className="h-3 w-3 text-[#2563EB]" />
                    <span>{t.csvImportBtn}</span>
                  </button>
                </div>
              </div>
            </section>

            {/* Ihre Standortübersicht Sparkline Card */}
            <section className="rounded-2xl border border-white/90 bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-xs font-bold text-[#0F172A]">{t.overviewBottomTitle}</h2>
                <button
                  type="button"
                  onClick={() => openInspectorOn("sql")}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D63DC] hover:underline"
                >
                  <span>{t.showAllBtn}</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {CATEGORY_TILES.map(({ key, icon: Icon, sparkStroke, sparkFill, sparkPath }) => {
                  const val =
                    key === "Depot"
                      ? kpiCounts.depots
                      : key === "Ladepunkt"
                        ? kpiCounts.chargers
                        : kpiCounts.centers;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setCategory(key)}
                      className="flex flex-col items-center overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] pt-2.5 text-center transition hover:border-[#93C5FD] hover:bg-white"
                    >
                      <Icon className="h-4 w-4 text-[#1D63DC]" />
                      <span className="font-mono-tabular mt-1 text-lg font-extrabold leading-none text-[#0F172A]">
                        {val}
                      </span>
                      <span className="mt-0.5 text-[10px] font-medium text-[#64748B]">
                        {key === "Depot"
                          ? t.kpiDepots
                          : key === "Ladepunkt"
                            ? t.kpiChargers
                            : t.categoryNames.Kundencenter}
                      </span>
                      <svg
                        viewBox="0 0 116 28"
                        className="mt-2 h-6 w-full"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <path d={`${sparkPath} L116,28 L0,28 Z`} fill={sparkFill} />
                        <path
                          d={sparkPath}
                          fill="none"
                          stroke={sparkStroke}
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Column 2: GIANT MVP CENTER MAP STAGE + EV Banner Underneath */}
          <div className="flex min-w-0 flex-col gap-4">
            <section className="min-w-0 overflow-hidden rounded-2xl border border-white/90 bg-white p-1.5 shadow-sm">
              {viewMode === "map" ? (
                <div
                  className={`overflow-hidden rounded-xl transition-all ${
                    mapExpanded
                      ? "h-[600px] xl:h-[700px]"
                      : "h-[480px] xl:h-[580px]"
                  }`}
                >
                  <FrankfurtMap
                    lang={lang}
                    centerLat={centerLat}
                    centerLng={centerLng}
                    radiusMeters={radiusMeters}
                    locations={visibleLocations}
                    selectedId={selectedId}
                    focusSelectedSeq={focusSelectedSeq}
                    expanded={mapExpanded}
                    onToggleExpand={() => setMapExpanded((v) => !v)}
                    onMapClickCenter={(lat, lng) => {
                      setCenterLat(lat);
                      setCenterLng(lng);
                    }}
                    onSelectLocation={(loc) => setSelectedId(loc.id)}
                    onOpenLayers={() => openInspectorOn("sql")}
                  />
                </div>
              ) : (
                <div className="clean-scroll h-[480px] overflow-y-auto p-3 xl:h-[580px]">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#0F172A]">
                      {t.resultsHeading} ({visibleLocations.length})
                    </h3>
                    <span className="font-mono-tabular rounded bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-semibold text-[#1D4ED8]">
                      r = {formatDistanceLabel(radiusMeters)}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {visibleLocations.map((loc) => (
                      <div
                        key={loc.id}
                        className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-xs font-semibold text-[#0F172A]">{loc.name}</p>
                            <p className="text-[11px] text-[#64748B]">{loc.address}</p>
                          </div>
                          <span className="font-mono-tabular shrink-0 rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold">
                            {formatDistanceLabel(loc.distanceMeters)}
                          </span>
                        </div>
                        <div className="mt-2 flex items-center justify-between text-[10px]">
                          <span className="font-semibold text-[#1D4ED8]">
                            {t.categoryNames[loc.category]} · {t.statusNames[loc.status]}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedId(loc.id);
                              setViewMode("map");
                              setFocusSelectedSeq((n) => n + 1);
                            }}
                            className="font-semibold text-[#2563EB] hover:underline"
                          >
                            {t.viewMapTab} →
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* E-MOBILITY INFRASTRUKTUR Daylight EV Banner (non-overlapping responsive layout) */}
            <section className="relative flex min-h-[168px] flex-col justify-between overflow-hidden rounded-2xl bg-[#071A38] text-white shadow-sm sm:min-h-[148px] sm:flex-row sm:items-center">
              <Image
                src="/images/ev-charging-banner.jpg"
                alt={t.evBannerTitle}
                fill
                sizes="(max-width: 1280px) 100vw, 760px"
                className="object-cover object-[85%_72%]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-[#061835]/95 via-[#0A254E]/88 to-[#061835]/40 sm:bg-gradient-to-r sm:from-[#061835] sm:via-[#0A254E]/90 sm:via-45% sm:to-transparent"
              />
              <div className="relative z-10 max-w-full p-4 pb-14 sm:max-w-[60%] sm:p-5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#93C5FD]">
                  {t.evBannerEyebrow}
                </span>
                <h2 className="mt-1 text-base font-extrabold leading-snug text-white sm:text-lg">
                  {t.evBannerTitle}
                </h2>
                <p className="mt-1 text-[11px] leading-relaxed text-[#E2E8F0]">
                  {t.evBannerDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCategory("Ladepunkt");
                  setFocusSelectedSeq((n) => n + 1);
                }}
                className="absolute bottom-3.5 right-4 z-20 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[11px] font-bold text-[#0F172A] shadow-md transition hover:bg-[#EFF6FF]"
              >
                <span>{t.learnMoreBtn}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </section>
          </div>

          {/* Column 3 (hidden when mapExpanded): spans 2 cols neatly on md tablet, 1 col on xl desktop */}
          {!mapExpanded && (
            <div className="flex flex-col gap-4 md:col-span-2 xl:col-span-1">
              {/* Dark Navy Netzwerk-Übersicht Card: Seamless 3D Icons + Non-Overlapping Luminous Ribbon Wave */}
              <section className="relative overflow-hidden rounded-2xl bg-[#09234B] p-4 pb-8 text-white shadow-sm">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 360 36"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute bottom-0 left-0 z-0 h-7 w-full"
                >
                  <defs>
                    <linearGradient id="ribbonGradA" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#2563EB" stopOpacity="0.15" />
                      <stop offset="50%" stopColor="#38BDF8" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="#60A5FA" stopOpacity="0.25" />
                    </linearGradient>
                    <linearGradient id="ribbonStrokeA" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.35" />
                      <stop offset="48%" stopColor="#7DD3FC" stopOpacity="0.9" />
                      <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.7" />
                    </linearGradient>
                    <radialGradient id="nodeGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                      <stop offset="45%" stopColor="#38BDF8" stopOpacity="0.85" />
                      <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  <path
                    d="M0,26 C42,10 88,30 138,16 C188,4 238,28 292,15 C322,8 344,12 360,18 L360,36 L0,36 Z"
                    fill="url(#ribbonGradA)"
                  />
                  <path
                    d="M0,30 C54,20 104,8 164,23 C220,35 280,10 360,21 L360,36 L0,36 Z"
                    fill="rgba(37, 99, 235, 0.22)"
                  />
                  <path
                    d="M0,26 C42,10 88,30 138,16 C188,4 238,28 292,15 C322,8 344,12 360,18"
                    fill="none"
                    stroke="url(#ribbonStrokeA)"
                    strokeWidth="1.25"
                  />
                  <path
                    d="M0,30 C54,20 104,8 164,23 C220,35 280,10 360,21"
                    fill="none"
                    stroke="#60A5FA"
                    strokeWidth="0.9"
                    strokeOpacity="0.55"
                  />
                  <circle cx="38" cy="18" r="4" fill="url(#nodeGlow)" />
                  <circle cx="132" cy="17" r="4.5" fill="url(#nodeGlow)" />
                  <circle cx="226" cy="24" r="3.5" fill="url(#nodeGlow)" />
                  <circle cx="318" cy="12" r="5" fill="url(#nodeGlow)" />
                </svg>

                <div className="relative z-10 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <svg
                      viewBox="0 0 20 20"
                      className="h-4 w-4 text-[#60A5FA]"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <rect x="2" y="10" width="3.5" height="8" rx="1" />
                      <rect x="8.25" y="4" width="3.5" height="14" rx="1" />
                      <rect x="14.5" y="7" width="3.5" height="11" rx="1" />
                    </svg>
                    <h2 className="text-xs font-bold tracking-tight text-white">
                      {t.networkOverviewTitle}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => openInspectorOn("sql")}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#60A5FA] hover:text-white"
                  >
                    <span>{t.detailsBtn}</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>

                <div className="relative z-10 mt-3 grid grid-cols-3 divide-x divide-white/10 text-center">
                  <div className="px-1">
                    <div className="mx-auto h-11 w-11 mix-blend-lighten [mask-image:radial-gradient(circle,black_46%,transparent_76%)]">
                      <Image
                        src="/images/kpi-depot-3d.jpg"
                        alt={t.kpiDepots}
                        width={44}
                        height={44}
                        className="h-full w-full scale-115 object-cover"
                      />
                    </div>
                    <p className="font-mono-tabular mt-1 text-2xl font-bold leading-none">
                      {kpiCounts.depots}
                    </p>
                    <p className="mt-1 text-[10px] text-[#CBD5E1]">{t.kpiDepots}</p>
                    <p className="mt-0.5 text-[10px] font-semibold text-[#34D399]">
                      {kpiCounts.depotPct}% ↗
                    </p>
                  </div>
                  <div className="px-1">
                    <div className="mx-auto h-11 w-11 mix-blend-lighten [mask-image:radial-gradient(circle,black_46%,transparent_76%)]">
                      <Image
                        src="/images/kpi-ev-3d.jpg"
                        alt={t.kpiChargers}
                        width={44}
                        height={44}
                        className="h-full w-full scale-115 object-cover"
                      />
                    </div>
                    <p className="font-mono-tabular mt-1 text-2xl font-bold leading-none">
                      {kpiCounts.chargers}
                    </p>
                    <p className="mt-1 text-[10px] text-[#CBD5E1]">{t.kpiChargers}</p>
                    <p className="mt-0.5 text-[10px] font-semibold text-[#F59E0B]">
                      {kpiCounts.chargerPct}% ↗
                    </p>
                  </div>
                  <div className="px-1">
                    <div className="mx-auto h-11 w-11 mix-blend-lighten [mask-image:radial-gradient(circle,black_46%,transparent_76%)]">
                      <Image
                        src="/images/kpi-center-3d.jpg"
                        alt={t.kpiCenters}
                        width={44}
                        height={44}
                        className="h-full w-full scale-115 object-cover"
                      />
                    </div>
                    <p className="font-mono-tabular mt-1 text-2xl font-bold leading-none">
                      {kpiCounts.centers}
                    </p>
                    <p className="mt-1 text-[10px] text-[#CBD5E1]">{t.kpiCenters}</p>
                    <p className="mt-0.5 text-[10px] font-semibold text-[#34D399]">
                      {kpiCounts.centerPct}% ↗
                    </p>
                  </div>
                </div>
              </section>

              {/* Aktuelle Standorte Card */}
              <section className="flex flex-1 flex-col rounded-2xl border border-white/90 bg-white p-4 shadow-sm">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h2 className="text-xs font-bold text-[#0F172A]">
                    {t.resultsHeading} ({visibleLocations.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setRadiusMeters(15000);
                      setViewMode("list");
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D63DC] hover:underline"
                  >
                    <span>{t.showAllBtn}</span>
                    {loading ? (
                      <RefreshCw className="h-3 w-3 animate-spin" />
                    ) : (
                      <ArrowRight className="h-3 w-3" />
                    )}
                  </button>
                </div>

                {visibleLocations.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-4 text-center">
                    <p className="text-xs text-[#475569]">{t.noResults}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setRadiusMeters(12000);
                        setStatusFilter("Alle");
                      }}
                      className="mt-2 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#2563EB]"
                    >
                      {t.emptyRadiusAction}
                    </button>
                  </div>
                ) : (
                  <ul
                    data-testid="locations-list"
                    className="clean-scroll max-h-[300px] space-y-2 overflow-y-auto pr-1"
                  >
                    {visibleLocations.map((loc) => {
                      const selected = loc.id === selectedId;
                      return (
                        <li
                          key={loc.id}
                          className={`rounded-xl border p-2 transition ${
                            selected
                              ? "border-[#2563EB] bg-[#EFF6FF]/45 ring-1 ring-[#2563EB]/20"
                              : "border-[#F1F5F9] bg-[#F8FAFC]/70 hover:border-[#CBD5E1] hover:bg-white"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedId(loc.id);
                                setFocusSelectedSeq((n) => n + 1);
                              }}
                              className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                            >
                              <Image
                                src={CATEGORY_THUMBNAIL[loc.category]}
                                alt={t.categoryNames[loc.category]}
                                width={40}
                                height={40}
                                className="h-10 w-10 shrink-0 rounded-lg border border-[#E2E8F0] object-cover"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-semibold text-[#0F172A]">
                                  {loc.name}
                                </p>
                                <p className="truncate text-[10px] text-[#64748B]">{loc.address}</p>
                              </div>
                            </button>

                            <div className="flex shrink-0 flex-col items-end gap-1">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                  loc.status === "Aktiv"
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-amber-50 text-amber-700"
                                }`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    loc.status === "Aktiv" ? "bg-[#10B981]" : "bg-[#F59E0B]"
                                  }`}
                                />
                                {t.statusNames[loc.status]}
                              </span>
                              <span className="font-mono-tabular text-[10px] font-medium text-[#64748B]">
                                {formatDistanceLabel(loc.distanceMeters)}
                              </span>
                            </div>
                          </div>

                          <div className="mt-1.5 flex items-center justify-end gap-1.5 border-t border-[#E2E8F0]/60 pt-1.5">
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
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>

              {/* Schnellzugriff 4-Tile Strip */}
              <section className="rounded-2xl border border-white/90 bg-white p-4 shadow-sm">
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <h2 className="text-xs font-bold text-[#0F172A]">{t.quickAccessTitle}</h2>
                  <button
                    type="button"
                    onClick={() => openInspectorOn("sql")}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D63DC] hover:underline"
                  >
                    <span>{t.allToolsBtn}</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  <button
                    type="button"
                    onClick={() => setFocusSelectedSeq((n) => n + 1)}
                    className="flex flex-col items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2 text-center transition hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]"
                  >
                    <Compass className="h-4 w-4 text-[#1D63DC]" />
                    <span className="mt-1 text-[9.5px] font-semibold leading-tight text-[#334155]">
                      {t.quickRouteFullTitle}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => requireAdmin("csv")}
                    className="flex flex-col items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2 text-center transition hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]"
                  >
                    <FileSpreadsheet className="h-4 w-4 text-[#1D63DC]" />
                    <span className="mt-1 text-[9.5px] font-semibold leading-tight text-[#334155]">
                      {t.quickCsvFullTitle}
                    </span>
                  </button>
                  <a
                    href={exportUrl}
                    className="flex flex-col items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2 text-center transition hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]"
                  >
                    <Download className="h-4 w-4 text-[#1D63DC]" />
                    <span className="mt-1 text-[9.5px] font-semibold leading-tight text-[#334155]">
                      {t.quickGeoJsonFullTitle}
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={() => openInspectorOn("sql")}
                    className="flex flex-col items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2 text-center transition hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]"
                  >
                    <BarChart3 className="h-4 w-4 text-[#10B981]" />
                    <span className="mt-1 text-[9.5px] font-semibold leading-tight text-[#334155]">
                      {t.quickSystemFullTitle}
                    </span>
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] pt-2 text-[10px] text-[#64748B]">
                  <span className="whitespace-nowrap">© 2026 devdivo.my.id</span>
                  <div className="flex flex-wrap items-center gap-2.5 whitespace-nowrap">
                    <a
                      href="mailto:divo732@gmail.com?subject=StandortSuche.DE%20Support"
                      className="font-medium text-[#2563EB] hover:underline"
                    >
                      Support
                    </a>
                    <Link href="/impressum" className="hover:text-[#0F172A] hover:underline">
                      {t.legalImpressum}
                    </Link>
                    <Link href="/datenschutz" className="hover:text-[#0F172A] hover:underline">
                      {t.legalPrivacy}
                    </Link>
                  </div>
                </div>
              </section>
            </div>
          )}
        </div>
      </main>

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
