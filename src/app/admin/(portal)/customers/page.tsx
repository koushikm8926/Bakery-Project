import React, { Suspense } from "react";
import { requirePermission } from "@/lib/session";
import { query } from "@/lib/db";
import { PageHeader, PageSkeleton } from "@/components/admin/ui";
import { CustomersTable, type CustomerRow } from "./CustomersTable";

export const metadata = { title: "Customers" };

export default function CustomersPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Customers />
    </Suspense>
  );
}

async function Customers() {
  await requirePermission("customers");
  const rows = await query<CustomerRow>(
    `with o as (
       select lower(customer_email) as email,
              (array_agg(customer_name order by created_at desc))[1] as name,
              (array_agg(customer_phone order by created_at desc))[1] as phone,
              count(*)::int as orders,
              coalesce(sum(total) filter (where status <> 'cancelled'), 0)::int as spent,
              max(created_at) as last_order
         from orders group by 1
     ), u as (
       select lower(email) as email, name, phone from "user" where role = 'customer'
     )
     select coalesce(u.email, o.email) as email, coalesce(u.name, o.name) as name,
            coalesce(u.phone, o.phone) as phone, coalesce(o.orders, 0) as orders,
            coalesce(o.spent, 0) as spent, o.last_order::text, (u.email is not null) as registered
       from u full outer join o on o.email = u.email
      order by o.last_order desc nulls last`
  );
  return (
    <>
      <PageHeader title="Customers" description={`${rows.length} customers · registered accounts and guest checkouts`} />
      <CustomersTable rows={rows} />
    </>
  );
}
