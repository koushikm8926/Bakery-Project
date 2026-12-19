"use client";

import Link from "next/link";
import { DataTable } from "@/components/admin/DataTable";
import { StatusBadge } from "@/components/admin/ui";
import { formatDate, formatRand, humanize } from "@/lib/format";

export type PaymentRow = {
  id: number;
  kind: string;
  method: string;
  amount: number;
  reference: string | null;
  recorded_by: string | null;
  created_at: string;
  order_id: number | null;
  custom_order_id: number | null;
  code: string;
  customer_name: string;
};

const METHOD: Record<string, string> = { online: "Online", cod: "Cash on delivery", eft: "EFT", cash: "Cash", card: "Card machine" };

export function PaymentsTable({ rows }: { rows: PaymentRow[] }) {
  return (
    <DataTable
      rows={rows}
      rowKey={(r) => r.id}
      searchText={(r) => `${r.code} ${r.customer_name} ${r.reference ?? ""} ${r.recorded_by ?? ""}`}
      searchPlaceholder="Search order, customer or reference"
      filters={{
        label: "Types",
        options: [
          { value: "payment", label: "Payments" },
          { value: "advance", label: "Advances" },
          { value: "refund", label: "Refunds" },
          { value: "m:online", label: "Method: Online" },
          { value: "m:cod", label: "Method: Cash on delivery" },
          { value: "m:eft", label: "Method: EFT" },
        ],
        match: (r, v) => (v.startsWith("m:") ? r.method === v.slice(2) : r.kind === v),
      }}
      empty="No payments recorded yet. Record them from an order or custom cake page."
      columns={[
        { key: "date", header: "Date", sortValue: (r) => r.created_at, render: (r) => formatDate(r.created_at, true) },
        {
          key: "ref",
          header: "For",
          sortValue: (r) => r.code,
          render: (r) => (
            <Link
              href={r.order_id ? `/admin/orders/${r.order_id}` : `/admin/custom-orders/${r.custom_order_id}`}
              className="hover:underline"
            >
              <p className="font-semibold text-[#2B170B]">{r.code}</p>
              <p className="text-xs text-[#8C7A6B]">{r.customer_name}</p>
            </Link>
          ),
        },
        {
          key: "kind",
          header: "Type",
          sortValue: (r) => r.kind,
          render: (r) => <StatusBadge status={r.kind === "refund" ? "refunded" : r.kind === "advance" ? "partially_paid" : "paid"} label={humanize(r.kind)} />,
        },
        { key: "method", header: "Method", sortValue: (r) => r.method, render: (r) => METHOD[r.method] ?? r.method, hideOnMobile: true },
        { key: "by", header: "Recorded by", render: (r) => <span className="text-xs">{r.recorded_by ?? "—"}{r.reference && <span className="block text-[#8C7A6B]">Ref {r.reference}</span>}</span>, hideOnMobile: true },
        {
          key: "amount",
          header: "Amount",
          sortValue: (r) => (r.kind === "refund" ? -r.amount : r.amount),
          className: "text-right",
          render: (r) => (
            <span className={`font-semibold tabular-nums ${r.kind === "refund" ? "text-[#8B1E2D]" : "text-emerald-700"}`}>
              {r.kind === "refund" ? "−" : "+"}
              {formatRand(r.amount)}
            </span>
          ),
        },
      ]}
    />
  );
}
