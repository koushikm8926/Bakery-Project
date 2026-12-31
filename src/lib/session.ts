import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { FirebaseAuthError, type DecodedIdToken } from "firebase-admin/auth";
import { adminAuth } from "@/lib/firebase-admin";
import { SESSION_COOKIE } from "@/lib/session-cookie";
import { queryOne } from "@/lib/db";
import { can, isStaff, roleFor, type Permission, type Role } from "@/lib/roles";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  /** True once the person has proven they own the mailbox (Google, or a link sent to it). */
  emailVerified: boolean;
};

// Anything else (missing credentials, Firebase unreachable) is a real fault, not a signed-out visitor.
const SIGNED_OUT = [
  "auth/argument-error",
  "auth/invalid-session-cookie",
  "auth/session-cookie-expired",
  "auth/session-cookie-revoked",
  "auth/user-disabled",
  "auth/user-not-found",
];

/** The signed-in user, or null. The role comes from how they signed in (see roleFor). */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const cookie = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!cookie) return null;
  await connection(); // verifying reads the clock, so never do it in a prerender
  let token: DecodedIdToken;
  try {
    token = await adminAuth().verifySessionCookie(cookie, true);
  } catch (err) {
    if (err instanceof FirebaseAuthError && SIGNED_OUT.includes(err.code)) return null;
    throw err;
  }
  const user = await queryOne<CurrentUser>(
    `select id, name, email, phone from "user" where id = $1`,
    [token.uid]
  );
  return user && { ...user, role: roleFor(token), emailVerified: token.email_verified === true };
}

/**
 * Guard for admin pages and server actions. Redirects to the admin sign-in
 * when signed out, and to the dashboard (or the shop) when the role lacks
 * the permission.
 */
export async function requirePermission(permission: Permission): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  if (!isStaff(user.role)) redirect("/shop");
  if (!can(user.role, permission)) redirect("/admin?denied=1");
  return user;
}

export const DENIED = "You don't have permission to do that.";

/** Same check for server actions: returns the user, or null when not allowed. */
export async function checkPermission(permission: Permission): Promise<CurrentUser | null> {
  const user = await getCurrentUser();
  return user && can(user.role, permission) ? user : null;
}
