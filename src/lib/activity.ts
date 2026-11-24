import "server-only";
import type { PoolClient } from "pg";
import { query } from "@/lib/db";

/** Records an entry for the dashboard's recent-activity feed. Never throws. */
export async function logActivity(
  actor: { id?: string | null; name: string },
  action: string,
  entity: string,
  entityId?: string | number | null,
  client?: PoolClient
) {
  const sql = `insert into activity_log (actor_id, actor_name, action, entity, entity_id)
               values ($1, $2, $3, $4, $5)`;
  const params = [actor.id ?? null, actor.name, action, entity, entityId == null ? null : String(entityId)];
  try {
    if (client) await client.query(sql, params);
    else await query(sql, params);
  } catch (err) {
    console.error("activity log failed", err);
  }
}

/** Recomputes amount_paid / payment_status for an order from the payments ledger. */
export async function syncOrderPayment(client: PoolClient, orderId: number) {
  await client.query(
    `with t as (
       select coalesce(sum(case when kind <> 'refund' then amount end), 0) as paid,
              coalesce(sum(case when kind = 'refund' then amount end), 0) as refunded
         from payments where order_id = $1
     )
     update orders o set
       amount_paid = t.paid - t.refunded,
       payment_status = case
         when t.refunded > 0 and t.paid - t.refunded <= 0 then 'refunded'
         when t.refunded > 0 then 'partially_refunded'
         when t.paid >= o.total then 'paid'
         when t.paid > 0 then 'partially_paid'
         else 'unpaid' end,
       updated_at = now()
     from t where o.id = $1`,
    [orderId]
  );
}

export async function syncCustomOrderPayment(client: PoolClient, customOrderId: number) {
  await client.query(
    `update custom_orders set
       amount_paid = (select coalesce(sum(case when kind = 'refund' then -amount else amount end), 0)
                        from payments where custom_order_id = $1),
       updated_at = now()
     where id = $1`,
    [customOrderId]
  );
}
