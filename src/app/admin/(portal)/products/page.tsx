import React, { Suspense } from "react";
import Link from "next/link";
import { Plus, Tags } from "lucide-react";
import { requirePermission } from "@/lib/session";
import { query } from "@/lib/db";
import { PageHeader, PageSkeleton, btnPrimary, btnSecondary } from "@/components/admin/ui";
import { ProductsTable, type ProductListRow } from "./ProductsTable";

export const metadata = { title: "Products" };

export default function ProductsPage(props: { searchParams: Promise<{ created?: string }> }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Products {...props} />
    </Suspense>
  );
}

async function Products({ searchParams }: { searchParams: Promise<{ created?: string }> }) {
  await requirePermission("products");
  const { created } = await searchParams;
  const [rows, categories] = await Promise.all([
    query<ProductListRow>(
      `select p.id, p.name, p.image, c.name as category, p.price, jsonb_array_length(p.sizes)::int as size_count,
              p.in_stock, p.stock, p.active, p.egg_option, p.is_eggless,
              coalesce((select sum(i.quantity) from order_items i join orders o on o.id = i.order_id
                         where i.product_id = p.id and o.status <> 'cancelled'), 0)::int as sold
         from products p join categories c on c.id = p.category_id
        order by p.created_at desc, p.name`
    ),
    query<{ id: string; name: string }>(`select id, name from categories order by sort, name`),
  ]);

  return (
    <>
      <PageHeader
        title="Products"
        description={`${rows.length} products · changes appear in the shop within a minute or two`}
        actions={
          <>
            <Link href="/admin/products/categories" className={btnSecondary}>
              <Tags className="w-4 h-4" /> Categories
            </Link>
            <Link href="/admin/products/new" className={btnPrimary}>
              <Plus className="w-4 h-4" /> Add product
            </Link>
          </>
        }
      />
      {created && (
        <p role="status" className="mb-4 text-sm font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5">
          Product created and published to the shop.
        </p>
      )}
      <ProductsTable rows={rows} categories={categories} />
    </>
  );
}
