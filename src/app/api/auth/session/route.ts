import { NextRequest, NextResponse } from "next/server";
import { loginBodySchema } from "@/domain/schemas";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  DEMO_ADMIN_EMAIL,
  DEMO_ADMIN_PASSWORD,
  getServerAdminSession,
} from "@/lib/adminAuth";

export async function GET() {
  const session = await getServerAdminSession();
  return NextResponse.json(session);
}

export async function POST(req: NextRequest) {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const parsed = loginBodySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "VALIDATION_ERROR" }, { status: 400 });
  }

  const isDemo = parsed.data.demo === true;
  const emailMatch = parsed.data.email?.toLowerCase() === DEMO_ADMIN_EMAIL;
  const passMatch = parsed.data.password === DEMO_ADMIN_PASSWORD;

  if (!isDemo && !(emailMatch && passMatch)) {
    return NextResponse.json(
      { error: "INVALID_CREDENTIALS", message: "Ungültige Zugangsdaten." },
      { status: 401 },
    );
  }

  const token = createAdminSessionToken(DEMO_ADMIN_EMAIL);
  const res = NextResponse.json({
    authenticated: true,
    email: DEMO_ADMIN_EMAIL,
    role: "admin",
  });

  res.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
    secure: process.env.NODE_ENV === "production",
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false, email: null, role: "guest" });
  res.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
