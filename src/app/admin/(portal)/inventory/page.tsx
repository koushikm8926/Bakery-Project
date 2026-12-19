import React, { Suspense } from "react";
import { AlertTriangle, Trash2 } from "lucide-react";
import { requirePermission } from "@/lib/session";
import { query } from "@/lib/db";
import type { IngredientRow } from "@/lib/admin/queries";
import { Card, PageHeader, PageSkeleton, StatusBadge, inputCls, labelCls } from "@/components/admin/ui";
import { ActionForm, ConfirmButton, SubmitButton } from "@/components/admin/forms";
import { formatDate } from "@/lib/format";
import { addIngredient, adjustIngredient, deleteIngredient } from "./actions";

export const metadata = { title: "Inventory" };

export default function InventoryPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Inventory />
    </Suspense>
  );
}

async function Inventory() {
  await requirePermission("inventory");
  const rows = await query<IngredientRow>(
    `select id, name, unit, stock::text, low_stock_threshold::text, updated_at::text from ingredients
      order by (stock <= low_stock_threshold) desc, name`
  );
  const low = rows.filter((r) => Number(r.stock) <= Number(r.low_stock_threshold));

  return (
    <>
      <PageHeader title="Inventory" description="Ingredient stock levels. Items at or below their alert level are flagged." />

      {low.length > 0 && (
        <div role="alert" className="mb-6 flex items-start gap-3 rounded-2xl border border-[#E8B9BF] bg-[#FBEDEE] px-4 py-3">
          <AlertTriangle className="w-5 h-5 text-[#8B1E2D] shrink-0 mt-0.5" />
          <p className="text-sm text-[#5C1420]">
            <strong>{low.length} ingredient{low.length === 1 ? " is" : "s are"} running low:</strong>{" "}
            {low.map((l) => l.name).join(", ")}.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6 items-start">
        <Card title="Stock" className="xl:col-span-2" padded={false}>
          <ul className="divide-y divide-[#F5EDE3]">
            {rows.map((r) => {
              const stock = Number(r.stock);
              const threshold = Number(r.low_stock_threshold);
              const isLow = stock <= threshold;
              const pct = threshold > 0 ? Math.min(100, (stock / (threshold * 3)) * 100) : 100;
              return (
                <li key={r.id} className="px-5 py-4 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#2B170B] truncate">{r.name}</p>
                      <p className="text-xs text-[#8C7A6B]">
                        Alert at {threshold} {r.unit} · updated {formatDate(r.updated_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-lg font-bold tabular-nums text-[#2B170B]">
                        {stock} <span className="text-xs font-medium text-[#8C7A6B]">{r.unit}</span>
                      </span>
                      <StatusBadge status={isLow ? "low" : "ok"} label={isLow ? "Low" : "OK"} />
                    </div>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#F5EDE3] overflow-hidden" aria-hidden>
                    <div className={`h-full rounded-full ${isLow ? "bg-[#8B1E2D]" : "bg-[#D97706]"}`} style={{ width: `${Math.max(3, pct)}%` }} />
                  </div>
                  <ActionForm action={adjustIngredient.bind(null, r.id)} className="flex flex-wrap items-center gap-2">
                    <select name="mode" defaultValue="add" aria-label="Adjustment type" className={`${inputCls} w-auto`}>
                      <option value="add">Restock +</option>
                      <option value="use">Use −</option>
                      <option value="set">Set count =</option>
                    </select>
                    <input name="amount" type="number" min={0} step="0.01" placeholder={`Amount (${r.unit})`} aria-label="Amount" className={`${inputCls} w-32`} />
                    <input name="low_stock_threshold" type="number" min={0} step="0.01" defaultValue={threshold} aria-label="Alert level" title="Alert level" className={`${inputCls} w-24`} />
                    <SubmitButton variant="secondary">Update</SubmitButton>
                    <ConfirmButton
                      action={deleteIngredient.bind(null, r.id)}
                      title={`Stop tracking ${r.name}?`}
                      description="It will be removed from inventory. This can't be undone."
                      confirmLabel="Remove"
                      className="p-2 rounded-lg text-[#8C7A6B] hover:text-[#8B1E2D] hover:bg-[#FBEDEE] ml-auto"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span className="sr-only">Remove {r.name}</span>
                    </ConfirmButton>
                  </ActionForm>
                </li>
              );
            })}
            {rows.length === 0 && <li className="px-5 py-10 text-center text-sm text-[#8C7A6B]">No ingredients tracked yet.</li>}
          </ul>
        </Card>

        <Card title="Track an ingredient">
          <ActionForm action={addIngredient} resetOnSuccess>
            <label className="block space-y-1">
              <span className={labelCls}>Name</span>
              <input name="name" required placeholder="e.g. Pistachios" className={inputCls} />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className={labelCls}>Unit</span>
                <select name="unit" className={inputCls}>
                  {["kg", "g", "L", "ml", "dozen", "units", "packs"].map((u) => <option key={u}>{u}</option>)}
                </select>
              </label>
              <label className="block space-y-1">
                <span className={labelCls}>In stock</span>
                <input name="stock" type="number" min={0} step="0.01" defaultValue={0} className={inputCls} />
              </label>
            </div>
            <label className="block space-y-1">
              <span className={labelCls}>Alert when at or below</span>
              <input name="low_stock_threshold" type="number" min={0} step="0.01" defaultValue={1} className={inputCls} />
            </label>
            <SubmitButton className="w-full">Add ingredient</SubmitButton>
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
