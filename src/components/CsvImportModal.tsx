"use client";

import React, { useMemo, useState } from "react";
import { Download, FileSpreadsheet, Upload, X } from "lucide-react";
import { parseLocationsCsvText, SAMPLE_IMPORT_CSV } from "@/domain/geoMath";
import type { Lang } from "@/domain/types";
import { DICTIONARY } from "@/i18n/dictionaries";

interface CsvImportModalProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
  onImported: (count: number) => void;
}

export function CsvImportModal({
  open,
  lang,
  onClose,
  onImported,
}: CsvImportModalProps) {
  const t = DICTIONARY[lang];
  const [csvText, setCsvText] = useState(SAMPLE_IMPORT_CSV);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const parsed = useMemo(() => parseLocationsCsvText(csvText), [csvText]);

  if (!open) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCsvText(reader.result);
      }
    };
    reader.readAsText(file);
  };

  const downloadSample = () => {
    const blob = new Blob([SAMPLE_IMPORT_CSV], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "standorte-frankfurt-vorlage.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async () => {
    if (parsed.rows.length === 0) return;
    setSubmitting(true);
    setServerError(null);
    try {
      const res = await fetch("/api/locations/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: parsed.rows }),
      });
      const json = (await res.json()) as { importedCount?: number; message?: string; error?: string };
      if (!res.ok || !json.importedCount) {
        setServerError(json.message ?? json.error ?? "Import fehlgeschlagen.");
        setSubmitting(false);
        return;
      }
      setSubmitting(false);
      onImported(json.importedCount);
    } catch {
      setServerError("Netzwerkfehler beim Batch-Import.");
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="CSV Batch Import"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-xl rounded-2xl border border-[#E2E8F0] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
              <FileSpreadsheet className="h-4 w-4" />
            </span>
            <h2 className="text-sm font-semibold text-[#0F172A]">
              CSV Batch-Import → Supabase PostGIS
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancelBtn}
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-[#F1F5F9]">
              <Upload className="h-3.5 w-3.5 text-[#2563EB]" />
              <span>.CSV Datei wählen</span>
              <input type="file" accept=".csv,text/csv" onChange={handleFileChange} className="hidden" />
            </label>

            <button
              type="button"
              onClick={downloadSample}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Vorlage laden</span>
            </button>
          </div>

          <div>
            <label htmlFor="csv-editor" className="mb-1 block text-xs font-medium text-[#334155]">
              CSV-Inhalt (`name;category;city;address;status;notes;lat;lng`)
            </label>
            <textarea
              id="csv-editor"
              rows={5}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              className="font-mono-tabular w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-3 text-[11px] text-[#0F172A] outline-none focus:border-[#2563EB]"
            />
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
            <div className="flex items-center justify-between text-xs font-semibold text-[#0F172A]">
              <span>Vorschau & Zod-Prüfung</span>
              <span className="text-[#059669]">{parsed.rows.length} gültige Zeilen</span>
            </div>
            {parsed.errors.length > 0 && (
              <p className="mt-1 text-[11px] text-amber-700">{parsed.errors[0]}</p>
            )}
            {parsed.rows.length > 0 && (
              <ul className="mt-2 space-y-1 text-[11px] text-[#475569]">
                {parsed.rows.slice(0, 4).map((r, i) => (
                  <li key={`${r.name}-${i}`} className="flex justify-between">
                    <span>
                      {r.name} ({r.category})
                    </span>
                    <span className="font-mono-tabular">
                      {r.lat.toFixed(4)}, {r.lng.toFixed(4)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {serverError && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {serverError}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-xs font-medium text-[#475569]"
            >
              {t.cancelBtn}
            </button>
            <button
              type="button"
              disabled={submitting || parsed.rows.length === 0}
              onClick={() => void handleImport()}
              className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-50"
            >
              {submitting ? "Importiere..." : `${parsed.rows.length} Standorte importieren`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
