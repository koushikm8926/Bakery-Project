"use server";

import { refresh } from "next/cache";
import { refreshShop } from "@/lib/refresh-shop";
import { checkPermission, DENIED } from "@/lib/session";
import { query, queryOne } from "@/lib/db";
import { logActivity } from "@/lib/activity";
import { TAGS } from "@/lib/catalog";
import { int, str } from "@/lib/format";
import { fail, ok, type ActionResult } from "@/lib/admin/result";

export async function saveCoupon(_: ActionResult, form: FormData): Promise<ActionResult> {
  const user = await checkPermission("offers");
  if (!user) return fail(DENIED);
  const code = str(form.get("code"), 40).toUpperCase().replace(/[^A-Z0-9_-]/g, "");
  const type = str(form.get("type"));
  const value = int(form.get("value"));
  const min = int(form.get("min_subtotal")) ?? 0;
  const maxUses = int(form.get("max_uses"));
  const expires = str(form.get("expires_at"), 10) || null;

  if (code.length < 3) return fail("Codes need at least 3 letters or numbers.");
  if (!["percent", "flat"].includes(type)) return fail("Choose percent or flat.");
  if (!value || value <= 0) return fail("Enter a discount value.");
  if (type === "percent" && value > 90) return fail("Percent discounts can be at most 90%.");
  if (min < 0 || (maxUses != null && maxUses < 1)) return fail("Check the minimum spend and usage limit.");
  if (expires && !/^\d{4}-\d{2}-\d{2}$/.test(expires)) return fail("Enter a valid expiry date.");

  await query(
    `insert into coupons (code, type, value, min_subtotal, max_uses, expires_at, active)
     values ($1,$2,$3,$4,$5,$6,true)
     on conflict (code) do update set type = excluded.type, value = excluded.value,
       min_subtotal = excluded.min_subtotal, max_uses = excluded.max_uses, expires_at = excluded.expires_at`,
    [code, type, value, min, maxUses, expires]
  );
  await logActivity(user, "saved coupon", "coupon", code);
  refresh();
  return ok(`Coupon ${code} saved.`);
}

export async function toggleCoupon(code: string): Promise<ActionResult> {
  const user = await checkPermission("offers");
  if (!user) return fail(DENIED);
  const row = await queryOne<{ active: boolean }>(`update coupons set active = not active where code = $1 returning active`, [code]);
  if (!row) return fail("Coupon not found.");
  await logActivity(user, row.active ? "activated coupon" : "paused coupon", "coupon", code);
  refresh();
  return ok(row.active ? "Coupon activated." : "Coupon paused.");
}

export async function deleteCoupon(code: string): Promise<ActionResult> {
  const user = await checkPermission("offers");
  if (!user) return fail(DENIED);
  await query(`delete from coupons where code = $1`, [code]);
  await logActivity(user, "deleted coupon", "coupon", code);
  refresh();
  return ok("Coupon deleted.");
}

const isImage = (u: string) => u.startsWith("/images/") || /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//i.test(u);

export async function saveBanner(id: number | null, _: ActionResult, form: FormData): Promise<ActionResult> {
  const user = await checkPermission("offers");
  if (!user) return fail(DENIED);
  const title = str(form.get("title"), 120);
  const image = str(form.get("image"), 500);
  const link = str(form.get("link"), 300) || "/shop";
  if (!title) return fail("Enter a title.");
  if (!isImage(image)) return fail("Upload a banner image.");
  if (!link.startsWith("/")) return fail("Links must point to a page on this site, e.g. /shop?category=cakes");

  const values = [
    str(form.get("eyebrow"), 60) || null, title, str(form.get("subtitle"), 400) || null,
    str(form.get("badge"), 40) || null, str(form.get("cta_label"), 40) || "Shop Now", link, image,
    form.get("active") === "on", int(form.get("sort")) ?? 0,
  ];
  if (id) {
    await query(
      `update banners set eyebrow=$1, title=$2, subtitle=$3, badge=$4, cta_label=$5, link=$6, image=$7, active=$8, sort=$9 where id=$10`,
      [...values, id]
    );
  } else {
    await query(
      `insert into banners (eyebrow, title, subtitle, badge, cta_label, link, image, active, sort) values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      values
    );
  }
  await logActivity(user, id ? "updated banner" : "added banner", "banner", title);
  refreshShop(TAGS.banners);
  refresh();
  return ok("Banner saved. The home page is updated.");
}

export async function deleteBanner(id: number): Promise<ActionResult> {
  const user = await checkPermission("offers");
  if (!user) return fail(DENIED);
  const row = await queryOne<{ title: string }>(`delete from banners where id = $1 returning title`, [id]);
  if (!row) return fail("Banner not found.");
  await logActivity(user, "deleted banner", "banner", row.title);
  refreshShop(TAGS.banners);
  refresh();
  return ok("Banner deleted.");
}
