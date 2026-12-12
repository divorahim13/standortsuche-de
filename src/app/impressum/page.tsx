"use client";

import Link from "next/link";
import { LanguageSwitcher, usePersistedLang } from "@/components/LanguageSwitcher";
import { DICTIONARY } from "@/i18n/dictionaries";

export default function ImpressumPage() {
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
        {t.impressum.title}
      </h1>

      <section className="mt-6 space-y-3 rounded-2xl border border-[#E2E8F0] bg-white p-6">
        <p>
          <strong>StandortSuche DE</strong> {t.impressum.introPrefix}{" "}
          <a
            href="https://www.devdivo.my.id"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-[#2563EB] underline"
          >
            Divo Khairul Rahim Tarjono (devdivo.my.id)
          </a>
          {t.impressum.introSuffix}
        </p>
        <p>
          <strong>{t.impressum.contactLabel} &amp; Hilfecenter:</strong>{" "}
          <a
            href="mailto:divo732@gmail.com?subject=StandortSuche.DE%20Support%20%2F%20Bericht"
            className="font-medium text-[#2563EB] underline"
          >
            divo732@gmail.com
          </a>
        </p>
        <p>
          <strong>{t.impressum.opsLabel}:</strong> {t.impressum.opsBody}
        </p>
        <p className="text-xs text-[#64748B]">{t.impressum.demoNotice}</p>
      </section>
    </main>
  );
}
