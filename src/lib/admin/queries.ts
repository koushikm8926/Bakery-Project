import "server-only";
import { query, queryOne } from "@/lib/db";

// Read helpers shared by several admin pages. All money values are whole Rand.

const TZ = "Africa/Johannesburg";

export type DailyPoint = { day: string; total: number; orders: number };

/** Sales per day (non-cancelled orders) for the last `days` days, zero-filled. */
export function dailySales(days: number): Promise<DailyPoint[]> {
  return query<DailyPoint>(
    `with d as (
       select generate_series((now() at time zone $2)::date - ($1::int - 1), (now() at time zone $2)::date, '1 day')::date as day
     )
     select to_char(d.day, 'YYYY-MM-DD') as day,
            coalesce(sum(o.total), 0)::int as total,
            count(o.id)::int as orders
       from d left join orders o
         on (o.created_at at time zone $2)::date = d.day and o.status <> 'cancelled'
      group by d.day order by d.day`,
    [days, TZ]
  );
}

export type DashboardStats = {
  sales_total: number;
  sales_month: number;
  orders_total: number;
  orders_today: number;
  collected: number;
  pending: number;
  custom_new: number;
};

export async function dashboardStats(): Promise<DashboardStats> {
  const row = await queryOne<DashboardStats>(
    `select
       (select coalesce(sum(total), 0) from orders where status <> 'cancelled')::int as sales_total,
       (select coalesce(sum(total), 0) from orders where status <> 'cancelled'
          and date_trunc('month', created_at at time zone $1) = date_trunc('month', now() at time zone $1))::int as sales_month,
       (select count(*) from orders)::int as orders_total,
       (select count(*) from orders where (created_at at time zone $1)::date = (now() at time zone $1)::date)::int as orders_today,
       (select coalesce(sum(case when kind = 'refund' then -amount else amount end), 0) from payments)::int as collected,
       (select count(*) from orders where status in ('pending', 'confirmed'))::int as pending,
       (select count(*) from custom_orders where status = 'new')::int as custom_new`,
    [TZ]
  );
  return row!;
}

export type OrderListRow = {
  id: number;
  code: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  total: number;
  status: string;
  payment_status: string;
  payment_method: string;
  delivery_date: string;
  delivery_slot: string;
  created_at: string;
  item_count: number;
};

export function listOrders(limit = 500, where = "true", params: unknown[] = []): Promise<OrderListRow[]> {
  return query<OrderListRow>(
    `select o.id, o.code, o.customer_name, o.customer_email, o.customer_phone, o.total, o.status,
            o.payment_status, o.payment_method, o.delivery_date::text, o.delivery_slot, o.created_at::text,
            (select coalesce(sum(quantity), 0) from order_items i where i.order_id = o.id)::int as item_count
       from orders o where ${where}
      order by o.created_at desc limit ${Number(limit)}`,
    params
  );
}

export type ActivityRow = { id: number; actor_name: string; action: string; entity: string; entity_id: string | null; created_at: string };

export function recentActivity(limit = 12): Promise<ActivityRow[]> {
  return query<ActivityRow>(
    `select id, actor_name, action, entity, entity_id, created_at::text from activity_log
      order by created_at desc limit $1`,
    [limit]
  );
}

export type IngredientRow = {
  id: number;
  name: string;
  unit: string;
  stock: string;
  low_stock_threshold: string;
  updated_at: string;
};

export function lowStock(): Promise<IngredientRow[]> {
  return query<IngredientRow>(
    `select id, name, unit, stock::text, low_stock_threshold::text, updated_at::text from ingredients
      where stock <= low_stock_threshold order by stock / nullif(low_stock_threshold, 0) nulls first, name`
  );
}

export function timeAgo(iso: string): string {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}
