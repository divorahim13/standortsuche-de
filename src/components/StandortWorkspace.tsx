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

const LANG_LABEL: Record<"de" | "en" | "id", string> = {
  de: "Deutsch",
  en: "English",
  id: "Indonesia",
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

  const sidebarContent = (
    <div className="relative flex h-full flex-col justify-between overflow-y-auto bg-gradient-to-b from-[#071A38] via-[#0B2247] to-[#081933] px-3.5 py-4 text-white">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between gap-2 px-1.5 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] shadow-lg shadow-[#2563EB]/30">
              <MapPin className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold leading-tight tracking-tight text-white">
                StandortSuche.DE
              </p>
              <p className="text-[10px] text-[#93C5FD]">{t.brandTagline}</p>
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

        {/* Nav Section 1 */}
        <nav className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setCategory("Alle");
              setStatusFilter("Alle");
              setViewMode("map");
              setMobileNavOpen(false);
            }}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
              category === "Alle" && statusFilter === "Alle"
                ? "bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white shadow-md shadow-[#1D4ED8]/30"
                : "text-[#CBD5E1] hover:bg-white/8 hover:text-white"
            }`}
          >
            <Home className="h-4 w-4 shrink-0" />
            <span>Dashboard</span>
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
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0 text-[#93C5FD]" />
                  <span>
                    <span className="block text-xs font-medium leading-tight">
                      {t.categoryNames[key]}
                    </span>
                    <span className="block text-[10px] text-[#94A3B8]">({subtitle})</span>
                  </span>
                </span>
                {active && <ChevronRight className="h-3.5 w-3.5 text-[#93C5FD]" />}
              </button>
            );
          })}
        </nav>

        <div className="my-3 border-t border-white/10" />

        {/* Nav Section 2 (Matches Analysen / Berichte / Einstellungen / Hilfe & Support) */}
        <nav className="space-y-1">
          <button
            type="button"
            onClick={() => openInspectorOn("sql")}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#CBD5E1] transition hover:bg-white/8 hover:text-white"
          >
            <BarChart3 className="h-4 w-4 shrink-0 text-[#93C5FD]" />
            <span>{t.navAnalyses}</span>
          </button>
          <button
            type="button"
            onClick={() => openInspectorOn("audit")}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#CBD5E1] transition hover:bg-white/8 hover:text-white"
          >
            <FileText className="h-4 w-4 shrink-0 text-[#93C5FD]" />
            <span>{t.navReports}</span>
          </button>
          <button
            type="button"
            onClick={() => requireAdmin("add")}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#CBD5E1] transition hover:bg-white/8 hover:text-white"
          >
            <Settings className="h-4 w-4 shrink-0 text-[#93C5FD]" />
            <span>{t.navSettings}</span>
          </button>
          <Link
            href="/impressum"
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#CBD5E1] transition hover:bg-white/8 hover:text-white"
          >
            <HelpCircle className="h-4 w-4 shrink-0 text-[#93C5FD]" />
            <span>{t.navHelp}</span>
          </Link>
        </nav>
      </div>

      {/* Bottom Promo Truck Card & Language Selector (Exact Mockup Structure) */}
      <div className="mt-4 space-y-3">
        <div className="overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-b from-[#0E2B57] to-[#081C3B] shadow-lg">
          <div className="relative h-24 w-full overflow-hidden">
            <Image
              src="/images/sidebar-truck.jpg"
              alt={t.categoryNames.Depot}
              fill
              sizes="220px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B2247] via-transparent to-transparent" />
          </div>
          <div className="p-3 pt-1.5">
            <p className="text-[11px] font-medium leading-snug text-[#E2E8F0]">
              {t.sidebarCardHeadline}
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory("Depot");
                setCenterLat(50.0379);
                setCenterLng(8.5622);
                setMobileNavOpen(false);
              }}
              className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#1D63DC] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#2563EB]"
            >
              <span>{t.learnMoreBtn}</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* Bottom Flag / Language Picker + Copyright */}
        <div className="flex items-center justify-between gap-2 px-1 pt-1">
          <div className="relative flex items-center gap-2 text-xs text-[#E2E8F0]">
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#1E3A8A] text-[9px] font-bold uppercase text-white ring-1 ring-white/25">
              {lang}
            </span>
            <select
              aria-label="Sidebar language selector"
              value={lang}
              onChange={(e) => setLang(e.target.value as "de" | "en" | "id")}
              className="cursor-pointer bg-transparent pr-3 text-xs font-medium text-white outline-none [&>option]:bg-[#0B2247]"
            >
              <option value="de">{LANG_LABEL.de}</option>
              <option value="en">{LANG_LABEL.en}</option>
              <option value="id">{LANG_LABEL.id}</option>
            </select>
          </div>
          <a
            href="https://www.devdivo.my.id"
            target="_blank"
            rel="noreferrer"
            className="text-[10px] text-[#93C5FD] hover:text-white hover:underline"
          >
            devdivo.my.id
          </a>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#EAF1F9] text-[#0F172A]">
      {/* Fixed Left Deep-Navy Sidebar (Desktop lg+) */}
      <aside className="hidden w-[224px] shrink-0 lg:block xl:w-[234px]">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 max-w-[82vw] shadow-2xl">{sidebarContent}</div>
          <button
            type="button"
            aria-label={t.cancelBtn}
            onClick={() => setMobileNavOpen(false)}
            className="flex-1 bg-[#0F172A]/50 backdrop-blur-xs"
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Unified Panoramic Blue-Sky Frankfurt Skyline Top Area (Matches Mockup Header) */}
        <header className="relative border-b border-[#CBD5E1]/70 bg-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-90"
            style={{ backgroundImage: "url('/images/frankfurt-skyline-hero.jpg')" }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#EFF5FC]/95 via-[#EFF5FC]/70 to-[#0F172A]/25"
          />

          <div className="relative px-4 pb-5 pt-3 lg:px-6">
            {/* Upper Floating Search Bar + Bell + Avatar + Language Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 lg:hidden">
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(true)}
                  aria-label="Open navigation"
                  className="rounded-xl border border-white/80 bg-white/90 p-2 text-[#0F172A] shadow-xs backdrop-blur"
                >
                  <Menu className="h-4 w-4" />
                </button>
                <span className="text-sm font-bold text-[#0F172A]">StandortSuche.DE</span>
              </div>

              {/* Centered/Right-Offset Pill Address Search matching mockup */}
              <div className="relative mx-auto w-full max-w-md lg:ml-auto lg:mr-6">
                <Search className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-[#64748B]" />
                <input
                  id="address-geocode-input"
                  aria-label={t.addressSearchLabel}
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={t.addressSearchPlaceholder}
                  className="w-full rounded-full border border-white/90 bg-white/92 py-2 pl-10 pr-9 text-xs text-[#0F172A] shadow-sm backdrop-blur outline-none transition focus:border-[#2563EB] focus:bg-white focus:ring-2 focus:ring-[#2563EB]/20"
                />
                {searchingAddr && (
                  <RefreshCw className="absolute right-3.5 top-2.5 h-4 w-4 animate-spin text-[#2563EB]" />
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

              {/* Right Utility Group: Notification Bell, Avatar/Admin Button, Language Switcher */}
              <div className="flex items-center gap-2">
                <LanguageSwitcher lang={lang} onChange={setLang} />

                <button
                  type="button"
                  onClick={() => openInspectorOn("audit")}
                  aria-label={t.auditTab}
                  className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/80 bg-white/90 text-[#0F172A] shadow-xs backdrop-blur transition hover:bg-white"
                >
                  <Bell className="h-4 w-4" />
                  <span className="font-mono-tabular absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#EF4444] px-1 text-[9px] font-bold text-white">
                    {kpiCounts.maint}
                  </span>
                </button>

                {session.authenticated ? (
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white/95 py-1 pl-1 pr-2.5 shadow-xs backdrop-blur">
                    <Image
                      src="/images/admin-avatar.jpg"
                      alt={t.adminActiveLabel}
                      width={28}
                      height={28}
                      className="h-7 w-7 rounded-full object-cover"
                    />
                    <span className="hidden text-[11px] font-semibold text-emerald-700 sm:inline">
                      {t.adminActiveLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleLogout()}
                      aria-label={t.logoutBtn}
                      className="rounded-full p-1 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                    >
                      <LogOut className="h-3 w-3" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAuthModalOpen(true)}
                    aria-label={t.adminLoginBtn}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/85 bg-white/92 py-1 pl-1 pr-2.5 text-xs font-medium text-[#0F172A] shadow-xs backdrop-blur hover:bg-white"
                  >
                    <Image
                      src="/images/admin-avatar.jpg"
                      alt={t.adminLoginBtn}
                      width={28}
                      height={28}
                      className="h-7 w-7 rounded-full object-cover"
                    />
                    <Lock className="h-3 w-3 text-[#2563EB]" />
                    <ChevronDown className="h-3 w-3 text-[#64748B]" />
                  </button>
                )}
              </div>
            </div>

            {/* Hero Greeting Row inside Skyline (Exact Mockup Typography & Region Pill) */}
            <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-[#334155]">
                  <span className="rounded-full bg-white/80 px-2.5 py-0.5 font-semibold text-[#1E3A8A] shadow-2xs backdrop-blur">
                    {t.heroBadge}
                  </span>
                  <span
                    data-testid="db-mode-badge"
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-2.5 py-0.5 text-[11px] font-semibold text-[#0F172A] backdrop-blur"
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

                <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0B1D36] sm:text-3xl">
                  {t.heroGreeting}
                </h1>
                <p className="mt-0.5 text-xs font-medium text-[#334155] sm:text-sm">
                  {t.heroSubline}
                </p>
              </div>

              {/* Dark Glass Region Preset Selector Pill */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setDistrictMenuOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2.5 rounded-2xl border border-white/25 bg-[#0B1F3A]/85 px-4 py-2.5 text-left text-white shadow-lg backdrop-blur-md transition hover:bg-[#0B1F3A]"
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

        {/* Main 3-Column Bento Dashboard matching uploaded screenshot */}
        <main className="flex-1 space-y-4 p-4 lg:p-5">
          {/* Upper Row: Standortsuche Card | Dominant Map Canvas | Netzwerk-Übersicht + Aktuelle Standorte */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[295px_minmax(0,1fr)_330px]">
            {/* Column 1: Standortsuche Card */}
            <section className="flex flex-col justify-between rounded-2xl border border-white/90 bg-white p-4 shadow-sm">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Crosshair className="h-4 w-4 text-[#1D63DC]" />
                    <h2 className="text-sm font-bold text-[#0F172A]">
                      {(t.filterCardTitle.split("&")[0] ?? t.filterCardTitle).trim()}
                    </h2>
                  </div>

                  {/* Karte / Liste Toggle Pill */}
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
                <div className="mt-3.5 grid grid-cols-3 gap-2">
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
                        className={`flex flex-col items-center rounded-xl border px-1.5 py-2.5 text-center transition ${
                          isActive
                            ? activeCls
                            : "border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:border-[#CBD5E1] hover:bg-white"
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="mt-1.5 text-[11px] font-semibold leading-tight">
                          {t.categoryNames[key]}
                        </span>
                        <span className="mt-0.5 text-[9px] opacity-75">({subtitle})</span>
                      </button>
                    );
                  })}
                </div>

                {/* Umkreis wählen Slider with floating blue pill */}
                <div className="mt-4">
                  <div className="mb-2 flex items-center justify-between">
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
                  <div className="relative flex items-center">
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
                  </div>
                  <div className="font-mono-tabular mt-1.5 flex justify-between text-[10px] text-[#64748B]">
                    <span>1 km</span>
                    <span>5 km</span>
                    <span>10 km</span>
                    <span>15 km</span>
                  </div>
                </div>

                {/* Filter & Status Row */}
                <div className="mt-4">
                  <span className="mb-2 block text-xs font-semibold text-[#0F172A]">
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
                    <div className="mt-2.5 flex flex-wrap gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2">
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

              {/* Action Buttons (Matches Cobalt Primary + Outlined Secondary + Admin Write Link) */}
              <div className="mt-5 space-y-2">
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

                <div className="grid grid-cols-2 gap-1.5 pt-1">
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

            {/* Column 2: Center Dominant Interactive Map Stage (or List view if Liste selected) */}
            <section className="min-w-0 overflow-hidden rounded-2xl border border-white/90 bg-white p-1.5 shadow-sm">
              {viewMode === "map" ? (
                <div className="h-[460px] overflow-hidden rounded-xl xl:h-[490px]">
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
                    onOpenLayers={() => openInspectorOn("sql")}
                  />
                </div>
              ) : (
                <div className="clean-scroll h-[460px] overflow-y-auto p-3 xl:h-[490px]">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#0F172A]">
                      {t.resultsHeading} ({visibleLocations.length})
                    </h3>
                    <span className="font-mono-tabular rounded bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-semibold text-[#1D4ED8]">
                      r = {formatDistanceLabel(radiusMeters)}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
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

            {/* Column 3: Dark Navy Netzwerk-Übersicht + White Aktuelle Standorte */}
            <section className="flex flex-col gap-4">
              {/* Dark Navy Netzwerk-Übersicht Card (Exact reference icons + glowing wave + live Supabase counts) */}
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#061835] via-[#0B2854] to-[#071D3E] p-4 pb-5 text-white shadow-sm">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 360 54"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute bottom-0 left-0 h-11 w-full opacity-80"
                >
                  <path
                    d="M0,40 C48,18 92,48 148,30 C206,12 260,44 318,22 C336,15 350,20 360,26 L360,54 L0,54 Z"
                    fill="rgba(37, 99, 235, 0.22)"
                  />
                  <path
                    d="M0,40 C48,18 92,48 148,30 C206,12 260,44 318,22 C336,15 350,20 360,26"
                    fill="none"
                    stroke="#38BDF8"
                    strokeWidth="1.2"
                    strokeOpacity="0.6"
                  />
                  <path
                    d="M0,46 C56,34 110,18 176,36 C238,52 292,24 360,34"
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="1"
                    strokeOpacity="0.5"
                  />
                </svg>

                <div className="relative flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-[#38BDF8]" />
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

                <div className="relative mt-4 grid grid-cols-3 divide-x divide-white/10 text-center">
                  <div className="px-1">
                    <svg
                      viewBox="0 0 24 24"
                      className="mx-auto h-6 w-6 text-[#3B82F6]"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M3 5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v2h2.7a2 2 0 0 1 1.66.89l1.4 2.1A2 2 0 0 1 22 11.1V17a2 2 0 0 1-2 2h-.2a2.8 2.8 0 0 1-5.6 0H9.8a2.8 2.8 0 0 1-5.6 0H4a2 2 0 0 1-2-2V5Zm13 4v3h4v-.8l-1.2-1.8a.5.5 0 0 0-.42-.22H16Zm-9 9.5a1.3 1.3 0 1 0 0-2.6 1.3 1.3 0 0 0 0 2.6Zm10 0a1.3 1.3 0 1 0 0-2.6 1.3 1.3 0 0 0 0 2.6Z" />
                    </svg>
                    <p className="font-mono-tabular mt-1.5 text-2xl font-bold leading-none">
                      {kpiCounts.depots}
                    </p>
                    <p className="mt-1 text-[10px] text-[#CBD5E1]">{t.kpiDepots}</p>
                    <p className="mt-1 text-[10px] font-semibold text-[#34D399]">
                      {kpiCounts.depotPct}% ↗
                    </p>
                  </div>
                  <div className="px-1">
                    <svg
                      viewBox="0 0 24 24"
                      className="mx-auto h-6 w-6 text-[#22C55E]"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M13.2 2 4 14h6.8L9.6 22 20 9.6h-6.8L13.2 2Z" />
                    </svg>
                    <p className="font-mono-tabular mt-1.5 text-2xl font-bold leading-none">
                      {kpiCounts.chargers}
                    </p>
                    <p className="mt-1 text-[10px] text-[#CBD5E1]">{t.kpiChargers}</p>
                    <p className="mt-1 text-[10px] font-semibold text-[#F59E0B]">
                      {kpiCounts.chargerPct}% ↗
                    </p>
                  </div>
                  <div className="px-1">
                    <svg
                      viewBox="0 0 24 24"
                      className="mx-auto h-6 w-6 text-[#3B82F6]"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16H4Zm11 0V9h3a2 2 0 0 1 2 2v10h-5ZM7 7v2h2V7H7Zm0 4v2h2v-2H7Zm0 4v2h2v-2H7Zm4-8v2h2V7h-2Zm0 4v2h2v-2h-2Zm0 4v2h2v-2h-2Z" />
                    </svg>
                    <p className="font-mono-tabular mt-1.5 text-2xl font-bold leading-none">
                      {kpiCounts.centers}
                    </p>
                    <p className="mt-1 text-[10px] text-[#CBD5E1]">{t.kpiCenters}</p>
                    <p className="mt-1 text-[10px] font-semibold text-[#34D399]">
                      {kpiCounts.centerPct}% ↗
                    </p>
                  </div>
                </div>
              </div>

              {/* White Aktuelle Standorte Card with Architectural Thumbnails */}
              <div className="flex flex-1 flex-col rounded-2xl border border-white/90 bg-white p-4 shadow-sm">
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
                    className="clean-scroll max-h-[268px] space-y-2.5 overflow-y-auto pr-1"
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
                          <div className="flex items-center justify-between gap-2.5">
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
                                width={42}
                                height={42}
                                className="h-10.5 w-10.5 shrink-0 rounded-lg border border-[#E2E8F0] object-cover"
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
              </div>
            </section>
          </div>

          {/* Lower Bento Row (Matches Ihre Standortübersicht | Dark EV Infrastructure Banner | Schnellzugriff) */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[295px_minmax(0,1fr)_330px]">
            {/* Bottom Col 1: Ihre Standortübersicht with Sparklines */}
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

            {/* Bottom Col 2: E-MOBILITY INFRASTRUKTUR Bright Daylight EV Banner Card */}
            <section className="relative flex min-h-[156px] items-center overflow-hidden rounded-2xl bg-[#071A38] text-white shadow-sm">
              <Image
                src="/images/ev-charging-banner.jpg"
                alt={t.evBannerTitle}
                fill
                sizes="(max-width: 1280px) 100vw, 600px"
                className="object-cover object-[85%_72%]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#061835] via-[#0A254E]/92 via-45% to-transparent"
              />
              <div className="relative z-10 max-w-[60%] p-5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#93C5FD]">
                  {t.evBannerEyebrow}
                </span>
                <h2 className="mt-1 text-base font-extrabold leading-snug text-white sm:text-lg">
                  {t.evBannerTitle}
                </h2>
                <p className="mt-1.5 text-[11px] leading-relaxed text-[#E2E8F0]">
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

            {/* Bottom Col 3: Schnellzugriff 4-Tile Strip */}
            <section className="rounded-2xl border border-white/90 bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-center justify-between gap-2">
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

              <div className="grid grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => setFocusSelectedSeq((n) => n + 1)}
                  className="flex flex-col items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2 text-center transition hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]"
                >
                  <Compass className="h-4 w-4 text-[#1D63DC]" />
                  <span className="mt-1.5 text-[10px] font-semibold leading-tight text-[#334155]">
                    {t.quickRouteFullTitle}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => requireAdmin("csv")}
                  className="flex flex-col items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2 text-center transition hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]"
                >
                  <FileSpreadsheet className="h-4 w-4 text-[#1D63DC]" />
                  <span className="mt-1.5 text-[10px] font-semibold leading-tight text-[#334155]">
                    {t.quickCsvFullTitle}
                  </span>
                </button>
                <a
                  href={exportUrl}
                  className="flex flex-col items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2 text-center transition hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]"
                >
                  <Download className="h-4 w-4 text-[#1D63DC]" />
                  <span className="mt-1.5 text-[10px] font-semibold leading-tight text-[#334155]">
                    {t.quickGeoJsonFullTitle}
                  </span>
                </a>
                <button
                  type="button"
                  onClick={() => openInspectorOn("sql")}
                  className="flex flex-col items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2 text-center transition hover:border-[#2563EB]/40 hover:bg-[#EFF6FF]"
                >
                  <BarChart3 className="h-4 w-4 text-[#10B981]" />
                  <span className="mt-1.5 text-[10px] font-semibold leading-tight text-[#334155]">
                    {t.quickSystemFullTitle}
                  </span>
                </button>
              </div>
            </section>
          </div>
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
