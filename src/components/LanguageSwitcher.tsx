"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { Lang } from "@/domain/types";

const LANG_STORAGE_KEY = "standortsuche_lang";
const SUPPORTED_LANGS: readonly Lang[] = ["de", "en", "id"];

function isSupportedLang(value: string | null): value is Lang {
  return value === "de" || value === "en" || value === "id";
}

/** Synchronizes active UI language across query string, localStorage, and document lang. */
export function usePersistedLang(): [Lang, (next: Lang) => void] {
  const [lang, setLangState] = useState<Lang>("de");

  useEffect(() => {
    const queryLang = new URLSearchParams(window.location.search).get("lang");
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    const resolved = isSupportedLang(queryLang)
      ? queryLang
      : isSupportedLang(saved)
        ? saved
        : "de";
    setLangState(resolved);
    document.documentElement.lang = resolved;
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    window.localStorage.setItem(LANG_STORAGE_KEY, next);
    document.documentElement.lang = next;
  }, []);

  return [lang, setLang];
}

interface LanguageSwitcherProps {
  lang: Lang;
  onChange: (next: Lang) => void;
  variant?: "light" | "dark";
}

/** Compact three-language segmented switcher (DE / EN / ID). */
export function LanguageSwitcher({
  lang,
  onChange,
  variant = "light",
}: LanguageSwitcherProps) {
  const isDark = variant === "dark";
  return (
    <div
      role="group"
      aria-label="Language"
      className={
        isDark
          ? "inline-flex rounded-full border border-white/15 bg-white/8 p-0.5 text-[11px] backdrop-blur"
          : "inline-flex rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 text-xs"
      }
    >
      {SUPPORTED_LANGS.map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => onChange(code)}
          aria-pressed={lang === code}
          className={`rounded-full px-2.5 py-1 font-semibold uppercase transition ${
            lang === code
              ? isDark
                ? "bg-[#2563EB] text-white shadow-xs"
                : "bg-white text-[#0F172A] shadow-xs"
              : isDark
                ? "text-[#CBD5E1] hover:text-white"
                : "text-[#64748B] hover:text-[#0F172A]"
          }`}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
