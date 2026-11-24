import React, { Suspense } from "react";
import { requirePermission } from "@/lib/session";
import { query } from "@/lib/db";
import { PageHeader, PageSkeleton } from "@/components/admin/ui";
import { CustomOrdersTable, type CustomListRow } from "./CustomOrdersTable";

export const metadata = { title: "Custom cakes" };

export default function CustomOrdersPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <CustomOrders />
    </Suspense>
  );
}

async function CustomOrders() {
  await requirePermission("custom-orders");
  const rows = await query<CustomListRow>(
    `select id, code, customer_name, customer_phone, occasion, flavour, size, delivery_date::text, estimate,
            quoted_price, status, cardinality(reference_images) as images, created_at::text
       from custom_orders order by created_at desc limit 1000`
  );
  const waiting = rows.filter((r) => r.status === "new").length;
  return (
    <>
      <PageHeader
        title="Custom cake requests"
        description={waiting ? `${waiting} new request${waiting === 1 ? "" : "s"} waiting for a quote` : "Requests from the Design Your Cake page"}
      />
      <CustomOrdersTable rows={rows} />
    </>
  );
}
