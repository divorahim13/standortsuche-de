"use client";

import React, { useState } from "react";
import { MapPin, X } from "lucide-react";
import type { GeoCategory, GeoLocationItem, Lang } from "@/domain/types";
import { DICTIONARY } from "@/i18n/dictionaries";

interface AddLocationModalProps {
  open: boolean;
  lang: Lang;
  initialLat: number;
  initialLng: number;
  onClose: () => void;
  onCreated: (item: GeoLocationItem) => void;
}

export function AddLocationModal({
  open,
  lang,
  initialLat,
  initialLng,
  onClose,
  onCreated,
}: AddLocationModalProps) {
  const t = DICTIONARY[lang];
  const [name, setName] = useState("");
  const [category, setCategory] = useState<GeoCategory>("Depot");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Frankfurt am Main");
  const [notes, setNotes] = useState("");
  const [lat, setLat] = useState(initialLat.toFixed(5));
  const [lng, setLng] = useState(initialLng.toFixed(5));
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  React.useEffect(() => {
    if (open) {
      setLat(initialLat.toFixed(5));
      setLng(initialLng.toFixed(5));
      setErrorMsg(null);
    }
  }, [open, initialLat, initialLng]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/locations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          category,
          city,
          address,
          notes,
          status: "Aktiv",
          lat: Number(lat),
          lng: Number(lng),
        }),
      });
      const json = (await res.json()) as { item?: GeoLocationItem; error?: string };
      if (!res.ok || !json.item) {
        setErrorMsg(json.error ?? t.saveErrorFallback);
        setSubmitting(false);
        return;
      }
      setName("");
      setAddress("");
      setNotes("");
      setSubmitting(false);
      onCreated(json.item);
    } catch {
      setErrorMsg(t.networkSaveError);
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-location-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
              <MapPin className="h-4 w-4" />
            </span>
            <h2 id="add-location-title" className="text-sm font-semibold text-[#0F172A]">
              {t.modalTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancelBtn}
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 p-5">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#334155]" htmlFor="loc-name">
              {t.nameLabel}
            </label>
            <input
              id="loc-name"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.namePlaceholder}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155]" htmlFor="loc-cat">
                {t.categoryLabel}
              </label>
              <select
                id="loc-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as GeoCategory)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] outline-none focus:border-[#2563EB]"
              >
                <option value="Depot">{t.categoryNames.Depot}</option>
                <option value="Ladepunkt">{t.categoryNames.Ladepunkt}</option>
                <option value="Kundencenter">{t.categoryNames.Kundencenter}</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155]" htmlFor="loc-city">
                {t.cityLabel}
              </label>
              <input
                id="loc-city"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#334155]" htmlFor="loc-addr">
              {t.addressLabel}
            </label>
            <input
              id="loc-addr"
              required
              minLength={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={t.addressPlaceholder}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] outline-none focus:border-[#2563EB]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#334155]">
              {t.coordsLabel}
            </label>
            <div className="grid grid-cols-2 gap-3">
              <input
                aria-label="Latitude"
                type="number"
                step="0.00001"
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                className="font-mono-tabular w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 text-xs text-[#0F172A] outline-none focus:border-[#2563EB]"
              />
              <input
                aria-label="Longitude"
                type="number"
                step="0.00001"
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                className="font-mono-tabular w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 text-xs text-[#0F172A] outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#334155]" htmlFor="loc-notes">
              {t.notesLabel}
            </label>
            <input
              id="loc-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.notesPlaceholder}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] outline-none focus:border-[#2563EB]"
            />
          </div>

          {errorMsg && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC]"
            >
              {t.cancelBtn}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-50"
            >
              {submitting ? t.savingBtn : t.saveBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
