"use server";

import { refresh } from "next/cache";
import { checkPermission, DENIED } from "@/lib/session";
import { queryOne, transaction } from "@/lib/db";
import { logActivity, syncCustomOrderPayment } from "@/lib/activity";
import { CUSTOM_STATUSES, int, str } from "@/lib/format";
import { fail, ok, type ActionResult } from "@/lib/admin/result";

export async function updateCustomOrder(id: number, _: ActionResult, form: FormData): Promise<ActionResult> {
  const user = await checkPermission("custom-orders");
  if (!user) return fail(DENIED);
  const status = str(form.get("status"));
  if (!CUSTOM_STATUSES.includes(status as never)) return fail("Choose a valid status.");
  const notes = str(form.get("admin_notes"), 4000) || null;
  const date = str(form.get("delivery_date"), 10) || null;
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail("Enter a valid date.");

  const row = await queryOne<{ code: string }>(
    `update custom_orders set status = $1, admin_notes = $2, delivery_date = $3, updated_at = now()
      where id = $4 returning code`,
    [status, notes, date, id]
  );
  if (!row) return fail("Request not found.");
  await logActivity(user, `set custom cake to ${status.replace(/_/g, " ")}`, "custom_order", row.code);
  refresh();
  return ok("Saved.");
}

export async function setCustomPrice(id: number, _: ActionResult, form: FormData): Promise<ActionResult> {
  const user = await checkPermission("custom-orders:pricing");
  if (!user) return fail(DENIED);
  const price = int(form.get("quoted_price"));
  if (price == null || price <= 0) return fail("Enter a price greater than zero.");
  const row = await queryOne<{ code: string }>(
    `update custom_orders set quoted_price = $1,
       status = case when status = 'new' then 'quoted' else status end, updated_at = now()
     where id = $2 returning code`,
    [price, id]
  );
  if (!row) return fail("Request not found.");
  await logActivity(user, `quoted R${price} for`, "custom_order", row.code);
  refresh();
  return ok(`Quoted R${price}. Let the customer know by phone or email.`);
}

export async function recordCustomPayment(id: number, _: ActionResult, form: FormData): Promise<ActionResult> {
  const user = await checkPermission("payments");
  if (!user) return fail(DENIED);
  const kind = str(form.get("kind"));
  const method = str(form.get("method"));
  const amount = int(form.get("amount"));
  if (!["payment", "advance", "refund"].includes(kind)) return fail("Choose a payment type.");
  if (!["online", "cod", "eft", "cash", "card"].includes(method)) return fail("Choose a method.");
  if (!amount || amount <= 0) return fail("Enter an amount greater than zero.");
  try {
    await transaction(async (client) => {
      const { rows: [c] } = await client.query<{ code: string; amount_paid: number }>(
        `select code, amount_paid from custom_orders where id = $1 for update`, [id]
      );
      if (!c) throw new Error("NOT_FOUND");
      if (kind === "refund" && amount > c.amount_paid) throw new Error("REFUND_TOO_LARGE");
      await client.query(
        `insert into payments (custom_order_id, kind, method, amount, reference, recorded_by) values ($1,$2,$3,$4,$5,$6)`,
        [id, kind, method, amount, str(form.get("reference"), 120) || null, user.name]
      );
      await syncCustomOrderPayment(client, id);
      await logActivity(user, `recorded R${amount} ${kind} on`, "custom_order", c.code, client);
    });
  } catch (e) {
    if (e instanceof Error && e.message === "REFUND_TOO_LARGE") return fail("A refund can't exceed the amount paid.");
    if (e instanceof Error && e.message === "NOT_FOUND") return fail("Request not found.");
    console.error(e);
    return fail("Couldn't record the payment.");
  }
  refresh();
  return ok("Payment recorded.");
}
