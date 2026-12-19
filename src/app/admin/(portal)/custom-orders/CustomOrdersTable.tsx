"use client";

import { ImageIcon } from "lucide-react";
import { DataTable } from "@/components/admin/DataTable";
import { StatusBadge } from "@/components/admin/ui";
import { CUSTOM_STATUSES, formatDate, formatRand, humanize } from "@/lib/format";

export type CustomListRow = {
  id: number;
  code: string;
  customer_name: string;
  customer_phone: string;
  occasion: string | null;
  flavour: string | null;
  size: string | null;
  delivery_date: string | null;
  estimate: number | null;
  quoted_price: number | null;
  status: string;
  images: number;
  created_at: string;
};

export function CustomOrdersTable({ rows }: { rows: CustomListRow[] }) {
  return (
    <DataTable
      rows={rows}
      rowKey={(r) => r.id}
      onRowHref={(r) => `/admin/custom-orders/${r.id}`}
      searchText={(r) => `${r.code} ${r.customer_name} ${r.customer_phone} ${r.occasion ?? ""} ${r.flavour ?? ""}`}
      searchPlaceholder="Search requests"
      filters={{
        label: "Statuses",
        options: CUSTOM_STATUSES.map((s) => ({ value: s, label: humanize(s) })),
        match: (r, v) => r.status === v,
      }}
      empty="No custom cake requests yet."
      columns={[
        {
          key: "code",
          header: "Request",
          sortValue: (r) => r.created_at,
          render: (r) => (
            <div>
              <p className="font-semibold text-[#2B170B]">{r.code}</p>
              <p className="text-xs text-[#8C7A6B]">{formatDate(r.created_at)}</p>
            </div>
          ),
        },
        {
          key: "customer",
          header: "Customer",
          sortValue: (r) => r.customer_name.toLowerCase(),
          render: (r) => (
            <div>
              <p className="text-[#2B170B]">{r.customer_name}</p>
              <p className="text-xs text-[#8C7A6B]">{r.customer_phone}</p>
            </div>
          ),
        },
        {
          key: "cake",
          header: "Cake",
          hideOnMobile: true,
          render: (r) => (
            <div className="max-w-64">
              <p className="truncate">{r.occasion}</p>
              <p className="text-xs text-[#8C7A6B] truncate flex items-center gap-1">
                {r.flavour} · {r.size}
                {r.images > 0 && (
                  <span className="inline-flex items-center gap-0.5 text-[#B45309]">
                    <ImageIcon className="w-3 h-3" />
                    {r.images}
                  </span>
                )}
              </p>
            </div>
          ),
        },
        { key: "date", header: "Needed by", hideOnMobile: true, sortValue: (r) => r.delivery_date ?? "9", render: (r) => (r.delivery_date ? formatDate(r.delivery_date) : "—") },
        {
          key: "price",
          header: "Price",
          sortValue: (r) => r.quoted_price ?? r.estimate ?? 0,
          render: (r) =>
            r.quoted_price ? (
              <span className="font-semibold tabular-nums">{formatRand(r.quoted_price)}</span>
            ) : (
              <span className="text-xs text-[#8C7A6B]">est. {r.estimate ? formatRand(r.estimate) : "—"}</span>
            ),
        },
        { key: "status", header: "Status", sortValue: (r) => CUSTOM_STATUSES.indexOf(r.status as never), render: (r) => <StatusBadge status={r.status} /> },
      ]}
    />
  );
}
