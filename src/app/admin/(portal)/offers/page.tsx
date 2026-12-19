import React, { Suspense } from "react";
import { Pause, Play, Trash2 } from "lucide-react";
import { requirePermission } from "@/lib/session";
import { query } from "@/lib/db";
import type { Banner } from "@/lib/catalog";
import { Card, PageHeader, PageSkeleton, StatusBadge, inputCls, labelCls } from "@/components/admin/ui";
import { ActionForm, ConfirmButton, SubmitButton } from "@/components/admin/forms";
import { formatDate, formatRand, isoDay } from "@/lib/format";
import { BannerForm } from "./BannerForm";
import { deleteBanner, deleteCoupon, saveBanner, saveCoupon, toggleCoupon } from "./actions";

export const metadata = { title: "Offers" };

export default function OffersPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Offers />
    </Suspense>
  );
}

type Coupon = { code: string; type: string; value: number; min_subtotal: number; max_uses: number | null; used_count: number; expires_at: string | null; active: boolean };

async function Offers() {
  await requirePermission("offers");
  const [coupons, banners] = await Promise.all([
    query<Coupon>(`select code, type, value, min_subtotal, max_uses, used_count, expires_at::text, active from coupons order by active desc, created_at desc`),
    query<Banner & { active: boolean; sort: number }>(`select * from banners order by sort, id`),
  ]);
  const today = isoDay();

  return (
    <>
      <PageHeader title="Offers" description="Discount coupons and home page promotional banners." />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6 items-start mb-8">
        <Card title="Coupons" className="xl:col-span-2" padded={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#FBF7F1] text-left text-[11px] uppercase tracking-wider text-[#8C7A6B]">
                  <th className="px-5 py-2.5">Code</th>
                  <th className="px-3 py-2.5">Discount</th>
                  <th className="px-3 py-2.5 hidden md:table-cell">Rules</th>
                  <th className="px-3 py-2.5">Used</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-5 py-2.5"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5EDE3]">
                {coupons.map((c) => {
                  const expired = !!c.expires_at && c.expires_at < today;
                  const used = c.max_uses != null && c.used_count >= c.max_uses;
                  const state = !c.active ? "inactive" : expired || used ? "cancelled" : "active";
                  return (
                    <tr key={c.code}>
                      <td className="px-5 py-3 font-mono font-semibold text-[#2B170B]">{c.code}</td>
                      <td className="px-3 py-3">{c.type === "percent" ? `${c.value}%` : formatRand(c.value)}</td>
                      <td className="px-3 py-3 text-xs text-[#8C7A6B] hidden md:table-cell">
                        {c.min_subtotal > 0 ? `Min ${formatRand(c.min_subtotal)}` : "No minimum"}
                        {c.expires_at && ` · until ${formatDate(c.expires_at)}`}
                      </td>
                      <td className="px-3 py-3 tabular-nums">{c.used_count}{c.max_uses != null && ` / ${c.max_uses}`}</td>
                      <td className="px-3 py-3">
                        <StatusBadge status={state} label={!c.active ? "Paused" : expired ? "Expired" : used ? "Used up" : "Active"} />
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-1">
                          <ConfirmButton
                            action={toggleCoupon.bind(null, c.code)}
                            title={c.active ? `Pause ${c.code}?` : `Activate ${c.code}?`}
                            description={c.active ? "Customers won't be able to use it until you activate it again." : "Customers will be able to use it at checkout."}
                            confirmLabel={c.active ? "Pause" : "Activate"}
                            variant="primary"
                            className="p-2 rounded-lg text-[#8C7A6B] hover:text-[#3A1407] hover:bg-[#FAF6EE]"
                          >
                            {c.active ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                            <span className="sr-only">{c.active ? "Pause" : "Activate"} {c.code}</span>
                          </ConfirmButton>
                          <ConfirmButton
                            action={deleteCoupon.bind(null, c.code)}
                            title={`Delete ${c.code}?`}
                            description="This can't be undone. Past orders keep the discount they received."
                            confirmLabel="Delete"
                            className="p-2 rounded-lg text-[#8C7A6B] hover:text-[#8B1E2D] hover:bg-[#FBEDEE]"
                          >
                            <Trash2 className="w-4 h-4" />
                            <span className="sr-only">Delete {c.code}</span>
                          </ConfirmButton>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {coupons.length === 0 && (
                  <tr><td colSpan={6} className="px-5 py-10 text-center text-[#8C7A6B]">No coupons yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="Create or update coupon">
          <ActionForm action={saveCoupon} resetOnSuccess>
            <label className="block space-y-1">
              <span className={labelCls}>Code</span>
              <input name="code" required placeholder="SPRING20" className={`${inputCls} uppercase font-mono`} />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className={labelCls}>Type</span>
                <select name="type" className={inputCls}>
                  <option value="percent">Percent %</option>
                  <option value="flat">Flat R</option>
                </select>
              </label>
              <label className="block space-y-1">
                <span className={labelCls}>Value</span>
                <input name="value" type="number" min={1} required className={inputCls} />
              </label>
              <label className="block space-y-1">
                <span className={labelCls}>Min spend (R)</span>
                <input name="min_subtotal" type="number" min={0} defaultValue={0} className={inputCls} />
              </label>
              <label className="block space-y-1">
                <span className={labelCls}>Usage limit</span>
                <input name="max_uses" type="number" min={1} placeholder="Unlimited" className={inputCls} />
              </label>
            </div>
            <label className="block space-y-1">
              <span className={labelCls}>Expires on</span>
              <input name="expires_at" type="date" className={inputCls} />
            </label>
            <SubmitButton className="w-full">Save coupon</SubmitButton>
            <p className="text-[11px] text-[#8C7A6B]">Saving an existing code updates its rules.</p>
          </ActionForm>
        </Card>
      </div>

      <h2 className="font-serif text-lg font-bold text-[#2B170B] mb-3">Promotional banners</h2>
      <p className="text-sm text-[#8C7A6B] mb-4">The first active banner (lowest order number) is shown on the home page.</p>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {banners.map((b) => (
          <Card
            key={b.id}
            title={b.title}
            action={
              <div className="flex items-center gap-2">
                <StatusBadge status={b.active ? "active" : "inactive"} label={b.active ? "Live" : "Hidden"} />
                <ConfirmButton
                  action={deleteBanner.bind(null, b.id)}
                  title={`Delete “${b.title}”?`}
                  description="It will be removed from the home page. This can't be undone."
                  confirmLabel="Delete"
                  className="p-1.5 rounded-lg text-[#8C7A6B] hover:text-[#8B1E2D] hover:bg-[#FBEDEE]"
                >
                  <Trash2 className="w-4 h-4" />
                  <span className="sr-only">Delete banner</span>
                </ConfirmButton>
              </div>
            }
          >
            <BannerForm banner={b} action={saveBanner.bind(null, b.id)} />
          </Card>
        ))}
        <Card title="New banner">
          <BannerForm action={saveBanner.bind(null, null)} />
        </Card>
      </div>
    </>
  );
}
