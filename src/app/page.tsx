import React from "react";
import { StandortWorkspace } from "@/components/StandortWorkspace";
import { FRANKFURT_CENTER } from "@/domain/geoMath";
import { getServerAdminSession } from "@/lib/adminAuth";
import { queryNearbyLocations } from "@/lib/supabaseGeoStore";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [initialData, initialSession] = await Promise.all([
    queryNearbyLocations({
      lat: FRANKFURT_CENTER.lat,
      lng: FRANKFURT_CENTER.lng,
      radiusMeters: 8000,
      category: "Alle",
    }),
    getServerAdminSession(),
  ]);

  return <StandortWorkspace initialData={initialData} initialSession={initialSession} />;
}
