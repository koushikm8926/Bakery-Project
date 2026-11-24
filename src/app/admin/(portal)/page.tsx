import React, { Suspense } from "react";
import Link from "next/link";
import { AlertTriangle, Banknote, Cake, Clock, ShoppingBag, TrendingUp } from "lucide-react";
import { requirePermission } from "@/lib/session";
import { dailySales, dashboardStats, listOrders, lowStock, recentActivity, timeAgo } from "@/lib/admin/queries";
import { Card, EmptyState, PageHeader, PageSkeleton, StatCard, StatusBadge } from "@/components/admin/ui";
import { ColumnChart } from "@/components/admin/BarChart";
import { formatRand } from "@/lib/format";

export const metadata = { title: "Dashboard" };

export default function DashboardPage(props: { searchParams: Promise<{ denied?: string }> }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Dashboard {...props} />
    </Suspense>
  );
}

async function Dashboard({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const user = await requirePermission("dashboard");
  const { denied } = await searchParams;
  const [stats, sales, orders, activity, low] = await Promise.all([
    dashboardStats(),
    dailySales(14),
    listOrders(6),
    recentActivity(10),
    lowStock(),
  ]);
  const week = sales.slice(-7).reduce((s, d) => s + d.total, 0);

  return (
    <>
      <PageHeader
        title={`Good day, ${user.name.split(" ")[0]}`}
        description="Here's how the bakery is doing."
      />

      {denied && (
        <p role="alert" className="mb-6 text-sm font-semibold text-[#8B1E2D] bg-[#FBEDEE] border border-[#E8B9BF] rounded-xl px-4 py-2.5">
          Your role doesn&apos;t have access to that section.
        </p>
      )}

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <StatCard label="Total sales" value={formatRand(stats.sales_total)} hint={`${formatRand(stats.sales_month)} this month`} icon={TrendingUp} tone="burgundy" />
        <StatCard label="Orders" value={stats.orders_total} hint={`${stats.orders_today} today`} icon={ShoppingBag} tone="amber" />
        <StatCard label="Revenue collected" value={formatRand(stats.collected)} hint="Payments received, net of refunds" icon={Banknote} tone="green" />
        <StatCard label="Pending orders" value={stats.pending} hint={`${stats.custom_new} new custom cake requests`} icon={Clock} tone="brown" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6 mb-6">
        <Card
          title="Sales, last 14 days"
          className="xl:col-span-2"
          action={<span className="text-xs text-[#8C7A6B]">{formatRand(week)} in the last 7 days</span>}
        >
          <ColumnChart
            ariaLabel="Daily sales for the last 14 days"
            unit="rand"
            data={sales.map((d) => ({
              label: new Date(d.day).toLocaleDateString("en-ZA", { day: "numeric", month: "short" }),
              value: d.total,
              sublabel: `${d.orders} order${d.orders === 1 ? "" : "s"}`,
            }))}
          />
        </Card>

        <Card title="Low stock" action={<Link href="/admin/inventory" className="text-xs font-semibold text-[#8B1E2D] hover:underline">Inventory</Link>}>
          {low.length === 0 ? (
            <EmptyState title="All stocked up">No ingredients are below their alert level.</EmptyState>
          ) : (
            <ul className="space-y-2.5">
              {low.slice(0, 6).map((i) => (
                <li key={i.id} className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2 min-w-0">
                    <AlertTriangle className="w-4 h-4 text-[#8B1E2D] shrink-0" />
                    <span className="truncate text-[#2B170B]">{i.name}</span>
                  </span>
                  <span className="text-xs text-[#8B1E2D] font-semibold tabular-nums shrink-0">
                    {Number(i.stock)} / {Number(i.low_stock_threshold)} {i.unit}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        <Card title="Recent orders" className="xl:col-span-2" padded={false} action={<Link href="/admin/orders" className="text-xs font-semibold text-[#8B1E2D] hover:underline">All orders</Link>}>
          {orders.length === 0 ? (
            <EmptyState title="No orders yet">Orders placed on the shop will appear here.</EmptyState>
          ) : (
            <ul className="divide-y divide-[#F5EDE3]">
              {orders.map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/orders/${o.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-[#FFFBF5]">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#2B170B]">
                        {o.code} <span className="font-normal text-[#8C7A6B]">· {o.customer_name}</span>
                      </p>
                      <p className="text-xs text-[#8C7A6B]">
                        {o.item_count} item{o.item_count === 1 ? "" : "s"} · {timeAgo(o.created_at)}
                      </p>
                    </div>
                    <StatusBadge status={o.status} />
                    <span className="text-sm font-bold text-[#2B170B] tabular-nums w-20 text-right">{formatRand(o.total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Recent activity">
          {activity.length === 0 ? (
            <EmptyState title="Nothing yet" />
          ) : (
            <ol className="space-y-3">
              {activity.map((a) => (
                <li key={a.id} className="flex gap-3 text-sm">
                  <span className="mt-1.5 w-2 h-2 rounded-full bg-[#E58B23] shrink-0" aria-hidden />
                  <div className="min-w-0">
                    <p className="text-[#2B170B]">
                      <span className="font-semibold">{a.actor_name}</span> {a.action}
                      {a.entity_id && <span className="text-[#8C7A6B]"> {a.entity_id}</span>}
                    </p>
                    <p className="text-[11px] text-[#8C7A6B]">{timeAgo(a.created_at)}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}
          {stats.custom_new > 0 && (
            <Link
              href="/admin/custom-orders"
              className="mt-4 flex items-center gap-2 rounded-xl bg-[#FFF6E5] border border-[#FDE68A] px-3 py-2 text-xs font-semibold text-[#7A3E06] hover:bg-[#FFF0D4]"
            >
              <Cake className="w-4 h-4" />
              {stats.custom_new} custom cake request{stats.custom_new === 1 ? "" : "s"} waiting for a quote
            </Link>
          )}
        </Card>
      </div>
    </>
  );
}
