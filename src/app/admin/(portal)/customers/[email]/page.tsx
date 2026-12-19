import React, { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/session";
import { query, queryOne } from "@/lib/db";
import { listOrders } from "@/lib/admin/queries";
import { Card, DetailList, EmptyState, PageHeader, PageSkeleton, StatusBadge } from "@/components/admin/ui";
import { formatDate, formatRand } from "@/lib/format";

export const metadata = { title: "Customer" };

type Props = { params: Promise<{ email: string }> };

export default function CustomerPage(props: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Customer {...props} />
    </Suspense>
  );
}

async function Customer({ params }: Props) {
  await requirePermission("customers");
  const email = decodeURIComponent((await params).email).toLowerCase();

  const [account, orders, custom] = await Promise.all([
    queryOne<{ name: string; phone: string | null; role: string; createdAt: string }>(
      `select name, phone, role, "createdAt"::text as "createdAt" from "user" where lower(email) = $1`,
      [email]
    ),
    listOrders(200, "lower(o.customer_email) = $1", [email]),
    query<{ id: number; code: string; occasion: string | null; status: string; quoted_price: number | null; created_at: string }>(
      `select id, code, occasion, status, quoted_price, created_at::text from custom_orders
        where lower(customer_email) = $1 order by created_at desc`,
      [email]
    ),
  ]);
  if (!account && orders.length === 0 && custom.length === 0) notFound();

  const name = account?.name ?? orders[0]?.customer_name ?? custom[0]?.code;
  const phone = account?.phone ?? orders[0]?.customer_phone;
  const live = orders.filter((o) => o.status !== "cancelled");
  const spent = live.reduce((s, o) => s + o.total, 0);

  return (
    <>
      <PageHeader back={{ href: "/admin/customers", label: "Customers" }} title={name ?? email} description={email} />
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6 items-start">
        <Card title="Profile">
          <DetailList
            items={[
              ["Email", <a key="e" href={`mailto:${email}`} className="text-[#8B1E2D] hover:underline">{email}</a>],
              ["Phone", phone ? <a key="p" href={`tel:${phone}`} className="text-[#8B1E2D] hover:underline">{phone}</a> : null],
              ["Account", account ? `Registered ${formatDate(account.createdAt)}` : "Guest checkout only"],
              ["Orders", String(orders.length)],
              ["Total spent", formatRand(spent)],
              ["Average order", live.length ? formatRand(spent / live.length) : "—"],
              ["Custom cakes", String(custom.length)],
            ]}
          />
        </Card>

        <div className="xl:col-span-2 space-y-4 sm:space-y-6">
          <Card title="Order history" padded={false}>
            {orders.length === 0 ? (
              <EmptyState title="No orders yet" />
            ) : (
              <ul className="divide-y divide-[#F5EDE3]">
                {orders.map((o) => (
                  <li key={o.id}>
                    <Link href={`/admin/orders/${o.id}`} className="flex flex-wrap items-center gap-3 px-5 py-3 hover:bg-[#FFFBF5]">
                      <span className="font-semibold text-[#2B170B] w-24">{o.code}</span>
                      <span className="text-sm text-[#8C7A6B] flex-1 min-w-32">
                        {formatDate(o.created_at)} · {o.item_count} item{o.item_count === 1 ? "" : "s"}
                      </span>
                      <StatusBadge status={o.status} />
                      <StatusBadge status={o.payment_status} />
                      <span className="text-sm font-semibold tabular-nums w-20 text-right">{formatRand(o.total)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {custom.length > 0 && (
            <Card title="Custom cake requests" padded={false}>
              <ul className="divide-y divide-[#F5EDE3]">
                {custom.map((c) => (
                  <li key={c.id}>
                    <Link href={`/admin/custom-orders/${c.id}`} className="flex flex-wrap items-center gap-3 px-5 py-3 hover:bg-[#FFFBF5]">
                      <span className="font-semibold text-[#2B170B] w-24">{c.code}</span>
                      <span className="text-sm text-[#8C7A6B] flex-1 min-w-32">{c.occasion} · {formatDate(c.created_at)}</span>
                      <StatusBadge status={c.status} />
                      <span className="text-sm font-semibold tabular-nums w-20 text-right">{c.quoted_price ? formatRand(c.quoted_price) : "—"}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
