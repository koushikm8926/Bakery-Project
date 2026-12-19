"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { checkPermission, DENIED } from "@/lib/session";
import { query, queryOne } from "@/lib/db";
import { logActivity } from "@/lib/activity";
import { TAGS } from "@/lib/catalog";
import { int, str } from "@/lib/format";
import { fail, ok, type ActionResult } from "@/lib/admin/result";

const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_-]+/g, "-").slice(0, 80);

const lines = (v: FormDataEntryValue | null) =>
  str(v, 5000).split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, 30);

function parseJsonList<T>(v: FormDataEntryValue | null, check: (x: unknown) => x is T): T[] {
  try {
    const arr = JSON.parse(str(v, 20000) || "[]");
    return Array.isArray(arr) ? arr.filter(check) : [];
  } catch {
    return [];
  }
}

const isUrl = (x: unknown): x is string =>
  typeof x === "string" && (x.startsWith("/images/") || /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//i.test(x));
const isSize = (x: unknown): x is { label: string; price: number } =>
  !!x && typeof (x as { label?: unknown }).label === "string" && Number.isFinite((x as { price?: unknown }).price);

export async function saveProduct(id: string | null, _: ActionResult, form: FormData): Promise<ActionResult> {
  const user = await checkPermission("products");
  if (!user) return fail(DENIED);

  const name = str(form.get("name"), 120);
  const slug = slugify(str(form.get("slug"), 80) || name);
  const category = str(form.get("category_id"), 60);
  const images = parseJsonList(form.get("images"), isUrl).slice(0, 8);
  const sizes = parseJsonList(form.get("sizes"), isSize)
    .map((s) => ({ label: s.label.trim().slice(0, 40), price: Math.round(s.price) }))
    .filter((s) => s.label && s.price >= 0)
    .slice(0, 10);
  const basePrice = sizes.length ? Math.min(...sizes.map((s) => s.price)) : int(form.get("price"));
  const original = int(form.get("original_price"));
  const flavours = str(form.get("flavours"), 1000).split(",").map((f) => f.trim()).filter(Boolean).slice(0, 20);
  const flag = (k: string) => form.get(k) === "on";

  if (name.length < 2) return fail("Enter a product name.");
  if (!slug) return fail("Enter a URL slug.");
  if (!category) return fail("Choose a category.");
  if (basePrice == null || basePrice < 0) return fail("Enter a price, or add at least one size with a price.");
  if (original != null && original < basePrice) return fail("The 'was' price should be higher than the selling price.");
  if (!images.length) return fail("Add at least one image.");

  const values = [
    slug, name, category, str(form.get("short_description"), 300), str(form.get("description"), 5000),
    basePrice, original, images[0], images, JSON.stringify(sizes), flavours,
    flag("is_eggless"), flag("egg_option"), flag("is_bestseller"), flag("is_new"), flag("in_stock"), flag("active"),
    lines(form.get("ingredients")), lines(form.get("highlights")),
    str(form.get("storage_instructions"), 1000) || null, str(form.get("delivery_info"), 1000) || null,
  ];

  try {
    if (id) {
      const row = await queryOne<{ id: string }>(
        `update products set slug=$1, name=$2, category_id=$3, short_description=$4, description=$5, price=$6,
           original_price=$7, image=$8, gallery=$9, sizes=$10, flavours=$11, is_eggless=$12, egg_option=$13,
           is_bestseller=$14, is_new=$15, in_stock=$16, active=$17, ingredients=$18, highlights=$19,
           storage_instructions=$20, delivery_info=$21, updated_at=now()
         where id=$22 returning id`,
        [...values, id]
      );
      if (!row) return fail("Product not found.");
    } else {
      await queryOne<{ id: string }>(
        `insert into products (slug, name, category_id, short_description, description, price, original_price,
           image, gallery, sizes, flavours, is_eggless, egg_option, is_bestseller, is_new, in_stock, active,
           ingredients, highlights, storage_instructions, delivery_info)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21) returning id`,
        values
      );
    }
    await logActivity(user, id ? "updated product" : "added product", "product", name);
    updateTag(TAGS.products);
  } catch (e) {
    if ((e as { code?: string }).code === "23505") return fail("Another product already uses that URL slug.");
    console.error(e);
    return fail("Couldn't save the product.");
  }
  if (!id) redirect("/admin/products?created=1");
  refresh();
  return ok("Product saved. The shop is updated.");
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  const user = await checkPermission("products");
  if (!user) return fail(DENIED);
  const row = await queryOne<{ name: string }>(`delete from products where id = $1 returning name`, [id]);
  if (!row) return fail("Product not found.");
  await logActivity(user, "deleted product", "product", row.name);
  updateTag(TAGS.products);
  redirect("/admin/products");
}

export async function toggleProductStock(id: string): Promise<ActionResult> {
  const user = await checkPermission("products");
  if (!user) return fail(DENIED);
  const row = await queryOne<{ name: string; in_stock: boolean }>(
    `update products set in_stock = not in_stock, updated_at = now() where id = $1 returning name, in_stock`,
    [id]
  );
  if (!row) return fail("Product not found.");
  await logActivity(user, row.in_stock ? "marked in stock" : "marked out of stock", "product", row.name);
  updateTag(TAGS.products);
  refresh();
  return ok("Stock updated.");
}

// ---- Categories ----------------------------------------------------------

export async function saveCategory(_: ActionResult, form: FormData): Promise<ActionResult> {
  const user = await checkPermission("products");
  if (!user) return fail(DENIED);
  const name = str(form.get("name"), 60);
  const id = slugify(str(form.get("id"), 60) || name);
  const image = str(form.get("image"), 500) || null;
  const sort = int(form.get("sort")) ?? 0;
  if (!name || !id) return fail("Enter a category name.");
  await query(
    `insert into categories (id, name, image, sort) values ($1, $2, $3, $4)
     on conflict (id) do update set name = excluded.name, image = coalesce(excluded.image, categories.image), sort = excluded.sort`,
    [id, name, image, sort]
  );
  await logActivity(user, "saved category", "category", name);
  updateTag(TAGS.products);
  refresh();
  return ok(`Category "${name}" saved.`);
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  const user = await checkPermission("products");
  if (!user) return fail(DENIED);
  const inUse = await queryOne<{ n: number }>(`select count(*)::int as n from products where category_id = $1`, [id]);
  if (inUse && inUse.n > 0) return fail(`Move or delete its ${inUse.n} product(s) first.`);
  await query(`delete from categories where id = $1`, [id]);
  await logActivity(user, "deleted category", "category", id);
  updateTag(TAGS.products);
  refresh();
  return ok("Category deleted.");
}
