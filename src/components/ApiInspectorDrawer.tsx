"use client";

import React, { useEffect, useState } from "react";
import { Database, ExternalLink, FileCode2, ShieldCheck, X } from "lucide-react";
import type { Lang } from "@/domain/types";
import { DICTIONARY } from "@/i18n/dictionaries";

interface ApiInspectorDrawerProps {
  open: boolean;
  lang: Lang;
  mode: "supabase-postgis" | "local-geo-fallback";
  latencyMs: number;
  executedSql: string;
  onClose: () => void;
}

export function ApiInspectorDrawer({
  open,
  lang,
  mode,
  latencyMs,
  executedSql,
  onClose,
}: ApiInspectorDrawerProps) {
  const t = DICTIONARY[lang];
  const [openApiJson, setOpenApiJson] = useState<string>("");

  useEffect(() => {
    if (!open || openApiJson) return;
    fetch("/api/openapi")
      .then((r) => r.json())
      .then((d) => setOpenApiJson(JSON.stringify(d, null, 2)))
      .catch(() => setOpenApiJson('{"error": "Unable to load /api/openapi"}'));
  }, [open, openApiJson]);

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
            aria-label="Close inspector"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {/* DB Mode Banner */}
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

          {/* Live Executed SQL */}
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

          {/* OpenAPI 3.1 Contract */}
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
              <code>{openApiJson || "Loading OpenAPI 3.1 schema..."}</code>
            </pre>
          </div>

          {/* Cloud & CI/CD Readiness */}
          <div className="rounded-xl border border-[#E2E8F0] p-4">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#475569]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#059669]" />
              {t.ciHeading}
            </h3>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[#475569]">
              <li>• Strictly typed Next.js 15 / Node.js REST routes + Zod input validation</li>
              <li>• Parameterized Supabase PostgreSQL + PostGIS RPCs (`GiST` spatial index)</li>
              <li>• Playwright E2E + Vitest unit suite + `.gitlab-ci.yml` & multi-stage `Dockerfile`</li>
              <li>• Portable to AWS RDS PostgreSQL (`eu-central-1`) + AWS Lambda / ECS Fargate</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
