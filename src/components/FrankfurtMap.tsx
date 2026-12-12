"use client";

import React, { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import { Car, Crosshair, Minus, Plus, RotateCcw } from "lucide-react";
import {
  buildRadiusPolygonGeoJson,
  formatDistanceLabel,
  FRANKFURT_CENTER,
} from "@/domain/geoMath";
import type { GeoLocationItem, Lang, RouteEstimate } from "@/domain/types";
import { DICTIONARY } from "@/i18n/dictionaries";

interface FrankfurtMapProps {
  lang: Lang;
  centerLat: number;
  centerLng: number;
  radiusMeters: number;
  locations: GeoLocationItem[];
  selectedId: string | null;
  onMapClickCenter: (lat: number, lng: number) => void;
  onSelectLocation: (loc: GeoLocationItem) => void;
}

const POSITRON_VECTOR_STYLE = "https://tiles.openfreemap.org/styles/positron";

export function FrankfurtMap({
  lang,
  centerLat,
  centerLng,
  radiusMeters,
  locations,
  selectedId,
  onMapClickCenter,
  onSelectLocation,
}: FrankfurtMapProps) {
  const t = DICTIONARY[lang];
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const centerMarkerRef = useRef<maplibregl.Marker | null>(null);
  const pointMarkersRef = useRef<maplibregl.Marker[]>([]);
  const prevCenterRef = useRef({ lat: centerLat, lng: centerLng });
  const [mapReady, setMapReady] = useState(false);
  const [webglFallback, setWebglFallback] = useState(false);

  const onMapClickRef = useRef(onMapClickCenter);
  onMapClickRef.current = onMapClickCenter;

  const onSelectRef = useRef(onSelectLocation);
  onSelectRef.current = onSelectLocation;

  // Initialize MapLibre once
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container: el,
        style: POSITRON_VECTOR_STYLE,
        center: [centerLng, centerLat],
        zoom: 11.4,
        attributionControl: false,
      });
    } catch {
      setWebglFallback(true);
      return;
    }

    mapRef.current = map;

    map.on("error", (ev) => {
      const msg = String(ev?.error?.message ?? "");
      if (msg.toLowerCase().includes("webgl")) {
        setWebglFallback(true);
      }
    });

    map.on("load", () => {
      const circleData = buildRadiusPolygonGeoJson(centerLat, centerLng, radiusMeters);
      map.addSource("radius-buffer", {
        type: "geojson",
        data: circleData,
      });
      map.addLayer({
        id: "radius-buffer-fill",
        type: "fill",
        source: "radius-buffer",
        paint: {
          "fill-color": "#2563EB",
          "fill-opacity": 0.08,
        },
      });
      map.addLayer({
        id: "radius-buffer-outline",
        type: "line",
        source: "radius-buffer",
        paint: {
          "line-color": "#2563EB",
          "line-width": 2,
          "line-dasharray": [3, 2],
        },
      });
      setMapReady(true);
    });

    map.on("click", (e) => {
      const target = e.originalEvent.target as HTMLElement | null;
      if (target?.closest("[data-location-pin='true']")) {
        return;
      }
      onMapClickRef.current(
        Number(e.lngLat.lat.toFixed(5)),
        Number(e.lngLat.lng.toFixed(5)),
      );
    });

    return () => {
      pointMarkersRef.current.forEach((m) => m.remove());
      pointMarkersRef.current = [];
      centerMarkerRef.current?.remove();
      centerMarkerRef.current = null;
      map.remove();
      mapRef.current = null;
      setMapReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync radius circle + search center marker + smooth flyTo
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (mapReady) {
      const src = map.getSource("radius-buffer") as maplibregl.GeoJSONSource | undefined;
      if (src) {
        src.setData(buildRadiusPolygonGeoJson(centerLat, centerLng, radiusMeters));
      }

      if (!centerMarkerRef.current) {
        const dot = document.createElement("div");
        dot.setAttribute("data-testid", "map-center-pin");
        dot.className =
          "h-5 w-5 rounded-full border-2 border-white bg-[#2563EB] shadow-md ring-4 ring-[#2563EB]/25";
        centerMarkerRef.current = new maplibregl.Marker({ element: dot, anchor: "center" })
          .setLngLat([centerLng, centerLat])
          .addTo(map);
      } else {
        centerMarkerRef.current.setLngLat([centerLng, centerLat]);
      }
    }

    const centerChanged =
      Math.abs(prevCenterRef.current.lat - centerLat) > 1e-6 ||
      Math.abs(prevCenterRef.current.lng - centerLng) > 1e-6;
    if (centerChanged) {
      prevCenterRef.current = { lat: centerLat, lng: centerLng };
      map.easeTo({
        center: [centerLng, centerLat],
        duration: 450,
      });
    }
  }, [centerLat, centerLng, radiusMeters, mapReady]);

  // Sync filtered location markers
  // Never put CSS transition/transform classes on the outer Marker root element,
  // because MapLibre positions markers via inline `style.transform` on zoom & pan.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    pointMarkersRef.current.forEach((m) => m.remove());
    pointMarkersRef.current = [];

    for (const loc of locations) {
      const isSelected = loc.id === selectedId;
      const isMaint = loc.status === "Wartung";

      const pin = document.createElement("button");
      pin.type = "button";
      pin.setAttribute("data-location-pin", "true");
      pin.setAttribute("aria-label", loc.name);
      pin.className =
        "group flex h-8 w-8 cursor-pointer items-center justify-center border-0 bg-transparent p-0 focus:outline-none";

      const visual = document.createElement("span");
      visual.className = [
        "flex items-center justify-center rounded-full border-2 border-white shadow-sm transition-transform",
        isSelected
          ? "h-7 w-7 scale-110 ring-4 ring-[#2563EB]/30"
          : "h-5 w-5 group-hover:scale-110",
        isMaint ? "bg-[#D97706]" : "bg-[#059669]",
      ].join(" ");

      const inner = document.createElement("span");
      inner.className = "h-1.5 w-1.5 rounded-full bg-white";
      visual.appendChild(inner);
      pin.appendChild(visual);

      pin.addEventListener("click", (ev) => {
        ev.stopPropagation();
        onSelectRef.current(loc);
        map.flyTo({ center: [loc.lng, loc.lat], zoom: Math.max(map.getZoom(), 12.6), duration: 450 });
      });

      const marker = new maplibregl.Marker({ element: pin, anchor: "center" })
        .setLngLat([loc.lng, loc.lat])
        .addTo(map);
      pointMarkersRef.current.push(marker);
    }
  }, [locations, selectedId, mapReady]);

  const selectedLoc = locations.find((l) => l.id === selectedId) ?? null;
  const [routeEst, setRouteEst] = useState<RouteEstimate | null>(null);

  useEffect(() => {
    if (!selectedLoc) {
      setRouteEst(null);
      return;
    }
    const controller = new AbortController();
    const params = new URLSearchParams({
      fromLat: String(centerLat),
      fromLng: String(centerLng),
      toLat: String(selectedLoc.lat),
      toLng: String(selectedLoc.lng),
    });
    fetch(`/api/route-estimate?${params.toString()}`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: RouteEstimate | null) => {
        if (d) setRouteEst(d);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [selectedLoc, centerLat, centerLng]);

  return (
    <div className="relative h-full min-h-[420px] w-full overflow-hidden bg-[#EEF2F6]">
      {!webglFallback ? (
        <div
          ref={containerRef}
          data-testid="frankfurt-map-canvas"
          className="h-full w-full cursor-crosshair"
        />
      ) : (
        <div
          data-testid="frankfurt-map-fallback"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const nx = (e.clientX - rect.left) / rect.width - 0.5;
            const ny = (e.clientY - rect.top) / rect.height - 0.5;
            onMapClickCenter(
              Number((FRANKFURT_CENTER.lat - ny * 0.09).toFixed(5)),
              Number((FRANKFURT_CENTER.lng + nx * 0.16).toFixed(5)),
            );
          }}
          className="relative flex h-full w-full cursor-crosshair items-center justify-center bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px]"
        >
          <div className="rounded-xl border border-[#CBD5E1] bg-white/95 px-4 py-3 text-center shadow-sm">
            <p className="text-xs font-semibold text-[#0F172A]">
              {t.mapFallbackTitle}
            </p>
            <p className="font-mono-tabular mt-1 text-[11px] text-[#64748B]">
              {centerLat.toFixed(4)}° N · {centerLng.toFixed(4)}° E · r ={" "}
              {formatDistanceLabel(radiusMeters)}
            </p>
          </div>
        </div>
      )}

      {/* Floating Spatial Coordinate & Guide Pill */}
      <div className="pointer-events-none absolute left-4 right-4 top-4 z-10 flex flex-wrap items-center justify-between gap-2">
        <div className="pointer-events-auto inline-flex items-center gap-2.5 rounded-lg border border-[#E2E8F0] bg-white/95 px-3 py-2 shadow-sm backdrop-blur">
          <Crosshair className="h-3.5 w-3.5 text-[#2563EB]" />
          <span className="font-mono-tabular text-xs font-medium text-[#0F172A]">
            {centerLat.toFixed(4)}° N, {centerLng.toFixed(4)}° E
          </span>
          <span className="h-3 w-px bg-[#E2E8F0]" />
          <span className="font-mono-tabular text-xs font-semibold text-[#2563EB]">
            r = {formatDistanceLabel(radiusMeters)}
          </span>
        </div>

        <div className="hidden rounded-lg border border-[#E2E8F0] bg-white/95 px-3 py-2 text-xs text-[#475569] shadow-sm backdrop-blur xl:block">
          {t.clickMapGuide}
        </div>
      </div>

      {/* Selected Location Floating Card */}
      {selectedLoc && (
        <div
          data-testid="selected-location-card"
          className="absolute bottom-4 left-4 z-10 max-w-xs rounded-xl border border-[#E2E8F0] bg-white/95 p-3.5 shadow-md backdrop-blur"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center rounded bg-[#EFF6FF] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#2563EB]">
                {t.categoryNames[selectedLoc.category]}
              </span>
              <h3 className="mt-1 text-sm font-semibold text-[#0F172A]">
                {selectedLoc.name}
              </h3>
            </div>
            <span className="font-mono-tabular shrink-0 rounded-md bg-[#F1F5F9] px-2 py-0.5 text-xs font-semibold text-[#0F172A]">
              {formatDistanceLabel(selectedLoc.distanceMeters)}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#64748B]">{selectedLoc.address}</p>
          {routeEst && (
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-[#F8FAFC] px-2 py-1 text-[11px] font-medium text-[#334155] ring-1 ring-[#E2E8F0]">
              <Car className="h-3 w-3 text-[#2563EB]" />
              <span className="font-mono-tabular">
                ~{routeEst.durationMinutes} {t.routeMinSuffix} · {formatDistanceLabel(routeEst.distanceMeters)}
              </span>
              <span className="text-[10px] text-[#64748B]">
                ({routeEst.source === "osrm-driving" ? t.routeSourceOsrm : t.routeSourceEstimated})
              </span>
            </div>
          )}
          {selectedLoc.notes && (
            <p className="mt-1.5 border-t border-[#F1F5F9] pt-1.5 text-[11px] text-[#475569]">
              {selectedLoc.notes}
            </p>
          )}
        </div>
      )}

      {/* Map Controls + Crisp Legend */}
      <div className="absolute bottom-4 right-4 z-10 flex flex-col items-end gap-2">
        <div className="flex flex-col overflow-hidden rounded-lg border border-[#E2E8F0] bg-white shadow-sm">
          <button
            type="button"
            aria-label={t.zoomInLabel}
            onClick={() => mapRef.current?.zoomIn({ duration: 250 })}
            className="flex h-8 w-8 items-center justify-center border-b border-[#E2E8F0] text-[#334155] hover:bg-[#F8FAFC]"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label={t.zoomOutLabel}
            onClick={() => mapRef.current?.zoomOut({ duration: 250 })}
            className="flex h-8 w-8 items-center justify-center border-b border-[#E2E8F0] text-[#334155] hover:bg-[#F8FAFC]"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label={t.resetViewLabel}
            onClick={() => {
              onMapClickCenter(FRANKFURT_CENTER.lat, FRANKFURT_CENTER.lng);
              mapRef.current?.flyTo({
                center: [FRANKFURT_CENTER.lng, FRANKFURT_CENTER.lat],
                zoom: 11.4,
                duration: 450,
              });
            }}
            className="flex h-8 w-8 items-center justify-center text-[#334155] hover:bg-[#F8FAFC]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-3 rounded-lg border border-[#E2E8F0] bg-white/95 px-3 py-1.5 text-[11px] text-[#475569] shadow-sm backdrop-blur">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
            {t.legendCenter}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#059669]" />
            {t.legendActive}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#D97706]" />
            {t.legendMaint}
          </span>
        </div>
      </div>
    </div>
  );
}
