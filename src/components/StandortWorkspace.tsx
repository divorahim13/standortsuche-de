"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Code2,
  Download,
  FileSpreadsheet,
  Lock,
  LogOut,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { DISTRICT_PRESETS, formatDistanceLabel } from "@/domain/geoMath";
import type {
  AdminSessionInfo,
  GeoCategoryFilter,
  GeocodeSuggestion,
  GeoLocationItem,
  Lang,
  SpatialSearchResponse,
} from "@/domain/types";
import { DICTIONARY } from "@/i18n/dictionaries";
import { AddLocationModal } from "./AddLocationModal";
import { AdminAuthModal } from "./AdminAuthModal";
import { ApiInspectorDrawer } from "./ApiInspectorDrawer";
import { CsvImportModal } from "./CsvImportModal";
import { FrankfurtMap } from "./FrankfurtMap";

interface StandortWorkspaceProps {
  initialData: SpatialSearchResponse;
  initialSession: AdminSessionInfo;
}

const CATEGORIES: readonly GeoCategoryFilter[] = [
  "Alle",
  "Depot",
  "Ladepunkt",
  "Kundencenter",
];

export function StandortWorkspace({
  initialData,
  initialSession,
}: StandortWorkspaceProps) {
  const [lang, setLang] = useState<Lang>("de");
  const t = DICTIONARY[lang];

  const [session, setSession] = useState<AdminSessionInfo>(initialSession);
  const [centerLat, setCenterLat] = useState(initialData.query.lat);
  const [centerLng, setCenterLng] = useState(initialData.query.lng);
  const [radiusMeters, setRadiusMeters] = useState(initialData.query.radiusMeters);
  const [category, setCategory] = useState<GeoCategoryFilter>(
    initialData.query.category,
  );

  const [locations, setLocations] = useState<GeoLocationItem[]>(
    initialData.locations,
  );
  const [mode, setMode] = useState(initialData.mode);
  const [latencyMs, setLatencyMs] = useState(initialData.latencyMs);
  const [executedSql, setExecutedSql] = useState(initialData.executedSql);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialData.locations[0]?.id ?? null,
  );
  const [loading, setLoading] = useState(false);

  const [searchInput, setSearchInput] = useState("");
  const [suggestions, setSuggestions] = useState<GeocodeSuggestion[]>([]);
  const [searchingAddr, setSearchingAddr] = useState(false);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<"add" | "csv" | null>(null);
  const [inspectorOpen, setInspectorOpen] = useState(false);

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
        setSelectedId((prev) =>
          json.locations.some((item) => item.id === prev)
            ? prev
            : (json.locations[0]?.id ?? null),
        );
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

  const exportUrl = `/api/locations/export?lat=${centerLat}&lng=${centerLng}&radiusMeters=${radiusMeters}&category=${encodeURIComponent(category)}`;

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      {/* Compact Swiss Production Header */}
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-white px-4 py-2.5 lg:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F172A]">
            <svg width="20" height="20" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <circle cx="16" cy="16" r="10" stroke="#60A5FA" strokeWidth="2.2" strokeDasharray="3 2" />
              <circle cx="16" cy="16" r="4.5" fill="#10B981" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold tracking-tight text-[#0F172A]">
                StandortSuche DE
              </h1>
              <a
                href="https://www.devdivo.my.id"
                target="_blank"
                rel="noreferrer"
                className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-[10px] font-medium text-[#475569] hover:border-[#CBD5E1] hover:text-[#0F172A]"
              >
                by devdivo.my.id
              </a>
            </div>
            <p className="text-[11px] text-[#64748B]">{t.appSubtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            data-testid="db-mode-badge"
            className="hidden items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-medium text-[#334155] sm:inline-flex"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                mode === "supabase-postgis" ? "bg-[#059669]" : "bg-[#2563EB]"
              }`}
            />
            <span>{mode === "supabase-postgis" ? t.modePostgis : t.modeFallback}</span>
            <span className="font-mono-tabular text-[11px] text-[#64748B]">
              {latencyMs}ms
            </span>
          </div>

          {session.authenticated ? (
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800">
              <ShieldCheck className="h-3.5 w-3.5 text-[#059669]" />
              <span>{t.adminActiveLabel}</span>
              <button
                type="button"
                onClick={() => void handleLogout()}
                aria-label={t.logoutBtn}
                className="ml-1 rounded p-0.5 text-emerald-700 hover:bg-emerald-100"
              >
                <LogOut className="h-3 w-3" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
            >
              <Lock className="h-3.5 w-3.5 text-[#2563EB]" />
              <span>{t.adminLoginBtn}</span>
            </button>
          )}

          <a
            href={exportUrl}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC]"
          >
            <Download className="h-3.5 w-3.5 text-[#64748B]" />
            <span>{t.exportGeoJson}</span>
          </a>

          <button
            type="button"
            onClick={() => setInspectorOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
          >
            <Code2 className="h-3.5 w-3.5 text-[#2563EB]" />
            <span>{t.apiDrawerBtn}</span>
          </button>

          <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setLang("de")}
              className={`rounded-md px-2 py-1 font-medium transition ${
                lang === "de" ? "bg-white text-[#0F172A] shadow-xs" : "text-[#64748B]"
              }`}
            >
              DE
            </button>
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`rounded-md px-2 py-1 font-medium transition ${
                lang === "en" ? "bg-white text-[#0F172A] shadow-xs" : "text-[#64748B]"
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </header>

      {/* Main Split-Screen Master-Detail Workspace */}
      <main className="grid flex-1 grid-cols-1 lg:grid-cols-[415px_1fr]">
        {/* Left Control & Results Sidebar */}
        <aside className="clean-scroll flex flex-col border-b border-[#E2E8F0] bg-white lg:h-[calc(100vh-57px)] lg:overflow-y-auto lg:border-b-0 lg:border-r">
          <div className="space-y-4 border-b border-[#E2E8F0] p-4">
            {/* Real Address Search / Live Geocoding */}
            <div className="relative">
              <label
                htmlFor="address-geocode-input"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-[#64748B]"
              >
                {t.addressSearchLabel}
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#94A3B8]" />
                <input
                  id="address-geocode-input"
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={t.addressSearchPlaceholder}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] py-2 pl-8.5 pr-3 text-xs text-[#0F172A] outline-none transition focus:border-[#2563EB] focus:bg-white"
                />
                {searchingAddr && (
                  <RefreshCw className="absolute right-3 top-2.5 h-3.5 w-3.5 animate-spin text-[#2563EB]" />
                )}
              </div>

              {suggestions.length > 0 && (
                <ul
                  data-testid="geocode-suggestions"
                  className="absolute left-0 right-0 top-full z-20 mt-1 max-h-52 overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white p-1 shadow-lg"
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
                          {s.source === "photon-osm" ? "OSM" : "Index"}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Quick Frankfurt Center Presets */}
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                {t.districtLabel}
              </label>
              <div className="flex flex-wrap gap-1.5">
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
                      }}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                        isActive
                          ? "border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]"
                          : "border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:border-[#CBD5E1]"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* PostGIS Radius Slider */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="radius-slider"
                  className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]"
                >
                  {t.radiusLabel}
                </label>
                <span
                  data-testid="radius-readout"
                  className="font-mono-tabular rounded bg-[#EFF6FF] px-2 py-0.5 text-xs font-semibold text-[#2563EB]"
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

            {/* Category Filter Pills */}
            <div>
              <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                {t.categoryLabel}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      category === cat
                        ? "border-[#0F172A] bg-[#0F172A] text-white"
                        : "border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Protected Admin Actions */}
            <div className="grid grid-cols-[1fr_auto] gap-2 pt-1">
              <button
                type="button"
                onClick={() => requireAdmin("add")}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#1D4ED8]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{t.addBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => requireAdmin("csv")}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3 py-2.5 text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-[#2563EB]" />
                <span>{t.csvImportBtn}</span>
              </button>
            </div>
            <p className="text-[11px] leading-snug text-[#64748B]">{t.pickMapHint}</p>
          </div>

          {/* Spatial Query Results List */}
          <div className="flex-1 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
                {t.resultsHeading} ({locations.length})
              </h2>
              {loading && (
                <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#2563EB]" />
              )}
            </div>

            {locations.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-5 text-center">
                <p className="text-xs text-[#475569]">{t.noResults}</p>
                <button
                  type="button"
                  onClick={() => setRadiusMeters(12000)}
                  className="mt-2.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#2563EB] hover:bg-[#EFF6FF]"
                >
                  {t.emptyRadiusAction}
                </button>
              </div>
            ) : (
              <ul data-testid="locations-list" className="space-y-2.5">
                {locations.map((loc) => {
                  const selected = loc.id === selectedId;
                  return (
                    <li
                      key={loc.id}
                      className={`rounded-xl border p-3 transition ${
                        selected
                          ? "border-[#2563EB] bg-[#EFF6FF]/40 ring-1 ring-[#2563EB]/20"
                          : "border-[#E2E8F0] bg-white hover:border-[#CBD5E1]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedId(loc.id)}
                        className="w-full text-left"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <MapPin
                              className={`h-3.5 w-3.5 shrink-0 ${
                                loc.status === "Aktiv" ? "text-[#059669]" : "text-[#D97706]"
                              }`}
                            />
                            <span className="text-xs font-semibold text-[#0F172A]">
                              {loc.name}
                            </span>
                          </div>
                          <span className="font-mono-tabular shrink-0 rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[11px] font-semibold text-[#0F172A]">
                            {formatDistanceLabel(loc.distanceMeters)}
                          </span>
                        </div>
                        <p className="mt-1 pl-5 text-[11px] text-[#64748B]">
                          {loc.address}
                        </p>
                      </button>

                      <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#F1F5F9] pl-5 pt-2">
                        <div className="flex items-center gap-1.5">
                          <span className="rounded bg-[#F8FAFC] px-1.5 py-0.5 text-[10px] font-medium text-[#475569] ring-1 ring-[#E2E8F0]">
                            {loc.category}
                          </span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                              loc.status === "Aktiv"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {loc.status}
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

          {/* German Compliance Legal Footer */}
          <footer className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-[11px] text-[#64748B]">
            <span>© 2026 devdivo.my.id · Frankfurt eu-central-1</span>
            <div className="flex items-center gap-3">
              <Link href="/impressum" className="hover:text-[#0F172A] hover:underline">
                {t.legalImpressum}
              </Link>
              <Link href="/datenschutz" className="hover:text-[#0F172A] hover:underline">
                {t.legalPrivacy}
              </Link>
            </div>
          </footer>
        </aside>

        {/* Right Interactive Frankfurt Map Canvas */}
        <section className="relative h-[480px] lg:h-[calc(100vh-57px)]">
          <FrankfurtMap
            centerLat={centerLat}
            centerLng={centerLng}
            radiusMeters={radiusMeters}
            locations={locations}
            selectedId={selectedId}
            clickGuide={t.clickMapGuide}
            onMapClickCenter={(lat, lng) => {
              setCenterLat(lat);
              setCenterLng(lng);
            }}
            onSelectLocation={(loc) => setSelectedId(loc.id)}
          />
        </section>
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
        }}
      />

      <ApiInspectorDrawer
        open={inspectorOpen}
        lang={lang}
        mode={mode}
        latencyMs={latencyMs}
        executedSql={executedSql}
        onClose={() => setInspectorOpen(false)}
      />
    </div>
  );
}
