"use client";

import React, { useState } from "react";
import { KeyRound, ShieldCheck, X } from "lucide-react";
import type { AdminSessionInfo, Lang } from "@/domain/types";
import { DICTIONARY } from "@/i18n/dictionaries";

interface AdminAuthModalProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
  onAuthenticated: (session: AdminSessionInfo) => void;
}

export function AdminAuthModal({
  open,
  lang,
  onClose,
  onAuthenticated,
}: AdminAuthModalProps) {
  const t = DICTIONARY[lang];
  const [email, setEmail] = useState("admin@standortsuche.de");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!open) return null;

  const submitLogin = async (payload: { demo?: boolean; email?: string; password?: string }) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as AdminSessionInfo & { message?: string };
      if (!res.ok || !data.authenticated) {
        setErrorMsg(data.message ?? t.authFailedError);
        setLoading(false);
        return;
      }
      setLoading(false);
      onAuthenticated(data);
    } catch {
      setErrorMsg(t.networkError);
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-auth-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
              <KeyRound className="h-4 w-4" />
            </span>
            <h2 id="admin-auth-title" className="text-sm font-semibold text-[#0F172A]">
              {t.authTitle}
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
          <p className="text-xs leading-relaxed text-[#475569]">{t.authSubtitle}</p>

          <button
            type="button"
            disabled={loading}
            onClick={() => void submitLogin({ demo: true })}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1E293B] disabled:opacity-50"
          >
            <ShieldCheck className="h-4 w-4 text-[#10B981]" />
            <span>{t.demoAdminBtn}</span>
          </button>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-[#E2E8F0]" />
            <span className="mx-3 shrink-0 text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
              {t.orManualLabel}
            </span>
            <div className="flex-grow border-t border-[#E2E8F0]" />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submitLogin({ email, password });
            }}
            className="space-y-3"
          >
            <div>
              <label htmlFor="admin-email" className="mb-1 block text-xs font-medium text-[#334155]">
                {t.emailLabel}
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A] outline-none focus:border-[#2563EB]"
              />
            </div>
            <div>
              <label htmlFor="admin-pass" className="mb-1 block text-xs font-medium text-[#334155]">
                {t.passwordLabel}
              </label>
              <input
                id="admin-pass"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0F172A] outline-none focus:border-[#2563EB]"
              />
            </div>

            {errorMsg && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {errorMsg}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC]"
              >
                {t.cancelBtn}
              </button>
              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-50"
              >
                {t.loginSubmitBtn}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
