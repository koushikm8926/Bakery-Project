import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import type { DecodedIdToken } from "firebase-admin/auth";
import { adminAuth } from "@/lib/firebase-admin";
import { getCurrentUser, type CurrentUser } from "@/lib/session";
import { SESSION_COOKIE, SESSION_SECONDS } from "@/lib/session-cookie";
import { queryOne } from "@/lib/db";
import { str } from "@/lib/format";
import { isAdminEmail, roleFor, usedGoogle } from "@/lib/roles";
import { requestHost } from "@/lib/request-host";

const fail = (status: number, message: string) => NextResponse.json({ message }, { status });

/** Blocks other websites from signing visitors in or out. */
function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return !!origin && URL.canParse(origin) && new URL(origin).host === requestHost(request.headers);
}

/** The signed-in user, for client components. */
export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json(user ? { user } : null, { headers: { "Cache-Control": "no-store" } });
}

/** Exchanges a fresh Firebase ID token for an httpOnly session cookie. */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail(403, "Request blocked.");
  const body = await request.json().catch(() => null);
  if (typeof body?.idToken !== "string") return fail(400, "Missing sign-in token.");

  const auth = adminAuth();
  let token: DecodedIdToken;
  try {
    token = await auth.verifyIdToken(body.idToken, true);
  } catch (err) {
    console.error("ID token rejected", err);
    return fail(401, "Please sign in again.");
  }
  if (Date.now() / 1000 - token.auth_time > 5 * 60) return fail(401, "Please sign in again.");
  if (!token.email) return fail(400, "An email address is required.");

  if (isAdminEmail(token.email) && !usedGoogle(token)) {
    return fail(403, "This account can only sign in with Google.");
  }

  // First sign-in creates the profile.
  const name = str(body.name, 120) || str(token.name, 120) || token.email.split("@")[0];
  await queryOne(
    `insert into "user" (id, name, email, "emailVerified", phone)
     values ($1, $2, lower($3), $4, $5) on conflict do nothing`,
    [token.uid, name, token.email, !!token.email_verified, str(body.phone, 30) || null]
  );
  const user = await queryOne<CurrentUser>(
    `select id, name, email, phone from "user" where id = $1`,
    [token.uid]
  );
  // The email belongs to a different account. Never link by email: that would
  // let anyone who registers a staff member's address take over their role.
  if (!user) return fail(409, "An account with this email already exists.");

  const sessionCookie = await auth.createSessionCookie(body.idToken, { expiresIn: SESSION_SECONDS * 1000 });
  (await cookies()).set(SESSION_COOKIE, sessionCookie, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    ...(body.remember === false ? {} : { maxAge: SESSION_SECONDS }),
  });
  return NextResponse.json({ user: { ...user, role: roleFor(token), emailVerified: token.email_verified === true } });
}

export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return fail(403, "Request blocked.");
  (await cookies()).delete(SESSION_COOKIE);
  return NextResponse.json({ ok: true });
}
