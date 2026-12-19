"use server";

import { refresh } from "next/cache";
import { metric } from "@vercel/functions";
import { checkPermission, DENIED } from "@/lib/session";
import { queryOne, transaction } from "@/lib/db";
import { logActivity, syncOrderPayment } from "@/lib/activity";
import { ORDER_STATUSES, int, str } from "@/lib/format";
import { fail, ok, type ActionResult } from "@/lib/admin/result";

export async function updateOrderStatus(orderId: number, _: ActionResult, form: FormData): Promise<ActionResult> {
  const user = await checkPermission("orders");
  if (!user) return fail(DENIED);
  const status = str(form.get("status"));
  if (!ORDER_STATUSES.includes(status as never)) return fail("Choose a valid status.");

  const row = await queryOne<{ code: string }>(
    `update orders set status = $1, updated_at = now() where id = $2 returning code`,
    [status, orderId]
  );
  if (!row) return fail("Order not found.");
  await logActivity(user, `marked order ${status.replace(/_/g, " ")}`, "order", row.code);
  metric("bakery.order.status_changed", 1, { status });
  refresh();
  return ok("Status updated.");
}

export async function updateOrderDelivery(orderId: number, _: ActionResult, form: FormData): Promise<ActionResult> {
  const user = await checkPermission("orders");
  if (!user) return fail(DENIED);
  const date = str(form.get("delivery_date"), 10);
  const slot = str(form.get("delivery_slot"), 60);
  const address = str(form.get("address"), 500);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail("Enter a valid delivery date.");
  if (!slot || address.length < 5) return fail("Delivery slot and address are required.");
  const row = await queryOne<{ code: string }>(
    `update orders set delivery_date = $1, delivery_slot = $2, address = $3, updated_at = now()
      where id = $4 returning code`,
    [date, slot, address, orderId]
  );
  if (!row) return fail("Order not found.");
  await logActivity(user, "updated delivery for", "order", row.code);
  refresh();
  return ok("Delivery details saved.");
}

/** Records a payment, advance or refund against an order (needs the payments permission). */
export async function recordOrderPayment(orderId: number, _: ActionResult, form: FormData): Promise<ActionResult> {
  const user = await checkPermission("payments");
  if (!user) return fail(DENIED);
  const kind = str(form.get("kind"));
  const method = str(form.get("method"));
  const amount = int(form.get("amount"));
  const reference = str(form.get("reference"), 120) || null;
  if (!["payment", "advance", "refund"].includes(kind)) return fail("Choose a payment type.");
  if (!["online", "cod", "eft", "cash", "card"].includes(method)) return fail("Choose a payment method.");
  if (!amount || amount <= 0) return fail("Enter an amount greater than zero.");

  try {
    const code = await transaction(async (client) => {
      const { rows: [o] } = await client.query<{ code: string; amount_paid: number }>(
        `select code, amount_paid from orders where id = $1 for update`,
        [orderId]
      );
      if (!o) throw new Error("NOT_FOUND");
      if (kind === "refund" && amount > o.amount_paid) throw new Error("REFUND_TOO_LARGE");
      await client.query(
        `insert into payments (order_id, kind, method, amount, reference, recorded_by) values ($1,$2,$3,$4,$5,$6)`,
        [orderId, kind, method, amount, reference, user.name]
      );
      await syncOrderPayment(client, orderId);
      await logActivity(user, kind === "refund" ? `refunded R${amount} on` : `recorded R${amount} ${kind} on`, "order", o.code, client);
      return o.code;
    });
    metric(kind === "refund" ? "bakery.payment.refunded" : "bakery.payment.recorded", amount, { method });
    refresh();
    return ok(`${kind === "refund" ? "Refund" : "Payment"} recorded on ${code}.`);
  } catch (e) {
    if (e instanceof Error && e.message === "REFUND_TOO_LARGE") return fail("A refund can't be more than the amount paid.");
    if (e instanceof Error && e.message === "NOT_FOUND") return fail("Order not found.");
    console.error(e);
    return fail("Couldn't record the payment.");
  }
}
