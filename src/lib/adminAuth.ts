import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { AdminSessionInfo } from "@/domain/types";

export const ADMIN_COOKIE_NAME = "standort_admin_session";
export const DEMO_ADMIN_EMAIL = "admin@standortsuche.de";
export const DEMO_ADMIN_PASSWORD =
  process.env.STANDORT_ADMIN_PASSWORD?.trim() || "StandortFrankfurt2026!";

const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET?.trim() ||
  "standortsuche-de-frankfurt-postgis-session-key-v1";

interface TokenPayload {
  email: string;
  role: "admin";
  exp: number;
}

function signPayload(encoded: string): string {
  return crypto.createHmac("sha256", SESSION_SECRET).update(encoded).digest("base64url");
}

export function createAdminSessionToken(email: string): string {
  const payload: TokenPayload = {
    email,
    role: "admin",
    exp: Date.now() + 1000 * 60 * 60 * 12,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = signPayload(encoded);
  return `${encoded}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined): AdminSessionInfo {
  if (!token) {
    return { authenticated: false, email: null, role: "guest" };
  }
  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return { authenticated: false, email: null, role: "guest" };
  }
  const [encoded, sig] = parts;
  const expectedSig = signPayload(encoded);
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { authenticated: false, email: null, role: "guest" };
  }
  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as TokenPayload;
    if (!parsed.email || parsed.exp < Date.now()) {
      return { authenticated: false, email: null, role: "guest" };
    }
    return { authenticated: true, email: parsed.email, role: "admin" };
  } catch {
    return { authenticated: false, email: null, role: "guest" };
  }
}

export async function getServerAdminSession(): Promise<AdminSessionInfo> {
  const jar = await cookies();
  const raw = jar.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(raw);
}
