import { NextResponse } from "next/server";
import { fetchAuditLogs } from "@/lib/supabaseGeoStore";

export const dynamic = "force-dynamic";

export async function GET() {
  const logs = await fetchAuditLogs(25);
  return NextResponse.json({ logs });
}
