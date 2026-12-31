"use client";

import Link from "next/link";
import { Copy, Eye, EyeOff, Pencil, Trash2 } from "lucide-react";
import { DataTable } from "@/components/admin/DataTable";
import { StatusBadge } from "@/components/admin/ui";
import { ActionButton, ConfirmButton } from "@/components/admin/forms";
import { formatRand } from "@/lib/format";
import { deleteProduct, duplicateProduct, toggleProductActive, toggleProductStock } from "./actions";
import { StockDialog } from "./StockDialog";

const rowBtn =
  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E8DCCF] bg-white hover:bg-[#FAF6EE] text-[#3A1407] text-xs font-semibold px-2.5 py-1.5 transition-colors disabled:opacity-50";
const LOW = 5;

export type ProductListRow = {
  id: string;
  name: string;
  image: string;
  category: string;
  price: number;
  size_count: number;
  in_stock: boolean;
  stock: number | null;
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
          key: "stock",
          header: "Stock",
          sortValue: (r) => r.stock ?? Infinity,
          render: (r) => <span className="tabular-nums">{r.stock ?? "Not counted"}</span>,
        },
        {
          key: "status",
          header: "Status",
          sortValue: (r) => Number(r.active) * 2 + Number(r.in_stock && r.stock !== 0),
          render: (r) =>
            !r.active ? (
              <StatusBadge status="inactive" label="Hidden" />
            ) : r.in_stock && r.stock !== 0 ? (
              r.stock !== null && r.stock <= LOW ? (
                <StatusBadge status="pending" label="Running low" />
              ) : (
                <StatusBadge status="active" label="In stock" />
              )
            ) : (
              <StatusBadge status="low" label="Out of stock" />
            ),
        },
        {
          key: "actions",
          header: "Actions",
          render: (r) => (
            <div className="flex flex-wrap items-center gap-1.5 min-w-64">
              <Link href={`/admin/products/${r.id}`} className={rowBtn} aria-label={`Edit ${r.name}`}>
                <Pencil className="w-3.5 h-3.5" /> Edit
              </Link>
              <StockDialog id={r.id} name={r.name} stock={r.stock} className={rowBtn} />
              <ActionButton action={toggleProductStock.bind(null, r.id)} className={rowBtn}>
                {r.in_stock ? "Mark sold out" : "Mark available"}
              </ActionButton>
              <ActionButton action={toggleProductActive.bind(null, r.id)} className={rowBtn}>
                {r.active ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {r.active ? "Hide" : "Show"}
              </ActionButton>
              <ActionButton action={duplicateProduct.bind(null, r.id)} className={rowBtn}>
                <Copy className="w-3.5 h-3.5" /> Copy
              </ActionButton>
              <ConfirmButton
                action={deleteProduct.bind(null, r.id)}
                title={`Delete ${r.name}?`}
                description="It will be removed from the shop. Past orders keep their item details. This can't be undone. To remove it for a while, use Hide instead."
                confirmLabel="Delete product"
                className={`${rowBtn} !text-[#8B1E2D]`}
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </ConfirmButton>
            </div>
          ),
        },
      ]}
    />
  );
}
