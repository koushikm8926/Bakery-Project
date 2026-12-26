"use client";

import React, { useEffect, useRef } from "react";
import { Lock } from "lucide-react";
import type { PayfastPayment } from "@/lib/payfast";

/** Sends the customer to Payfast, straight away when `auto` is set. */
export function PayfastForm({
  payment,
  label,
  auto = false,
}: {
  payment: PayfastPayment;
  label: string;
  auto?: boolean;
}) {
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (auto) form.current?.submit();
  }, [auto]);

  return (
    <form ref={form} action={payment.action} method="post">
      {payment.fields.map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <button
        type="submit"
        className="w-full bg-[#3A1407] hover:bg-[#250D04] text-white text-sm font-bold py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2 transition-colors"
      >
        <Lock className="w-4 h-4 text-[#FBBF24]" />
        <span>{label}</span>
      </button>
    </form>
  );
}
