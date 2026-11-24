import React, { Suspense } from "react";
import Link from "next/link";
import { Receipt, ShoppingBag, TrendingUp, XCircle } from "lucide-react";
import { requirePermission } from "@/lib/session";
import { query, queryOne } from "@/lib/db";
import { dailySales } from "@/lib/admin/queries";
import { Card, PageHeader, PageSkeleton, StatCard } from "@/components/admin/ui";
import { ColumnChart, RankBars } from "@/components/admin/BarChart";
import { formatRand, humanize } from "@/lib/format";

export const metadata = { title: "Reports" };

const PERIODS = [7, 30, 90] as const;
type Props = { searchParams: Promise<{ days?: string }> };

export default function ReportsPage(props: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Reports {...props} />
    </Suspense>
  );
}

async function Reports({ searchParams }: Props) {
  await requirePermission("reports");
  const requested = Number((await searchParams).days);
  const days = (PERIODS as readonly number[]).includes(requested) ? requested : 30;
  const since = `now() - interval '${days} days'`;

  const [daily, kpi, byStatus, topProducts, byCategory, byMethod, eggSplit] = await Promise.all([
    dailySales(days),
    queryOne<{ revenue: number; orders: number; cancelled: number; items: number }>(
      `select coalesce(sum(total) filter (where status <> 'cancelled'), 0)::int as revenue,
              count(*) filter (where status <> 'cancelled')::int as orders,
              count(*) filter (where status = 'cancelled')::int as cancelled,
              (select coalesce(sum(i.quantity), 0) from order_items i join orders o2 on o2.id = i.order_id
                where o2.created_at >= ${since} and o2.status <> 'cancelled')::int as items
         from orders where created_at >= ${since}`
    ),
    query<{ status: string; n: number }>(
      `select status, count(*)::int as n from orders where created_at >= ${since} group by status order by n desc`
    ),
    query<{ name: string; revenue: number; qty: number }>(
      `select i.name, sum(i.unit_price * i.quantity)::int as revenue, sum(i.quantity)::int as qty
         from order_items i join orders o on o.id = i.order_id
        where o.created_at >= ${since} and o.status <> 'cancelled'
        group by i.name order by revenue desc limit 8`
    ),
    query<{ name: string; revenue: number }>(
      `select coalesce(c.name, 'Removed products') as name, sum(i.unit_price * i.quantity)::int as revenue
         from order_items i join orders o on o.id = i.order_id
         left join products p on p.id = i.product_id left join categories c on c.id = p.category_id
        where o.created_at >= ${since} and o.status <> 'cancelled'
        group by 1 order by revenue desc`
    ),
    query<{ method: string; n: number; revenue: number }>(
      `select payment_method as method, count(*)::int as n, sum(total)::int as revenue
         from orders where created_at >= ${since} and status <> 'cancelled' group by 1 order by n desc`
    ),
    query<{ veg: boolean; qty: number }>(
      `select i.is_eggless as veg, sum(i.quantity)::int as qty
         from order_items i join orders o on o.id = i.order_id
        where o.created_at >= ${since} and o.status <> 'cancelled' group by 1`
    ),
  ]);
  const k = kpi!;
  const totalOrders = k.orders + k.cancelled;
  const METHOD: Record<string, string> = { cod: "Cash on delivery", eft: "EFT", online: "Card / online" };
  const veg = eggSplit.find((e) => e.veg)?.qty ?? 0;
  const nonVeg = eggSplit.find((e) => !e.veg)?.qty ?? 0;

  return (
    <>
      <PageHeader
        title="Reports"
        description={`Sales and orders for the last ${days} days`}
        actions={
          <div role="group" aria-label="Period" className="inline-flex rounded-xl border border-[#E8DCCF] bg-white p-1">
            {PERIODS.map((p) => (
              <Link
                key={p}
                href={`/admin/reports?days=${p}`}
                aria-current={p === days ? "true" : undefined}
                className={`px-3 py-1.5 rounded-lg text-sm font-semibold ${p === days ? "bg-[#3A1407] text-white" : "text-[#5C4535] hover:bg-[#FAF6EE]"}`}
              >
                {p} days
              </Link>
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <StatCard label="Revenue" value={formatRand(k.revenue)} hint="Excludes cancelled orders" icon={TrendingUp} tone="burgundy" />
        <StatCard label="Orders" value={k.orders} hint={`${k.items} items sold`} icon={ShoppingBag} tone="amber" />
        <StatCard label="Average order" value={k.orders ? formatRand(k.revenue / k.orders) : "—"} icon={Receipt} tone="green" />
        <StatCard
          label="Cancellation rate"
          value={totalOrders ? `${Math.round((k.cancelled / totalOrders) * 100)}%` : "—"}
          hint={`${k.cancelled} cancelled`}
          icon={XCircle}
          tone="brown"
        />
      </div>

      <Card title="Daily sales" className="mb-6">
        <ColumnChart
          ariaLabel={`Daily sales for the last ${days} days`}
          unit="rand"
          data={daily.map((d) => ({
            label: new Date(d.day).toLocaleDateString("en-ZA", { day: "numeric", month: "short" }),
            value: d.total,
            sublabel: `${d.orders} order${d.orders === 1 ? "" : "s"}`,
          }))}
        />
        <details className="mt-3">
          <summary className="cursor-pointer text-xs font-semibold text-[#8B1E2D]">Show as table</summary>
          <div className="mt-2 max-h-64 overflow-y-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-left text-[#8C7A6B]"><th className="py-1">Date</th><th className="py-1 text-right">Orders</th><th className="py-1 text-right">Sales</th></tr>
              </thead>
              <tbody className="divide-y divide-[#F5EDE3]">
                {[...daily].reverse().map((d) => (
                  <tr key={d.day}><td className="py-1">{d.day}</td><td className="py-1 text-right tabular-nums">{d.orders}</td><td className="py-1 text-right tabular-nums">{formatRand(d.total)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <Card title="Top products by revenue">
          <RankBars data={topProducts.map((p) => ({ label: `${p.name} (${p.qty} sold)`, value: p.revenue }))} unit="rand" />
        </Card>
        <Card title="Revenue by category">
          <RankBars data={byCategory.map((c) => ({ label: c.name, value: c.revenue }))} unit="rand" />
        </Card>
        <Card title="Orders by status">
          <RankBars data={byStatus.map((s) => ({ label: humanize(s.status), value: s.n }))} />
        </Card>
        <Card title="Payment methods">
          <RankBars data={byMethod.map((m) => ({ label: `${METHOD[m.method] ?? m.method} · ${formatRand(m.revenue)}`, value: m.n }))} unit="orders" />
          <div className="mt-5 pt-4 border-t border-[#F5EDE3]">
            <p className="text-xs font-bold uppercase tracking-wider text-[#8C7A6B] mb-2">Veg vs non-veg items</p>
            <RankBars
              data={[
                { label: "Veg (eggless)", value: veg },
                { label: "Non-veg (with egg)", value: nonVeg },
              ]}
              unit="items"
            />
          </div>
        </Card>
      </div>
    </>
  );
}
