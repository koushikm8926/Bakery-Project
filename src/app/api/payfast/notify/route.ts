import { metric } from "@vercel/functions";
import { transaction } from "@/lib/db";
import { logActivity, syncOrderPayment } from "@/lib/activity";
import { verifyNotification } from "@/lib/payfast";

const reply = (status: number, message: string) => new Response(message, { status });

/**
 * Payfast calls this after a payment. It is the only place a card payment is
 * recorded: the customer's return to the site proves nothing. Any response
 * other than 200 makes Payfast send the notification again later.
 */
export async function POST(request: Request) {
  const body = await request.text();
  if (body.length > 20_000) return reply(413, "Too large");

  try {
    const check = await verifyNotification(body, request.headers.get("x-real-ip"));
    if (!check.ok) {
      console.error("Payfast notification rejected:", check.reason);
      metric("bakery.payfast.notification", 1, { outcome: check.reason });
      return reply(check.reason === "not_configured" ? 503 : 400, "Rejected");
    }

    const { data } = check;
    if (data.get("payment_status") !== "COMPLETE") {
      metric("bakery.payfast.notification", 1, { outcome: "not_complete" });
      return reply(200, "OK");
    }

    const paymentId = data.get("pf_payment_id");
    const code = `#${data.get("m_payment_id") ?? ""}`;
    const gross = Number(data.get("amount_gross"));
    if (!paymentId) return reply(400, "Missing payment id");

    const outcome = await transaction(async (client) => {
      const { rows: [order] } = await client.query<{ id: number; total: number }>(
        `select id, total from orders where code = $1 for update`,
        [code]
      );
      if (!order) return "unknown_order";
      if (!(Math.abs(gross - order.total) < 0.01)) return "amount_mismatch";

      // Payfast can send the same notification more than once.
      const { rowCount } = await client.query(
        `insert into payments (order_id, kind, method, amount, reference, recorded_by, payfast_payment_id)
         values ($1, 'payment', 'online', $2, $3, 'Payfast', $3)
         on conflict (payfast_payment_id) do nothing`,
        [order.id, order.total, paymentId]
      );
      if (!rowCount) return "duplicate";
      await syncOrderPayment(client, order.id);
      await logActivity({ name: "Payfast" }, `received R${order.total} payment on`, "order", code, client);
      return "recorded";
    });

    metric("bakery.payfast.notification", 1, { outcome });
    if (outcome === "unknown_order" || outcome === "amount_mismatch") {
      // Genuine money we can't match to an order: someone has to look at it.
      console.error(`Payfast payment ${paymentId} needs checking by hand: ${outcome} (${code})`);
      return reply(400, "Rejected");
    }
    return reply(200, "OK");
  } catch (err) {
    console.error("Payfast notification failed", err);
    metric("bakery.payfast.notification", 1, { outcome: "error" });
    return reply(500, "Error");
  }
}
