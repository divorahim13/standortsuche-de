import Link from "next/link";

export default function DatenschutzPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-12 text-sm leading-relaxed text-[#334155]">
      <Link
        href="/"
        className="inline-flex items-center rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
      >
        ← Zurück zu StandortSuche DE
      </Link>

      <h1 className="mt-6 text-2xl font-bold tracking-tight text-[#0F172A]">
        Datenschutzhinweise (DSGVO)
      </h1>

      <section className="mt-6 space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6">
        <div>
          <h2 className="font-semibold text-[#0F172A]">1. Datenverarbeitung & Serverstandort</h2>
          <p className="mt-1">
            Alle georeferenzierten Standortdaten (`geo_locations`) sowie
            Änderungsprotokolle (`geo_audit_logs`) werden in einer
            PostgreSQL/PostGIS-Datenbank von Supabase in <strong>Frankfurt am Main (`eu-central-1`)</strong> gespeichert.
          </p>
        </div>

        <div>
          <h2 className="font-semibold text-[#0F172A]">2. Adresssuche & Routenberechnung</h2>
          <p className="mt-1">
            Bei Nutzung der Adresssuche werden Suchbegriffe serverseitig an die
            OpenStreetMap-basierte Schnittstelle von Photon (Komoot) übermittelt; bei
            der Fahrzeitabschätzung werden Start-/Zielkoordinaten an OSRM gesendet.
            Es werden dabei keine personenbezogenen Nutzerprofile gespeichert.
          </p>
        </div>

        <div>
          <h2 className="font-semibold text-[#0F172A]">3. Session-Cookies</h2>
          <p className="mt-1">
            Für die geschützte Admin-Funktion wird ausschließlich ein technisch
            notwendiges `httpOnly` HMAC-Session-Cookie (`standort_admin_session`)
            gesetzt. Tracking- oder Werbe-Cookies werden nicht verwendet.
          </p>
        </div>
      </section>
    </main>
  );
}
