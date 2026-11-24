// Small formatting and validation helpers shared by server and client code.

export const formatRand = (amount: number) => `R${Math.round(amount).toLocaleString("en-ZA")}`;

export function formatDate(value: string | Date, withTime = false): string {
  const d = typeof value === "string" ? new Date(value) : value;
  return d.toLocaleDateString("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}

/** YYYY-MM-DD in the bakery's timezone. */
export function isoDay(d: Date = new Date()): string {
  return d.toLocaleDateString("en-CA", { timeZone: "Africa/Johannesburg" });
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_RE = /^[+\d][\d\s()-]{6,19}$/;

export function str(value: FormDataEntryValue | null | undefined, max = 500): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function int(value: FormDataEntryValue | null | undefined): number | null {
  const s = str(value);
  if (s === "") return null;
  const n = Number(s);
  return Number.isFinite(n) ? Math.round(n) : null;
}

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "preparing",
  "out_for_delivery",
  "delivered",
  "cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const CUSTOM_STATUSES = [
  "new",
  "quoted",
  "confirmed",
  "in_progress",
  "ready",
  "delivered",
  "cancelled",
] as const;
export type CustomStatus = (typeof CUSTOM_STATUSES)[number];

export const PAYMENT_STATUSES = ["unpaid", "partially_paid", "paid", "partially_refunded", "refunded"] as const;

export const humanize = (s: string) => s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export function couponDiscount(c: { type: string; value: number }, subtotal: number): number {
  if (subtotal <= 0) return 0;
  return c.type === "percent" ? Math.round((subtotal * c.value) / 100) : Math.min(c.value, subtotal);
}
