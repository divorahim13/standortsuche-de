import Link from "next/link";

export default function ImpressumPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-12 text-sm leading-relaxed text-[#334155]">
      <Link
        href="/"
        className="inline-flex items-center rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
      >
        ← Zurück zu StandortSuche DE
      </Link>

      <h1 className="mt-6 text-2xl font-bold tracking-tight text-[#0F172A]">
        Impressum & Projektkennzeichnung
      </h1>

      <section className="mt-6 space-y-3 rounded-2xl border border-[#E2E8F0] bg-white p-6">
        <p>
          <strong>StandortSuche DE</strong> ist ein produktionsnah betriebenes
          Referenz- und Portfolio-Projekt von{" "}
          <a
            href="https://www.devdivo.my.id"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-[#2563EB] underline"
          >
            Divo Khairul Rahim Tarjono (devdivo.my.id)
          </a>
          .
        </p>
        <p>
          <strong>Kontakt:</strong> divorahim13@gmail.com
        </p>
        <p>
          <strong>Technischer Betrieb:</strong> Next.js 15 auf Vercel (Edge/Node) mit
          Supabase PostgreSQL + PostGIS Datenbank-Hosting in der EU-Region Frankfurt
          (`eu-central-1`).
        </p>
        <p className="text-xs text-[#64748B]">
          Hinweis zu Demodaten: Die voreingespeisten 40 Standort-Einträge im Raum
          Frankfurt am Main dienen der technischen Demonstration räumlicher
          PostGIS-Abfragen (ST_DWithin, ST_Distance, GeoJSON, CSV-Import) und
          stellen keine amtliche Betriebsstätten-Auskunft dar.
        </p>
      </section>
    </main>
  );
}
