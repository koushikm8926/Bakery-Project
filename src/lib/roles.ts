// Role-based access for the admin portal. Shared by server guards and the
// sidebar so both agree on who can see what.

export const ROLES = ["customer", "staff", "manager", "admin"] as const;
export type Role = (typeof ROLES)[number];
export const STAFF_ROLES: Role[] = ["staff", "manager", "admin"];

// The only account allowed into the admin portal, and only through Google
// sign-in: Google proves the person owns the mailbox, a password doesn't.
export const ADMIN_EMAIL = "sandtonbakery@gmail.com";

type Identity = { email?: string; email_verified?: boolean; firebase: { sign_in_provider: string } };

export const isAdminEmail = (email: string | undefined) => email?.trim().toLowerCase() === ADMIN_EMAIL;

export const usedGoogle = (token: Identity) => token.firebase.sign_in_provider === "google.com";

/** Role for a verified Firebase token. The role column in the database gives no access. */
export function roleFor(token: Identity): Role {
  return isAdminEmail(token.email) && token.email_verified === true && usedGoogle(token) ? "admin" : "customer";
}

export type Permission =
  | "dashboard"
  | "orders"
  | "custom-orders"
  | "custom-orders:pricing"
  | "products"
  | "inventory"
  | "customers"
  | "payments"
  | "offers"
  | "reports"
  | "settings";

const STAFF: Permission[] = ["dashboard", "orders", "custom-orders", "inventory", "customers"];
const MANAGER: Permission[] = [
  ...STAFF,
  "custom-orders:pricing",
  "products",
  "payments",
  "offers",
  "reports",
];
const ADMIN: Permission[] = [...MANAGER, "settings"];

const PERMISSIONS: Record<Role, Permission[]> = {
  customer: [],
  staff: STAFF,
  manager: MANAGER,
  admin: ADMIN,
};

export function can(role: string | null | undefined, permission: Permission): boolean {
  return !!role && (PERMISSIONS[role as Role] ?? []).includes(permission);
}

export function isStaff(role: string | null | undefined): boolean {
  return STAFF_ROLES.includes(role as Role);
}

export const ROLE_LABELS: Record<Role, string> = {
  customer: "Customer",
  staff: "Staff",
  manager: "Manager",
  admin: "Admin",
};
