import React, { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Trash2 } from "lucide-react";
import { requirePermission } from "@/lib/session";
import { query, queryOne } from "@/lib/db";
import type { ProductRow } from "@/lib/catalog";
import { PageHeader, PageSkeleton, btnSecondary } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/forms";
import { ProductForm } from "../ProductForm";
import { StockDialog } from "../StockDialog";
import { deleteProduct, saveProduct } from "../actions";

export const metadata = { title: "Edit product" };

type Props = { params: Promise<{ id: string }> };

export default function EditProductPage(props: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EditProduct {...props} />
    </Suspense>
  );
}

async function EditProduct({ params }: Props) {
  await requirePermission("products");
  const { id } = await params;
  const [product, categories] = await Promise.all([
    queryOne<ProductRow>(`select * from products where id = $1`, [id]),
    query<{ id: string; name: string }>(`select id, name from categories order by sort, name`),
  ]);
  if (!product) notFound();

  return (
    <>
      <PageHeader
        title={product.name}
        back={{ href: "/admin/products", label: "Products" }}
        actions={
          <>
            <Link href={`/products/${product.slug}`} target="_blank" className={btnSecondary}>
              <ExternalLink className="w-4 h-4" /> View in shop
            </Link>
            <StockDialog id={product.id} name={product.name} stock={product.stock} />
            <ConfirmButton
              action={deleteProduct.bind(null, product.id)}
              title={`Delete ${product.name}?`}
              description="It will be removed from the shop. Past orders keep their item details. This can't be undone — to hide it temporarily, untick “Show in shop” instead."
              confirmLabel="Delete product"
            >
              <Trash2 className="w-4 h-4" /> Delete
            </ConfirmButton>
          </>
        }
      />
      <ProductForm product={product} categories={categories} action={saveProduct.bind(null, product.id)} />
    </>
  );
}
