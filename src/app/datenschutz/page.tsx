"use client";

import Link from "next/link";
import { LanguageSwitcher, usePersistedLang } from "@/components/LanguageSwitcher";
import { DICTIONARY } from "@/i18n/dictionaries";

export default function DatenschutzPage() {
  const [lang, setLang] = usePersistedLang();
  const t = DICTIONARY[lang];

  return (
    <main className="mx-auto max-w-2xl px-6 py-12 text-sm leading-relaxed text-[#334155]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
        >
          {t.legalBackBtn}
        </Link>
        <LanguageSwitcher lang={lang} onChange={setLang} />
      </div>

      <h1 className="mt-6 text-2xl font-bold tracking-tight text-[#0F172A]">
        {t.datenschutz.title}
      </h1>

      <section className="mt-6 space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6">
        <div>
          <h2 className="font-semibold text-[#0F172A]">{t.datenschutz.sec1Title}</h2>
          <p className="mt-1">{t.datenschutz.sec1Body}</p>
        </div>

        <div>
          <h2 className="font-semibold text-[#0F172A]">{t.datenschutz.sec2Title}</h2>
          <p className="mt-1">{t.datenschutz.sec2Body}</p>
        </div>

        <div>
          <h2 className="font-semibold text-[#0F172A]">{t.datenschutz.sec3Title}</h2>
          <p className="mt-1">{t.datenschutz.sec3Body}</p>
        </div>
      </section>
    </main>
  );
}
