"use server";

import { refresh, updateTag } from "next/cache";
import { checkPermission, getCurrentUser, DENIED } from "@/lib/session";
import { query, queryOne } from "@/lib/db";
import { adminAuth } from "@/lib/firebase-admin";
import { logActivity } from "@/lib/activity";
import { TAGS } from "@/lib/catalog";
import { EMAIL_RE, PHONE_RE, int, str } from "@/lib/format";
import { ROLES, isStaff } from "@/lib/roles";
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
  updateTag(TAGS.settings);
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
  updateTag(TAGS.settings);
  refresh();
  return ok("Delivery settings saved. Checkout uses them right away.");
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

export async function setTeamRole(_: ActionResult, form: FormData): Promise<ActionResult> {
  const user = await checkPermission("team");
  if (!user) return fail(DENIED);
  const email = str(form.get("email"), 200).toLowerCase();
  const role = str(form.get("role"));
  if (!EMAIL_RE.test(email)) return fail("Enter the person's email address.");
  if (!ROLES.includes(role as never)) return fail("Choose a role.");
  if (email === user.email.toLowerCase() && role !== "admin") {
    return fail("You can't remove your own admin access. Ask another admin.");
  }
  const target = await queryOne<{ id: string; name: string; role: string }>(
    `select id, name, role from "user" where lower(email) = $1`,
    [email]
  );
  if (!target) return fail("No account with that email. Ask them to register on the site first.");
  if (target.role === "admin" && role !== "admin") {
    const admins = await queryOne<{ n: number }>(`select count(*)::int as n from "user" where role = 'admin'`);
    if ((admins?.n ?? 0) <= 1) return fail("There must be at least one admin.");
  }
  await query(`update "user" set role = $1, "updatedAt" = now() where id = $2`, [role, target.id]);
  // Sign them out everywhere. The new role already applies either way: it's read from the database.
  try {
    await adminAuth().revokeRefreshTokens(target.id);
  } catch (err) {
    console.error("couldn't end sessions after role change", err);
  }
  await logActivity(user, `set role to ${role} for`, "user", target.name);
  refresh();
  return ok(`${target.name} is now ${role}.`);
}
