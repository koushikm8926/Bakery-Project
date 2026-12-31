"use client";

import React, { useRef, useState } from "react";
import { Boxes } from "lucide-react";
import { ActionForm, SubmitButton } from "@/components/admin/forms";
import { btnSecondary, inputCls, labelCls } from "@/components/admin/ui";
import { adjustProductStock } from "./actions";

/** Button and dialog for changing how many of a product are left. */
export function StockDialog({ id, name, stock, className = btnSecondary }: {
  id: string;
  name: string;
  stock: number | null;
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState(stock === null ? "set" : "add");
  return (
    <>
      <button type="button" className={className} onClick={() => dialog.current?.showModal()} aria-label={`Change stock of ${name}`}>
        <Boxes className="w-4 h-4" /> Stock
      </button>
      <dialog
        ref={dialog}
        className="m-auto w-[min(92vw,26rem)] whitespace-normal rounded-2xl border border-[#F0E5D8] p-0 text-left shadow-2xl backdrop:bg-[#2B170B]/40"
      >
        <div className="p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="font-serif text-lg font-bold text-[#2B170B]">Stock: {name}</h2>
            <p className="text-sm text-[#5C4535]">
              {stock === null
                ? "Not counted: customers can order any number while it's in stock."
                : `${stock} left. Each order takes from this number, and it sells out at 0.`}
            </p>
          </div>
          <ActionForm action={adjustProductStock.bind(null, id)} resetOnSuccess>
            <label className="block space-y-1">
              <span className={labelCls}>What do you want to do?</span>
              <select name="mode" value={mode} onChange={(e) => setMode(e.target.value)} className={inputCls}>
                {stock !== null && <option value="add">Add stock</option>}
                {stock !== null && <option value="remove">Remove stock</option>}
                <option value="set">Set the exact number</option>
                {stock !== null && <option value="uncounted">Stop counting (unlimited)</option>}
              </select>
            </label>
            {mode !== "uncounted" && (
              <label className="block space-y-1">
                <span className={labelCls}>Quantity</span>
                <input name="quantity" type="number" min={mode === "set" ? 0 : 1} max={100000} step={1} required className={inputCls} />
              </label>
            )}
            <div className="flex justify-end gap-2">
              <button type="button" className={btnSecondary} onClick={() => dialog.current?.close()}>Close</button>
              <SubmitButton>Save stock</SubmitButton>
            </div>
          </ActionForm>
        </div>
      </dialog>
    </>
  );
}
