"use client";

import { DataTable } from "@/components/admin/DataTable";
import { StatusBadge } from "@/components/admin/ui";
import { formatRand } from "@/lib/format";

export type ProductListRow = {
  id: string;
  name: string;
  image: string;
  category: string;
  price: number;
  size_count: number;
  in_stock: boolean;
  active: boolean;
  egg_option: boolean;
  is_eggless: boolean;
  sold: number;
};

export function ProductsTable({ rows, categories }: { rows: ProductListRow[]; categories: { id: string; name: string }[] }) {
  return (
    <DataTable
      rows={rows}
      rowKey={(r) => r.id}
      onRowHref={(r) => `/admin/products/${r.id}`}
      searchText={(r) => `${r.name} ${r.category}`}
      searchPlaceholder="Search products"
      filters={{
        label: "Categories",
        options: categories.map((c) => ({ value: c.name, label: c.name })),
        match: (r, v) => r.category === v,
      }}
      columns={[
        {
          key: "name",
          header: "Product",
          sortValue: (r) => r.name.toLowerCase(),
          render: (r) => (
            <div className="flex items-center gap-3 min-w-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={r.image} alt="" className="w-10 h-10 rounded-lg object-cover border border-[#F0E5D8] shrink-0" />
              <div className="min-w-0">
                <p className="font-semibold text-[#2B170B] truncate">{r.name}</p>
                <p className="text-xs text-[#8C7A6B]">
                  {r.egg_option ? "Veg / non-veg choice" : r.is_eggless ? "Eggless" : "Contains egg"}
                </p>
              </div>
            </div>
          ),
        },
        { key: "category", header: "Category", render: (r) => r.category, sortValue: (r) => r.category, hideOnMobile: true },
        {
          key: "price",
          header: "Price",
          sortValue: (r) => r.price,
          render: (r) => (
            <span className="tabular-nums">
              {r.size_count > 1 ? "from " : ""}
              {formatRand(r.price)}
            </span>
          ),
        },
        { key: "sold", header: "Sold", render: (r) => <span className="tabular-nums">{r.sold}</span>, sortValue: (r) => r.sold, hideOnMobile: true },
        {
          key: "status",
          header: "Status",
          sortValue: (r) => Number(r.active) * 2 + Number(r.in_stock),
          render: (r) =>
            !r.active ? (
              <StatusBadge status="inactive" label="Hidden" />
            ) : r.in_stock ? (
              <StatusBadge status="active" label="In stock" />
            ) : (
              <StatusBadge status="low" label="Out of stock" />
            ),
        },
      ]}
    />
  );
}
