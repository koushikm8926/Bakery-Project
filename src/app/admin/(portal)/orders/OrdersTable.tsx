"use client";

import { DataTable } from "@/components/admin/DataTable";
import { StatusBadge } from "@/components/admin/ui";
import type { OrderListRow } from "@/lib/admin/queries";
import { ORDER_STATUSES, formatDate, formatRand, humanize } from "@/lib/format";

export function OrdersTable({ rows }: { rows: OrderListRow[] }) {
  return (
    <DataTable
      rows={rows}
      rowKey={(r) => r.id}
      onRowHref={(r) => `/admin/orders/${r.id}`}
      searchText={(r) => `${r.code} ${r.customer_name} ${r.customer_email} ${r.customer_phone}`}
      searchPlaceholder="Search order no., name, email or phone"
      filters={{
        label: "Statuses",
        options: ORDER_STATUSES.map((s) => ({ value: s, label: humanize(s) })),
        match: (r, v) => r.status === v,
      }}
      empty="No orders yet."
      columns={[
        { key: "code", header: "Order", render: (r) => <span className="font-semibold text-[#2B170B]">{r.code}</span>, sortValue: (r) => r.code },
        {
          key: "customer",
          header: "Customer",
          render: (r) => (
            <div className="min-w-0">
              <p className="text-[#2B170B] truncate">{r.customer_name}</p>
              <p className="text-xs text-[#8C7A6B] truncate">{r.customer_phone}</p>
            </div>
          ),
          sortValue: (r) => r.customer_name.toLowerCase(),
        },
        { key: "placed", header: "Placed", render: (r) => formatDate(r.created_at), sortValue: (r) => r.created_at, hideOnMobile: true },
        {
          key: "delivery",
          header: "Delivery",
          render: (r) => (
            <div>
              <p>{formatDate(r.delivery_date)}</p>
              <p className="text-xs text-[#8C7A6B]">{r.delivery_slot}</p>
            </div>
          ),
          sortValue: (r) => r.delivery_date,
          hideOnMobile: true,
        },
        { key: "payment", header: "Payment", render: (r) => <StatusBadge status={r.payment_status} />, sortValue: (r) => r.payment_status, hideOnMobile: true },
        { key: "status", header: "Status", render: (r) => <StatusBadge status={r.status} />, sortValue: (r) => r.status },
        { key: "total", header: "Total", render: (r) => <span className="font-semibold tabular-nums">{formatRand(r.total)}</span>, sortValue: (r) => r.total, className: "text-right" },
      ]}
    />
  );
}
