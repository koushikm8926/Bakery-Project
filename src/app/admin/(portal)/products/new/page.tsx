import React, { Suspense } from "react";
import { requirePermission } from "@/lib/session";
import { query } from "@/lib/db";
import { PageHeader, PageSkeleton } from "@/components/admin/ui";
import { ProductForm } from "../ProductForm";
import { saveProduct } from "../actions";

export const metadata = { title: "New product" };

export default function NewProductPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <NewProduct />
    </Suspense>
  );
}

async function NewProduct() {
  await requirePermission("products");
  const categories = await query<{ id: string; name: string }>(`select id, name from categories order by sort, name`);
  return (
    <>
      <PageHeader title="Add product" back={{ href: "/admin/products", label: "Products" }} />
      <ProductForm categories={categories} action={saveProduct.bind(null, null)} />
    </>
  );
}
