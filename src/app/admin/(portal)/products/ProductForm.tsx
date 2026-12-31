"use client";

import { EGG_SURCHARGE_PERCENT } from "@/data/products";
import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { ActionForm, SubmitButton } from "@/components/admin/forms";
import { Card, inputCls, labelCls, btnSecondary } from "@/components/admin/ui";
import { ImageUploader } from "@/components/ui/ImageUploader";
import type { ActionResult } from "@/lib/admin/result";
import type { ProductRow } from "@/lib/catalog";

type Props = {
  product?: ProductRow;
  categories: { id: string; name: string }[];
  action: (prev: ActionResult, form: FormData) => Promise<ActionResult>;
};

export function ProductForm({ product, categories, action }: Props) {
  const [images, setImages] = useState<string[]>(
    product ? (product.gallery.length ? product.gallery : [product.image]).filter(Boolean) : []
  );
  const [sizes, setSizes] = useState<{ label: string; price: string }[]>(
    product?.sizes.map((s) => ({ label: s.label, price: String(s.price) })) ?? []
  );

  const cleanSizes = sizes
    .filter((s) => s.label.trim() && s.price !== "")
    .map((s) => ({ label: s.label.trim(), price: Number(s.price) }));

  return (
    <ActionForm action={action} className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6 items-start">
      <input type="hidden" name="images" value={JSON.stringify(images)} />
      <input type="hidden" name="sizes" value={JSON.stringify(cleanSizes)} />

      <div className="xl:col-span-2 space-y-4 sm:space-y-6">
        <Card title="Details">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Name" className="md:col-span-2">
              <input name="name" required defaultValue={product?.name} className={inputCls} />
            </Field>
            <Field label="Category">
              <select name="category_id" required defaultValue={product?.category_id ?? categories[0]?.id} className={inputCls}>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </Field>
            <Field label="URL slug" hint="Leave blank to generate from the name">
              <input name="slug" defaultValue={product?.slug} placeholder="chocolate-truffle-cake" className={inputCls} />
            </Field>
            <Field label="Short description" className="md:col-span-2">
              <input name="short_description" maxLength={300} defaultValue={product?.short_description} className={inputCls} />
            </Field>
            <Field label="Full description" className="md:col-span-2">
              <textarea name="description" rows={4} defaultValue={product?.description} className={inputCls} />
            </Field>
          </div>
        </Card>

        <Card title="Images">
          <ImageUploader folder="products" value={images} onChange={setImages} max={8} />
          <p className="mt-2 text-xs text-[#8C7A6B]">The first image is the main photo. JPG, PNG or WebP up to 10 MB.</p>
        </Card>

        <Card title="Sizes & pricing">
          <div className="space-y-3">
            <p className="text-xs text-[#8C7A6B]">
              Enter eggless prices. The shop adds {EGG_SURCHARGE_PERCENT}% automatically to anything made with egg.
            </p>
            {sizes.length === 0 && (
              <Field label="Price (R)" hint="Single price. Add sizes below for weight or pack options.">
                <input name="price" type="number" min={0} step={1} defaultValue={product?.price} className={`${inputCls} max-w-40`} />
              </Field>
            )}
            {sizes.map((s, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  value={s.label}
                  onChange={(e) => setSizes(sizes.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))}
                  placeholder="Size (e.g. 1kg, 6 pcs)"
                  aria-label={`Size ${i + 1} label`}
                  className={inputCls}
                />
                <input
                  value={s.price}
                  onChange={(e) => setSizes(sizes.map((x, j) => (j === i ? { ...x, price: e.target.value } : x)))}
                  type="number"
                  min={0}
                  step={1}
                  placeholder="Price (R)"
                  aria-label={`Size ${i + 1} price`}
                  className={`${inputCls} max-w-36`}
                />
                <button
                  type="button"
                  onClick={() => setSizes(sizes.filter((_, j) => j !== i))}
                  className="p-2 rounded-lg text-[#8C7A6B] hover:text-[#8B1E2D] hover:bg-[#FBEDEE]"
                  aria-label={`Remove size ${i + 1}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button type="button" onClick={() => setSizes([...sizes, { label: "", price: "" }])} className={btnSecondary}>
              <Plus className="w-4 h-4" /> Add size
            </button>
            <Field label="Was price (R)" hint="Optional crossed-out price for the smallest size">
              <input name="original_price" type="number" min={0} step={1} defaultValue={product?.original_price ?? undefined} className={`${inputCls} max-w-40`} />
            </Field>
          </div>
        </Card>

        <Card title="Ingredients & info">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Flavours" hint="Comma separated" className="md:col-span-2">
              <input name="flavours" defaultValue={product?.flavours.join(", ")} placeholder="Chocolate, Vanilla, Red velvet" className={inputCls} />
            </Field>
            <Field label="Ingredients" hint="One per line">
              <textarea name="ingredients" rows={5} defaultValue={product?.ingredients.join("\n")} className={inputCls} />
            </Field>
            <Field label="Highlights" hint="One per line">
              <textarea name="highlights" rows={5} defaultValue={product?.highlights.join("\n")} className={inputCls} />
            </Field>
            <Field label="Storage instructions">
              <textarea name="storage_instructions" rows={2} defaultValue={product?.storage_instructions ?? ""} className={inputCls} />
            </Field>
            <Field label="Delivery info">
              <textarea name="delivery_info" rows={2} defaultValue={product?.delivery_info ?? ""} className={inputCls} />
            </Field>
          </div>
        </Card>
      </div>

      <div className="space-y-4 sm:space-y-6 xl:sticky xl:top-6">
        <Card title="Visibility">
          <div className="space-y-3">
            <Toggle name="active" label="Show in shop" defaultChecked={product?.active ?? true} />
            <Toggle name="in_stock" label="In stock" defaultChecked={product?.in_stock ?? true} />
            {/* Existing products use the Stock button, so saving here can't undo a sale made meanwhile. */}
            {!product && (
              <Field label="How many do you have?" hint="Leave blank if you don't count this product">
                <input name="stock" type="number" min={0} max={100000} step={1} className={`${inputCls} max-w-40`} />
              </Field>
            )}
            <Toggle name="is_bestseller" label="Bestseller badge" defaultChecked={product?.is_bestseller ?? false} />
            <Toggle name="is_new" label="New arrival badge" defaultChecked={product?.is_new ?? false} />
          </div>
        </Card>
        <Card title="Veg / Non-veg">
          <div className="space-y-3">
            <Toggle
              name="egg_option"
              label="Customer chooses veg or non-veg"
              hint="Shows the Veg / Non-Veg choice in cart and checkout"
              defaultChecked={product?.egg_option ?? false}
            />
            <Toggle
              name="is_eggless"
              label="Eggless by default"
              hint="Default choice, or the only option if customers can't choose"
              defaultChecked={product?.is_eggless ?? true}
            />
          </div>
        </Card>
        <SubmitButton className="w-full">{product ? "Save changes" : "Create product"}</SubmitButton>
      </div>
    </ActionForm>
  );
}

function Field({ label, hint, className = "", children }: { label: string; hint?: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={`block space-y-1 ${className}`}>
      <span className={labelCls}>{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-[#8C7A6B]">{hint}</span>}
    </label>
  );
}

function Toggle({ name, label, hint, defaultChecked }: { name: string; label: string; hint?: string; defaultChecked: boolean }) {
  return (
    <label className="flex items-start gap-3 cursor-pointer">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-0.5 w-4 h-4 accent-[#8B1E2D]" />
      <span>
        <span className="block text-sm font-medium text-[#2B170B]">{label}</span>
        {hint && <span className="block text-[11px] text-[#8C7A6B]">{hint}</span>}
      </span>
    </label>
  );
}
