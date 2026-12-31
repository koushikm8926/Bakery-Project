"use server";

import { refresh } from "next/cache";
import { refreshShop } from "@/lib/refresh-shop";
import { checkPermission, getCurrentUser, DENIED } from "@/lib/session";
import { query } from "@/lib/db";
import { logActivity } from "@/lib/activity";
import { TAGS } from "@/lib/catalog";
import { EMAIL_RE, PHONE_RE, int, str } from "@/lib/format";
import { isStaff } from "@/lib/roles";
import { fail, ok, type ActionResult } from "@/lib/admin/result";

export async function saveStoreSettings(_: ActionResult, form: FormData): Promise<ActionResult> {
  const user = await checkPermission("settings");
  if (!user) return fail(DENIED);
  const email = str(form.get("email"), 200);
  if (email && !EMAIL_RE.test(email)) return fail("Enter a valid store email.");
  const store = {
    name: str(form.get("name"), 80) || "Sandton Bakery",
    email,
    phone: str(form.get("phone"), 30),
    address: str(form.get("address"), 300),
    hours: str(form.get("hours"), 120),
  };
  await query(`insert into settings (key, value) values ('store', $1) on conflict (key) do update set value = excluded.value`, [JSON.stringify(store)]);
  await logActivity(user, "updated store information", "settings");
  refreshShop(TAGS.settings);
  refresh();
  return ok("Store information saved.");
}

export async function saveDeliverySettings(_: ActionResult, form: FormData): Promise<ActionResult> {
  const user = await checkPermission("settings");
  if (!user) return fail(DENIED);
  const charge = int(form.get("charge"));
  const freeAbove = int(form.get("freeAbove"));
  const slots = str(form.get("slots"), 1000).split(/\r?\n/).map((s) => s.trim()).filter(Boolean).slice(0, 12);
  if (charge == null || charge < 0) return fail("Enter a delivery charge (0 for free delivery).");
  if (freeAbove == null || freeAbove < 0) return fail("Enter the order value for free delivery.");
  if (!slots.length) return fail("Add at least one delivery slot.");
  await query(
    `insert into settings (key, value) values ('delivery', $1) on conflict (key) do update set value = excluded.value`,
    [JSON.stringify({ charge, freeAbove, slots })]
  );
  await logActivity(user, `set delivery to R${charge} (free above R${freeAbove})`, "settings");
  refreshShop(TAGS.settings);
  refresh();
  return ok("Delivery settings saved. The shop uses them within a minute or two.");
}

export async function saveProfile(_: ActionResult, form: FormData): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user || !isStaff(user.role)) return fail(DENIED);
  const name = str(form.get("name"), 120);
  const phone = str(form.get("phone"), 30);
  if (name.length < 2) return fail("Enter your name.");
  if (phone && !PHONE_RE.test(phone)) return fail("Enter a valid phone number.");
  await query(`update "user" set name = $1, phone = $2, "updatedAt" = now() where id = $3`, [name, phone || null, user.id]);
  refresh();
  return ok("Profile saved.");
}
