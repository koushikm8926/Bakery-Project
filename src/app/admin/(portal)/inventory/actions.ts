"use server";

import { refresh } from "next/cache";
import { checkPermission, DENIED } from "@/lib/session";
import { query, queryOne } from "@/lib/db";
import { logActivity } from "@/lib/activity";
import { str } from "@/lib/format";
import { fail, ok, type ActionResult } from "@/lib/admin/result";

const num = (v: FormDataEntryValue | null) => {
  const n = Number(str(v));
  return str(v) !== "" && Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
};

export async function addIngredient(_: ActionResult, form: FormData): Promise<ActionResult> {
  const user = await checkPermission("inventory");
  if (!user) return fail(DENIED);
  const name = str(form.get("name"), 80);
  const unit = str(form.get("unit"), 20) || "kg";
  const stock = num(form.get("stock")) ?? 0;
  const low = num(form.get("low_stock_threshold")) ?? 0;
  if (!name) return fail("Enter an ingredient name.");
  if (stock < 0 || low < 0) return fail("Stock and alert level can't be negative.");
  try {
    await query(`insert into ingredients (name, unit, stock, low_stock_threshold) values ($1,$2,$3,$4)`, [name, unit, stock, low]);
  } catch (e) {
    if ((e as { code?: string }).code === "23505") return fail(`"${name}" is already tracked.`);
    throw e;
  }
  await logActivity(user, "added ingredient", "ingredient", name);
  refresh();
  return ok(`Now tracking ${name}.`);
}

/** Adds (+) or uses (−) stock, or sets an exact count, plus the alert level. */
export async function adjustIngredient(id: number, _: ActionResult, form: FormData): Promise<ActionResult> {
  const user = await checkPermission("inventory");
  if (!user) return fail(DENIED);
  const mode = str(form.get("mode"));
  const amount = num(form.get("amount"));
  const low = num(form.get("low_stock_threshold"));
  if (amount == null && low == null) return fail("Enter an amount.");
  if (amount != null && amount < 0) return fail("Enter a positive amount.");

  const delta = mode === "use" ? -(amount ?? 0) : amount ?? 0;
  const row = await queryOne<{ name: string; stock: string; unit: string }>(
    `update ingredients set
       stock = case when $2 = 'set' and $3::numeric is not null then $3::numeric else greatest(0, stock + $4::numeric) end,
       low_stock_threshold = coalesce($5::numeric, low_stock_threshold),
       updated_at = now()
     where id = $1 returning name, stock::text, unit`,
    [id, mode, amount, mode === "set" ? 0 : delta, low]
  );
  if (!row) return fail("Ingredient not found.");
  if (amount) {
    const verb = mode === "use" ? `used ${amount}` : mode === "set" ? `counted ${amount}` : `restocked ${amount}`;
    await logActivity(user, `${verb} ${row.unit} of`, "ingredient", row.name);
  }
  refresh();
  return ok(`${row.name}: ${Number(row.stock)} ${row.unit} in stock.`);
}

export async function deleteIngredient(id: number): Promise<ActionResult> {
  const user = await checkPermission("inventory");
  if (!user) return fail(DENIED);
  const row = await queryOne<{ name: string }>(`delete from ingredients where id = $1 returning name`, [id]);
  if (!row) return fail("Ingredient not found.");
  await logActivity(user, "stopped tracking", "ingredient", row.name);
  refresh();
  return ok("Removed.");
}
