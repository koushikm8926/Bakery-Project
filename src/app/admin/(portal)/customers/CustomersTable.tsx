"use client";

import { DataTable } from "@/components/admin/DataTable";
import { StatusBadge } from "@/components/admin/ui";
import { formatDate, formatRand } from "@/lib/format";

export type CustomerRow = {
  email: string;
  name: string;
  phone: string | null;
  orders: number;
  spent: number;
  last_order: string | null;
  registered: boolean;
};

export function CustomersTable({ rows }: { rows: CustomerRow[] }) {
  return (
    <DataTable
      rows={rows}
      rowKey={(r) => r.email}
      onRowHref={(r) => `/admin/customers/${encodeURIComponent(r.email)}`}
      searchText={(r) => `${r.name} ${r.email} ${r.phone ?? ""}`}
      searchPlaceholder="Search name, email or phone"
      filters={{
        label: "Customers",
        options: [
          { value: "registered", label: "Registered" },
          { value: "guest", label: "Guest checkout" },
        ],
        match: (r, v) => (v === "registered" ? r.registered : !r.registered),
      }}
      empty="No customers yet."
      columns={[
        {
          key: "name",
          header: "Customer",
          sortValue: (r) => r.name.toLowerCase(),
          render: (r) => (
            <div className="min-w-0">
              <p className="font-semibold text-[#2B170B] truncate">{r.name}</p>
              <p className="text-xs text-[#8C7A6B] truncate">{r.email}</p>
            </div>
          ),
        },
        { key: "phone", header: "Phone", render: (r) => r.phone ?? "—", hideOnMobile: true },
        { key: "orders", header: "Orders", sortValue: (r) => r.orders, render: (r) => <span className="tabular-nums">{r.orders}</span> },
        { key: "spent", header: "Spent", sortValue: (r) => r.spent, render: (r) => <span className="tabular-nums font-semibold">{formatRand(r.spent)}</span> },
        { key: "last", header: "Last order", sortValue: (r) => r.last_order ?? "", hideOnMobile: true, render: (r) => (r.last_order ? formatDate(r.last_order) : "—") },
        {
          key: "type",
          header: "Account",
          hideOnMobile: true,
          render: (r) => <StatusBadge status={r.registered ? "active" : "inactive"} label={r.registered ? "Registered" : "Guest"} />,
        },
      ]}
    />
  );
}
