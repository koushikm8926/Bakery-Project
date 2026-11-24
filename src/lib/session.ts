import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { queryOne } from "@/lib/db";
import { can, isStaff, type Permission, type Role } from "@/lib/roles";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
};

/** The signed-in user, or null. Role is read fresh from the database. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  return queryOne<CurrentUser>(
    `select id, name, email, phone, role from "user" where id = $1`,
    [session.user.id]
  );
}

/**
 * Guard for admin pages and server actions. Redirects to the admin sign-in
 * when signed out, and to the dashboard (or the shop) when the role lacks
 * the permission.
 */
export async function requirePermission(permission: Permission): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  if (!isStaff(user.role)) redirect("/");
  if (!can(user.role, permission)) redirect("/admin?denied=1");
  return user;
}

export const DENIED = "You don't have permission to do that.";

/** Same check for server actions: returns the user, or null when not allowed. */
export async function checkPermission(permission: Permission): Promise<CurrentUser | null> {
  const user = await getCurrentUser();
  return user && can(user.role, permission) ? user : null;
}
