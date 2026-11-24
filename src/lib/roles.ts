// Role-based access for the admin portal. Shared by server guards and the
// sidebar so both agree on who can see what.

export const ROLES = ["customer", "staff", "manager", "admin"] as const;
export type Role = (typeof ROLES)[number];
export const STAFF_ROLES: Role[] = ["staff", "manager", "admin"];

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
  | "settings"
  | "team";

const STAFF: Permission[] = ["dashboard", "orders", "custom-orders", "inventory", "customers"];
const MANAGER: Permission[] = [
  ...STAFF,
  "custom-orders:pricing",
  "products",
  "payments",
  "offers",
  "reports",
];
const ADMIN: Permission[] = [...MANAGER, "settings", "team"];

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
