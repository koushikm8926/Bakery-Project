import React, { Suspense } from "react";
import { Trash2 } from "lucide-react";
import { requirePermission } from "@/lib/session";
import { query } from "@/lib/db";
import { Card, PageHeader, PageSkeleton, inputCls, labelCls } from "@/components/admin/ui";
import { ActionForm, ConfirmButton, SubmitButton } from "@/components/admin/forms";
import { deleteCategory, saveCategory } from "../actions";

export const metadata = { title: "Categories" };

export default function CategoriesPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Categories />
    </Suspense>
  );
}

async function Categories() {
  await requirePermission("products");
  const cats = await query<{ id: string; name: string; image: string | null; sort: number; products: number }>(
    `select c.id, c.name, c.image, c.sort, count(p.id)::int as products
       from categories c left join products p on p.category_id = c.id
      group by c.id order by c.sort, c.name`
  );
  return (
    <>
      <PageHeader title="Categories" back={{ href: "/admin/products", label: "Products" }} description="Shown as filters and tiles on the shop." />
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6 items-start">
        <Card title="All categories" className="xl:col-span-2" padded={false}>
          <ul className="divide-y divide-[#F5EDE3]">
            {cats.map((c) => (
              <li key={c.id} className="px-5 py-3">
                <ActionForm action={saveCategory} className="flex flex-wrap items-center gap-2">
                  <input type="hidden" name="id" value={c.id} />
                  <input name="name" defaultValue={c.name} required aria-label="Name" className={`${inputCls} flex-1 min-w-40`} />
                  <input name="sort" type="number" defaultValue={c.sort} aria-label="Sort order" className={`${inputCls} w-20`} />
                  <span className="text-xs text-[#8C7A6B] w-20">{c.products} products</span>
                  <SubmitButton variant="secondary">Save</SubmitButton>
                  <ConfirmButton
                    action={deleteCategory.bind(null, c.id)}
                    title={`Delete “${c.name}”?`}
                    description="Only empty categories can be deleted."
                    confirmLabel="Delete"
                    className="p-2 rounded-lg text-[#8C7A6B] hover:text-[#8B1E2D] hover:bg-[#FBEDEE]"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span className="sr-only">Delete {c.name}</span>
                  </ConfirmButton>
                </ActionForm>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Add category">
          <ActionForm action={saveCategory} resetOnSuccess>
            <label className="block space-y-1">
              <span className={labelCls}>Name</span>
              <input name="name" required className={inputCls} placeholder="e.g. Cupcakes" />
            </label>
            <label className="block space-y-1">
              <span className={labelCls}>Sort order</span>
              <input name="sort" type="number" defaultValue={cats.length} className={inputCls} />
            </label>
            <SubmitButton className="w-full">Add category</SubmitButton>
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
