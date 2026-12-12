import React from "react";
import { StandortWorkspace } from "@/components/StandortWorkspace";
import { FRANKFURT_CENTER } from "@/domain/geoMath";
import { queryNearbyLocations } from "@/lib/supabaseGeoStore";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const initialData = await queryNearbyLocations({
    lat: FRANKFURT_CENTER.lat,
    lng: FRANKFURT_CENTER.lng,
    radiusMeters: 8000,
    category: "Alle",
  });

  return <StandortWorkspace initialData={initialData} />;
}
