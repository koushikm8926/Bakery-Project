import React, { Suspense } from "react";
import Link from "next/link";
import { Banknote, CreditCard, HandCoins, Undo2 } from "lucide-react";
import { requirePermission } from "@/lib/session";
import { query, queryOne } from "@/lib/db";
import { Card, EmptyState, PageHeader, PageSkeleton, StatCard, StatusBadge } from "@/components/admin/ui";
import { RankBars } from "@/components/admin/BarChart";
import { formatDate, formatRand } from "@/lib/format";
import { PaymentsTable, type PaymentRow } from "./PaymentsTable";

export const metadata = { title: "Payments" };

export default function PaymentsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Payments />
    </Suspense>
  );
}

async function Payments() {
  await requirePermission("payments");
  const [totals, byMethod, rows, outstanding] = await Promise.all([
    queryOne<{ received: number; advances: number; refunds: number; owed: number; online: number; cod: number }>(
      `select
         coalesce(sum(amount) filter (where kind <> 'refund'), 0)::int as received,
         coalesce(sum(amount) filter (where kind = 'advance'), 0)::int as advances,
         coalesce(sum(amount) filter (where kind = 'refund'), 0)::int as refunds,
         (select coalesce(sum(total - amount_paid), 0) from orders
            where status <> 'cancelled' and payment_status in ('unpaid', 'partially_paid'))::int as owed,
         coalesce(sum(amount) filter (where kind <> 'refund' and method = 'online'), 0)::int as online,
         coalesce(sum(amount) filter (where kind <> 'refund' and method = 'cod'), 0)::int as cod
       from payments`
    ),
    query<{ method: string; total: number }>(
      `select method, sum(case when kind = 'refund' then -amount else amount end)::int as total
         from payments group by method order by total desc`
    ),
    query<PaymentRow>(
      `select p.id, p.kind, p.method, p.amount, p.reference, p.recorded_by, p.created_at::text,
              p.order_id, p.custom_order_id,
              coalesce(o.code, c.code) as code, coalesce(o.customer_name, c.customer_name) as customer_name
         from payments p
         left join orders o on o.id = p.order_id
         left join custom_orders c on c.id = p.custom_order_id
        order by p.created_at desc limit 2000`
    ),
    query<{ id: number; code: string; customer_name: string; payment_method: string; payment_status: string; total: number; amount_paid: number; delivery_date: string }>(
      `select id, code, customer_name, payment_method, payment_status, total, amount_paid, delivery_date::text
         from orders where status <> 'cancelled' and payment_status in ('unpaid', 'partially_paid')
        order by delivery_date limit 25`
    ),
  ]);
  const t = totals!;
  const LABEL: Record<string, string> = { online: "Online", cod: "Cash on delivery", eft: "EFT", cash: "Cash", card: "Card machine" };

  return (
    <>
      <PageHeader title="Payments" description="Online, cash on delivery, EFT, advances and refunds." />

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <StatCard label="Received" value={formatRand(t.received - t.refunds)} hint={`${formatRand(t.received)} in, ${formatRand(t.refunds)} refunded`} icon={Banknote} tone="green" />
        <StatCard label="Online & cash on delivery" value={formatRand(t.online + t.cod)} hint={`${formatRand(t.online)} online · ${formatRand(t.cod)} COD`} icon={CreditCard} tone="amber" />
        <StatCard label="Advances" value={formatRand(t.advances)} hint="Deposits on orders and custom cakes" icon={HandCoins} tone="brown" />
        <StatCard label="Outstanding" value={formatRand(t.owed)} hint={`Refunds to date: ${formatRand(t.refunds)}`} icon={Undo2} tone="burgundy" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6 mb-6">
        <Card title="Awaiting payment" className="xl:col-span-2" padded={false}>
          {outstanding.length === 0 ? (
            <EmptyState title="Nothing outstanding">Every active order is fully paid.</EmptyState>
          ) : (
            <ul className="divide-y divide-[#F5EDE3]">
              {outstanding.map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/orders/${o.id}`} className="flex flex-wrap items-center gap-3 px-5 py-3 hover:bg-[#FFFBF5]">
                    <span className="font-semibold text-[#2B170B] w-24">{o.code}</span>
                    <span className="text-sm text-[#8C7A6B] flex-1 min-w-32">
                      {o.customer_name} · {LABEL[o.payment_method] ?? o.payment_method} · due {formatDate(o.delivery_date)}
                    </span>
                    <StatusBadge status={o.payment_status} />
                    <span className="text-sm font-semibold tabular-nums text-[#8B1E2D] w-24 text-right">{formatRand(o.total - o.amount_paid)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Net received by method">
          <RankBars data={byMethod.map((m) => ({ label: LABEL[m.method] ?? m.method, value: m.total }))} unit="rand" />
        </Card>
      </div>

      <h2 className="font-serif text-lg font-bold text-[#2B170B] mb-3">Ledger</h2>
      <PaymentsTable rows={rows} />
    </>
  );
}
