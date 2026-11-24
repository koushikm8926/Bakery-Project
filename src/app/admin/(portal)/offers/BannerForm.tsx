"use client";

import React, { useState } from "react";
import { ActionForm, SubmitButton } from "@/components/admin/forms";
import { inputCls, labelCls } from "@/components/admin/ui";
import { ImageUploader } from "@/components/ui/ImageUploader";
import type { ActionResult } from "@/lib/admin/result";
import type { Banner } from "@/lib/catalog";

type Props = {
  banner?: Banner & { active: boolean; sort: number };
  action: (prev: ActionResult, form: FormData) => Promise<ActionResult>;
};

export function BannerForm({ banner, action }: Props) {
  const [image, setImage] = useState<string[]>(banner?.image ? [banner.image] : []);
  return (
    <ActionForm action={action} className="space-y-3">
      <input type="hidden" name="image" value={image[0] ?? ""} />
      <ImageUploader folder="banners" value={image} onChange={setImage} max={1} label="Image" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <L label="Small heading"><input name="eyebrow" defaultValue={banner?.eyebrow ?? ""} placeholder="Special Offer" className={inputCls} /></L>
        <L label="Title"><input name="title" required defaultValue={banner?.title} placeholder="Bakery Gift Boxes" className={inputCls} /></L>
        <L label="Subtitle" wide><textarea name="subtitle" rows={2} defaultValue={banner?.subtitle ?? ""} className={inputCls} /></L>
        <L label="Badge"><input name="badge" defaultValue={banner?.badge ?? ""} placeholder="Up to 15% Off" className={inputCls} /></L>
        <L label="Button text"><input name="cta_label" defaultValue={banner?.cta_label ?? "Shop Now"} className={inputCls} /></L>
        <L label="Button link"><input name="link" defaultValue={banner?.link ?? "/shop"} placeholder="/shop?category=cakes" className={inputCls} /></L>
        <L label="Order"><input name="sort" type="number" defaultValue={banner?.sort ?? 0} className={inputCls} /></L>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" defaultChecked={banner?.active ?? true} className="w-4 h-4 accent-[#8B1E2D]" />
        Show on home page
      </label>
      <SubmitButton variant={banner ? "secondary" : "primary"}>{banner ? "Save banner" : "Add banner"}</SubmitButton>
    </ActionForm>
  );
}

function L({ label, wide, children }: { label: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <label className={`block space-y-1 ${wide ? "sm:col-span-2" : ""}`}>
      <span className={labelCls}>{label}</span>
      {children}
    </label>
  );
}
