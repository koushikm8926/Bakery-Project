import React, { Suspense } from "react";
import { requirePermission } from "@/lib/session";
import { listOrders } from "@/lib/admin/queries";
import { PageHeader, PageSkeleton } from "@/components/admin/ui";
import { OrdersTable } from "./OrdersTable";

export const metadata = { title: "Orders" };

export default function OrdersPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Orders />
    </Suspense>
  );
}

async function Orders() {
  await requirePermission("orders");
  const rows = await listOrders(1000);
  return (
    <>
      <PageHeader title="Orders" description={`${rows.length} order${rows.length === 1 ? "" : "s"} · click a row for details`} />
      <OrdersTable rows={rows} />
    </>
  );
}
