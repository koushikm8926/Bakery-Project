import React, { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/session";
import { query, queryOne } from "@/lib/db";
import { can } from "@/lib/roles";
import { getStoreSettings } from "@/lib/catalog";
import { Card, DetailList, PageHeader, PageSkeleton, StatusBadge, inputCls, labelCls } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/admin/forms";
import { ORDER_STATUSES, formatDate, formatRand, humanize } from "@/lib/format";
import { recordOrderPayment, updateOrderDelivery, updateOrderStatus } from "../actions";

export const metadata = { title: "Order" };

type Props = { params: Promise<{ id: string }> };

export default function OrderPage(props: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <OrderDetail {...props} />
    </Suspense>
  );
}

const PAYMENT_LABELS: Record<string, string> = { cod: "Cash on delivery", eft: "EFT / bank transfer", online: "Card (Payfast)" };

async function OrderDetail({ params }: Props) {
  const user = await requirePermission("orders");
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const order = await queryOne<{
    id: number; code: string; user_id: string | null; customer_name: string; customer_email: string;
    customer_phone: string; address: string; delivery_date: string; delivery_slot: string; notes: string | null;
    subtotal: number; delivery_charge: number; discount: number; total: number; coupon_code: string | null;
    status: string; payment_method: string; payment_status: string; amount_paid: number; created_at: string;
  }>(`select *, delivery_date::text, created_at::text from orders where id = $1`, [id]);
  if (!order) notFound();

  const [items, payments, settings] = await Promise.all([
    query<{ id: number; name: string; image: string | null; size: string | null; is_eggless: boolean; unit_price: number; quantity: number; product_id: string | null }>(
      `select id, name, image, size, is_eggless, unit_price, quantity, product_id from order_items where order_id = $1 order by id`,
      [id]
    ),
    query<{ id: number; kind: string; method: string; amount: number; reference: string | null; recorded_by: string | null; created_at: string }>(
      `select id, kind, method, amount, reference, recorded_by, created_at::text from payments where order_id = $1 order by created_at desc`,
      [id]
    ),
    getStoreSettings(),
  ]);
  const balance = order.total - order.amount_paid;
  const canPay = can(user.role, "payments");

  return (
    <>
      <PageHeader
        back={{ href: "/admin/orders", label: "All orders" }}
        title={`Order ${order.code}`}
        description={`Placed ${formatDate(order.created_at, true)}`}
        actions={
          <>
            <StatusBadge status={order.status} />
            <StatusBadge status={order.payment_status} />
          </>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        <div className="xl:col-span-2 space-y-4 sm:space-y-6">
          <Card title="Items" padded={false}>
            <ul className="divide-y divide-[#F5EDE3]">
              {items.map((i) => (
                <li key={i.id} className="flex items-center gap-3 px-5 py-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={i.image || "/images/products/hero-cake.jpg"} alt="" className="w-12 h-12 rounded-xl object-cover border border-[#F0E5D8]" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#2B170B] truncate">{i.name}</p>
                    <p className="text-xs text-[#8C7A6B] flex flex-wrap items-center gap-1.5">
                      {i.size && i.size !== "Standard" && <span>{i.size} ·</span>}
                      <span className={`inline-flex items-center gap-1 font-semibold ${i.is_eggless ? "text-emerald-700" : "text-[#8B1E2D]"}`}>
                        <span className={`w-2 h-2 rounded-full ${i.is_eggless ? "bg-emerald-600" : "bg-[#8B1E2D]"}`} />
                        {i.is_eggless ? "Veg (eggless)" : "Non-veg (with egg)"}
                      </span>
                      <span>· {i.quantity} × {formatRand(i.unit_price)}</span>
                    </p>
                  </div>
                  <span className="text-sm font-semibold tabular-nums">{formatRand(i.unit_price * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="px-5 py-4 border-t border-[#F5EDE3] text-sm space-y-1.5">
              <Row label="Subtotal" value={formatRand(order.subtotal)} />
              <Row label="Delivery" value={order.delivery_charge ? formatRand(order.delivery_charge) : "Free"} />
              {order.discount > 0 && <Row label={`Discount${order.coupon_code ? ` (${order.coupon_code})` : ""}`} value={`−${formatRand(order.discount)}`} />}
              <Row label="Total" value={formatRand(order.total)} strong />
            </div>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            <Card title="Customer" action={<Link href={`/admin/customers/${encodeURIComponent(order.customer_email)}`} className="text-xs font-semibold text-[#8B1E2D] hover:underline">Profile</Link>}>
              <DetailList
                items={[
                  ["Name", order.customer_name],
                  ["Email", <a key="e" href={`mailto:${order.customer_email}`} className="text-[#8B1E2D] hover:underline">{order.customer_email}</a>],
                  ["Phone", <a key="p" href={`tel:${order.customer_phone}`} className="text-[#8B1E2D] hover:underline">{order.customer_phone}</a>],
                  ["Account", order.user_id ? "Registered" : "Guest checkout"],
                  ["Notes", order.notes],
                ]}
              />
            </Card>

            <Card title="Delivery">
              <ActionForm action={updateOrderDelivery.bind(null, order.id)} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <label className="space-y-1">
                    <span className={labelCls}>Date</span>
                    <input type="date" name="delivery_date" defaultValue={order.delivery_date} required className={inputCls} />
                  </label>
                  <label className="space-y-1">
                    <span className={labelCls}>Slot</span>
                    <select name="delivery_slot" defaultValue={order.delivery_slot} className={inputCls}>
                      {[...new Set([order.delivery_slot, ...settings.delivery.slots])].map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <label className="block space-y-1">
                  <span className={labelCls}>Address</span>
                  <textarea name="address" rows={3} defaultValue={order.address} required className={inputCls} />
                </label>
                <SubmitButton variant="secondary">Save delivery</SubmitButton>
              </ActionForm>
            </Card>
          </div>
        </div>

        <div className="space-y-4 sm:space-y-6">
          <Card title="Order status">
            <ActionForm action={updateOrderStatus.bind(null, order.id)} className="space-y-3">
              <select key={order.status} name="status" defaultValue={order.status} className={inputCls} aria-label="Order status">
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>{humanize(s)}</option>
                ))}
              </select>
              <SubmitButton className="w-full">Update status</SubmitButton>
            </ActionForm>
          </Card>

          <Card title="Payment">
            <DetailList
              items={[
                ["Method", PAYMENT_LABELS[order.payment_method] ?? order.payment_method],
                ["Status", <StatusBadge key="s" status={order.payment_status} />],
                ["Paid", formatRand(order.amount_paid)],
                ["Balance due", <strong key="b" className={balance > 0 ? "text-[#8B1E2D]" : "text-emerald-700"}>{formatRand(Math.max(0, balance))}</strong>],
              ]}
            />

            {payments.length > 0 && (
              <ul className="mt-4 pt-4 border-t border-[#F5EDE3] space-y-2">
                {payments.map((p) => (
                  <li key={p.id} className="flex items-start justify-between gap-3 text-xs">
                    <div>
                      <p className="font-semibold text-[#2B170B]">
                        {humanize(p.kind)} · {p.method.toUpperCase()}
                      </p>
                      <p className="text-[#8C7A6B]">
                        {formatDate(p.created_at, true)}
                        {p.recorded_by && ` · ${p.recorded_by}`}
                        {p.reference && ` · Ref ${p.reference}`}
                      </p>
                    </div>
                    <span className={`font-semibold tabular-nums ${p.kind === "refund" ? "text-[#8B1E2D]" : "text-emerald-700"}`}>
                      {p.kind === "refund" ? "−" : "+"}
                      {formatRand(p.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {canPay && (
              <ActionForm action={recordOrderPayment.bind(null, order.id)} className="mt-4 pt-4 border-t border-[#F5EDE3] space-y-3" resetOnSuccess>
                <p className="text-xs font-bold uppercase tracking-wider text-[#8C7A6B]">Record payment</p>
                <div className="grid grid-cols-2 gap-3">
                  <select name="kind" defaultValue="payment" className={inputCls} aria-label="Type">
                    <option value="payment">Payment</option>
                    <option value="advance">Advance</option>
                    <option value="refund">Refund</option>
                  </select>
                  <select name="method" defaultValue={order.payment_method} className={inputCls} aria-label="Method">
                    <option value="cod">Cash on delivery</option>
                    <option value="eft">EFT</option>
                    <option value="online">Online</option>
                    <option value="card">Card machine</option>
                    <option value="cash">Cash</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input key={balance} name="amount" type="number" min={1} step={1} required defaultValue={balance > 0 ? balance : undefined} placeholder="Amount (R)" className={inputCls} aria-label="Amount in Rand" />
                  <input name="reference" placeholder="Reference" className={inputCls} aria-label="Reference" />
                </div>
                <SubmitButton variant="secondary" className="w-full">Record</SubmitButton>
              </ActionForm>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between ${strong ? "pt-1.5 border-t border-[#F5EDE3] font-bold text-[#2B170B]" : "text-[#5C4535]"}`}>
      <span>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}
