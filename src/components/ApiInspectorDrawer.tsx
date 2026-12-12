"use client";

import React, { useEffect, useState } from "react";
import { Database, ExternalLink, FileCode2, History, ShieldCheck, X } from "lucide-react";
import type { GeoAuditLogEntry, Lang } from "@/domain/types";
import { DICTIONARY } from "@/i18n/dictionaries";

interface ApiInspectorDrawerProps {
  open: boolean;
  initialTab?: "sql" | "audit";
  lang: Lang;
  mode: "supabase-postgis" | "local-geo-fallback";
  latencyMs: number;
  executedSql: string;
  onClose: () => void;
}

export function ApiInspectorDrawer({
  open,
  initialTab = "sql",
  lang,
  mode,
  latencyMs,
  executedSql,
  onClose,
}: ApiInspectorDrawerProps) {
  const t = DICTIONARY[lang];
  const [tab, setTab] = useState<"sql" | "audit">(initialTab);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
    }
  }, [open, initialTab]);
  const [openApiJson, setOpenApiJson] = useState<string>("");
  const [auditLogs, setAuditLogs] = useState<GeoAuditLogEntry[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);

  useEffect(() => {
    if (!open || openApiJson) return;
    fetch("/api/openapi")
      .then((r) => r.json())
      .then((d) => setOpenApiJson(JSON.stringify(d, null, 2)))
      .catch(() => setOpenApiJson('{"error": "Unable to load /api/openapi"}'));
  }, [open, openApiJson]);

  useEffect(() => {
    if (!open || tab !== "audit") return;
    setAuditLoading(true);
    fetch("/api/audit")
      .then((r) => r.json())
      .then((d: { logs?: GeoAuditLogEntry[] }) => {
        setAuditLogs(d.logs ?? []);
      })
      .finally(() => setAuditLoading(false));
  }, [open, tab]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.drawerTitle}
      className="fixed inset-0 z-50 flex justify-end bg-[#0F172A]/40 backdrop-blur-xs"
    >
      <div className="clean-scroll flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-[#E2E8F0] bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Database className="h-4 w-4 text-[#2563EB]" />
            <h2 className="text-sm font-semibold text-[#0F172A]">{t.drawerTitle}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeInspectorLabel}
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-6 py-2.5">
          <button
            type="button"
            onClick={() => setTab("sql")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              tab === "sql"
                ? "bg-white text-[#0F172A] shadow-xs ring-1 ring-[#E2E8F0]"
                : "text-[#64748B] hover:text-[#0F172A]"
            }`}
          >
            <FileCode2 className="h-3.5 w-3.5 text-[#2563EB]" />
            <span>{t.sqlTab}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("audit")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              tab === "audit"
                ? "bg-white text-[#0F172A] shadow-xs ring-1 ring-[#E2E8F0]"
                : "text-[#64748B] hover:text-[#0F172A]"
            }`}
          >
            <History className="h-3.5 w-3.5 text-[#059669]" />
            <span>{t.auditTab}</span>
          </button>
        </div>

        {tab === "sql" ? (
          <div className="space-y-5 p-6">
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      mode === "supabase-postgis" ? "bg-[#059669]" : "bg-[#2563EB]"
                    }`}
                  />
                  <span className="text-xs font-semibold text-[#0F172A]">
                    {mode === "supabase-postgis" ? t.modePostgis : t.modeFallback}
                  </span>
                </div>
                <span className="font-mono-tabular rounded bg-white px-2 py-0.5 text-[11px] font-medium text-[#475569] ring-1 ring-[#E2E8F0]">
                  {latencyMs} ms
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                <strong className="font-semibold text-[#0F172A]">{t.envNoticeTitle}:</strong>{" "}
                {t.envNoticeBody}
              </p>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#475569]">
                  <FileCode2 className="h-3.5 w-3.5 text-[#2563EB]" />
                  {t.sqlHeading}
                </h3>
                <span className="font-mono-tabular text-[11px] text-[#64748B]">
                  PostGIS · EPSG:4326
                </span>
              </div>
              <pre className="clean-scroll overflow-x-auto rounded-xl border border-[#1E293B] bg-[#0F172A] p-4 text-[11px] leading-relaxed text-[#E2E8F0]">
                <code>{executedSql}</code>
              </pre>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
                  {t.openapiHeading}
                </h3>
                <a
                  href="/api/openapi"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline"
                >
                  /api/openapi
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <pre className="clean-scroll max-h-60 overflow-auto rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-[11px] leading-relaxed text-[#334155]">
                <code>{openApiJson || t.openApiLoading}</code>
              </pre>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] p-4">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#475569]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#059669]" />
                {t.ciHeading}
              </h3>
              <ul className="mt-2.5 space-y-1.5 text-xs text-[#475569]">
                {t.archBullets.map((bullet) => (
                  <li key={bullet}>• {bullet}</li>
                ))}
              </ul>
              <p className="mt-3 border-t border-[#F1F5F9] pt-2.5 text-xs text-[#475569]">
                <strong className="text-[#0F172A]">Support &amp; Audit-Berichte:</strong>{" "}
                <a
                  href="mailto:divo732@gmail.com?subject=StandortSuche.DE%20Support"
                  className="font-medium text-[#2563EB] underline"
                >
                  divo732@gmail.com
                </a>
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3 p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
                PostgreSQL · `geo_audit_logs`
              </h3>
              {auditLoading && (
                <span className="text-[11px] text-[#2563EB]">{t.auditLoadingLabel}</span>
              )}
            </div>
            {auditLogs.length === 0 && !auditLoading ? (
              <p className="rounded-xl border border-dashed border-[#CBD5E1] p-4 text-xs text-[#64748B]">
                {t.auditEmpty}
              </p>
            ) : (
              <ul data-testid="audit-log-list" className="space-y-2.5">
                {auditLogs.map((entry) => (
                  <li
                    key={entry.id}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-[#0F172A] ring-1 ring-[#E2E8F0]">
                        {entry.action}
                      </span>
                      <span className="font-mono-tabular text-[10px] text-[#64748B]">
                        {new Date(entry.createdAt).toLocaleString(t.auditDateLocale)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-semibold text-[#0F172A]">
                      {entry.locationName}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#64748B]">
                      {t.auditActorLabel}: {entry.actor}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
