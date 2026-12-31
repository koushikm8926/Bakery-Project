import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/session";
import { query, queryOne } from "@/lib/db";
import { can } from "@/lib/roles";
import { Card, DetailList, PageHeader, PageSkeleton, StatusBadge, inputCls, labelCls } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/admin/forms";
import { CUSTOM_STATUSES, formatDate, formatRand, humanize } from "@/lib/format";
import { recordCustomPayment, setCustomPrice, updateCustomOrder } from "../actions";

export const metadata = { title: "Custom cake" };

type Props = { params: Promise<{ id: string }> };

export default function CustomOrderPage(props: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <CustomOrderDetail {...props} />
    </Suspense>
  );
}

type CustomOrder = {
  id: number; code: string; customer_name: string; customer_email: string; customer_phone: string;
  occasion: string | null; shape: string | null; tiers: string | null; flavour: string | null; size: string | null;
  is_eggless: boolean; message: string | null; notes: string | null; reference_images: string[];
  delivery_date: string | null; estimate: number | null; quoted_price: number | null; amount_paid: number;
  status: string; admin_notes: string | null; created_at: string; user_id: string | null;
};

async function CustomOrderDetail({ params }: Props) {
  const user = await requirePermission("custom-orders");
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const c = await queryOne<CustomOrder>(
    `select *, delivery_date::text, created_at::text from custom_orders where id = $1`,
    [id]
  );
  if (!c) notFound();
  const payments = await query<{ id: number; kind: string; method: string; amount: number; created_at: string; recorded_by: string | null }>(
    `select id, kind, method, amount, created_at::text, recorded_by from payments where custom_order_id = $1 order by created_at desc`,
    [id]
  );
  const canPrice = can(user.role, "custom-orders:pricing");
  const canPay = can(user.role, "payments");
  const balance = (c.quoted_price ?? 0) - c.amount_paid;

  return (
    <>
      <PageHeader
        back={{ href: "/admin/custom-orders", label: "Custom cakes" }}
        title={`Custom cake ${c.code}`}
        description={`Requested ${formatDate(c.created_at, true)}`}
        actions={<StatusBadge status={c.status} />}
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6 items-start">
        <div className="xl:col-span-2 space-y-4 sm:space-y-6">
          <Card title="Reference images">
            {c.reference_images.length === 0 ? (
              <p className="text-sm text-[#8C7A6B]">The customer didn&apos;t upload any reference photos.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {c.reference_images.map((url, i) => (
                  <a key={url} href={url} target="_blank" rel="noreferrer" className="group block aspect-square rounded-xl overflow-hidden border border-[#F0E5D8] bg-[#FAF6EE]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt={`Reference ${i + 1}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </a>
                ))}
              </div>
            )}
          </Card>

          <Card title="Cake specification">
            <DetailList
              items={[
                ["Occasion", c.occasion],
                ["Shape", c.shape],
                ["Tiers", c.tiers],
                ["Flavour", c.flavour],
                ["Size", c.size],
                ["Dietary", (
                  <span key="d" className={`font-semibold ${c.is_eggless ? "text-emerald-700" : "text-[#8B1E2D]"}`}>
                    {c.is_eggless ? "Veg (eggless)" : "Non-veg (with egg)"}
                  </span>
                )],
                ["Message on cake", c.message],
                ["Design notes", c.notes ? <span key="n" className="whitespace-pre-line">{c.notes}</span> : null],
                ["Needed by", c.delivery_date ? formatDate(c.delivery_date) : "Not specified"],
              ]}
            />
          </Card>

          <Card title="Customer">
            <DetailList
              items={[
                ["Name", c.customer_name],
                ["Email", <a key="e" href={`mailto:${c.customer_email}`} className="text-[#8B1E2D] hover:underline">{c.customer_email}</a>],
                ["Phone", <a key="p" href={`tel:${c.customer_phone}`} className="text-[#8B1E2D] hover:underline">{c.customer_phone}</a>],
                ["Account", c.user_id ? "Registered" : "Guest"],
              ]}
            />
          </Card>
        </div>

        <div className="space-y-4 sm:space-y-6">
          <Card title="Pricing">
            <DetailList
              items={[
                ["Website estimate", c.estimate ? formatRand(c.estimate) : "—"],
                ["Quoted price", c.quoted_price ? <strong key="q">{formatRand(c.quoted_price)}</strong> : "Not quoted yet"],
                ["Paid", formatRand(c.amount_paid)],
                ...(c.quoted_price ? [["Balance", <strong key="b" className={balance > 0 ? "text-[#8B1E2D]" : "text-emerald-700"}>{formatRand(Math.max(0, balance))}</strong>] as [string, React.ReactNode]] : []),
              ]}
            />
            {canPrice && (
              <ActionForm action={setCustomPrice.bind(null, c.id)} className="mt-4 pt-4 border-t border-[#F5EDE3] space-y-2">
                <label className="block space-y-1">
                  <span className={labelCls}>Custom price (R)</span>
                  <input name="quoted_price" type="number" min={1} step={1} required defaultValue={c.quoted_price ?? c.estimate ?? undefined} className={inputCls} />
                </label>
                <SubmitButton className="w-full">{c.quoted_price ? "Update price" : "Set price & mark quoted"}</SubmitButton>
              </ActionForm>
            )}
          </Card>

          <Card title="Status & notes">
            <ActionForm action={updateCustomOrder.bind(null, c.id)} className="space-y-3">
              <label className="block space-y-1">
                <span className={labelCls}>Status</span>
                <select key={c.status} name="status" defaultValue={c.status} className={inputCls}>
                  {CUSTOM_STATUSES.map((s) => (
                    <option key={s} value={s}>{humanize(s)}</option>
                  ))}
                </select>
              </label>
              <label className="block space-y-1">
                <span className={labelCls}>Delivery date</span>
                <input type="date" name="delivery_date" defaultValue={c.delivery_date ?? ""} className={inputCls} />
              </label>
              <label className="block space-y-1">
                <span className={labelCls}>Internal notes</span>
                <textarea name="admin_notes" rows={4} defaultValue={c.admin_notes ?? ""} placeholder="Called customer, agreed on gold leaf…" className={inputCls} />
              </label>
              <SubmitButton variant="secondary" className="w-full">Save</SubmitButton>
            </ActionForm>
          </Card>

          {canPay && (
            <Card title="Payments">
              {payments.length > 0 && (
                <ul className="mb-4 space-y-2">
                  {payments.map((p) => (
                    <li key={p.id} className="flex justify-between text-xs">
                      <span>
                        <span className="font-semibold text-[#2B170B]">{humanize(p.kind)}</span> · {p.method.toUpperCase()} ·{" "}
                        <span className="text-[#8C7A6B]">{formatDate(p.created_at)}</span>
                      </span>
                      <span className={`font-semibold ${p.kind === "refund" ? "text-[#8B1E2D]" : "text-emerald-700"}`}>
                        {p.kind === "refund" ? "−" : "+"}{formatRand(p.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <ActionForm action={recordCustomPayment.bind(null, c.id)} className="space-y-3" resetOnSuccess>
                <div className="grid grid-cols-2 gap-3">
                  <select name="kind" defaultValue="advance" className={inputCls} aria-label="Type">
                    <option value="advance">Advance</option>
                    <option value="payment">Payment</option>
                    <option value="refund">Refund</option>
                  </select>
                  <select name="method" defaultValue="eft" className={inputCls} aria-label="Method">
                    <option value="eft">EFT</option>
                    <option value="online">Online</option>
                    <option value="card">Card machine</option>
                    <option value="cash">Cash</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input name="amount" type="number" min={1} step={1} required placeholder="Amount (R)" className={inputCls} aria-label="Amount in Rand" />
                  <input name="reference" placeholder="Reference" className={inputCls} aria-label="Reference" />
                </div>
                <SubmitButton variant="secondary" className="w-full">Record</SubmitButton>
              </ActionForm>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
