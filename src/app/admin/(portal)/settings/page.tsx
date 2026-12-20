import React, { Suspense } from "react";
import { requirePermission } from "@/lib/session";
import { query } from "@/lib/db";
import { can, ROLE_LABELS, type Role } from "@/lib/roles";
import { getStoreSettings } from "@/lib/catalog";
import { Card, PageHeader, PageSkeleton, StatusBadge, inputCls, labelCls } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/admin/forms";
import { formatDate } from "@/lib/format";
import { PasswordForm } from "./PasswordForm";
import { saveDeliverySettings, saveProfile, saveStoreSettings, setTeamRole } from "./actions";

export const metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Settings />
    </Suspense>
  );
}

const ROLE_HELP: Record<string, string> = {
  staff: "Orders, custom cakes, inventory, customers",
  manager: "Everything above + products, pricing, payments, offers, reports",
  admin: "Full access, including settings and team",
};

async function Settings() {
  const user = await requirePermission("dashboard");
  const isAdmin = can(user.role, "settings");
  const [settings, team] = await Promise.all([
    getStoreSettings(),
    can(user.role, "team")
      ? query<{ id: string; name: string; email: string; role: Role; createdAt: string }>(
          `select id, name, email, role, "createdAt"::text as "createdAt" from "user"
            where role <> 'customer' order by role, name`
        )
      : Promise.resolve([]),
  ]);

  return (
    <>
      <PageHeader title="Settings" description={isAdmin ? "Store information, delivery and your team." : "Your admin profile."} />
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6 items-start">
        {isAdmin && (
          <Card title="Store information">
            <ActionForm action={saveStoreSettings}>
              <F label="Store name"><input name="name" defaultValue={settings.store.name} className={inputCls} /></F>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <F label="Email"><input name="email" type="email" defaultValue={settings.store.email} className={inputCls} /></F>
                <F label="Phone"><input name="phone" defaultValue={settings.store.phone} className={inputCls} /></F>
              </div>
              <F label="Address"><textarea name="address" rows={2} defaultValue={settings.store.address} className={inputCls} /></F>
              <F label="Opening hours"><input name="hours" defaultValue={settings.store.hours} className={inputCls} /></F>
              <SubmitButton>Save store information</SubmitButton>
            </ActionForm>
          </Card>
        )}

        {isAdmin && (
          <Card title="Delivery">
            <ActionForm action={saveDeliverySettings}>
              <div className="grid grid-cols-2 gap-3">
                <F label="Delivery charge (R)"><input name="charge" type="number" min={0} defaultValue={settings.delivery.charge} className={inputCls} /></F>
                <F label="Free delivery from (R)"><input name="freeAbove" type="number" min={0} defaultValue={settings.delivery.freeAbove} className={inputCls} /></F>
              </div>
              <F label="Delivery slots (one per line)">
                <textarea name="slots" rows={4} defaultValue={settings.delivery.slots.join("\n")} className={inputCls} />
              </F>
              <SubmitButton>Save delivery settings</SubmitButton>
            </ActionForm>
          </Card>
        )}

        <Card title="Your profile">
          <ActionForm action={saveProfile}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <F label="Name"><input name="name" required defaultValue={user.name} className={inputCls} /></F>
              <F label="Phone"><input name="phone" defaultValue={user.phone ?? ""} className={inputCls} /></F>
            </div>
            <p className="text-xs text-[#8C7A6B]">
              Signed in as {user.email} · {ROLE_LABELS[user.role]}
            </p>
            <SubmitButton variant="secondary">Save profile</SubmitButton>
          </ActionForm>
        </Card>

        <Card title="Password">
          <PasswordForm email={user.email} />
        </Card>

        {can(user.role, "team") && (
          <Card title="Team & roles" className="xl:col-span-2">
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              <ul className="lg:col-span-3 divide-y divide-[#F5EDE3]">
                {team.map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#2B170B] truncate">{m.name}{m.id === user.id && " (you)"}</p>
                      <p className="text-xs text-[#8C7A6B] truncate">{m.email} · since {formatDate(m.createdAt)}</p>
                    </div>
                    <StatusBadge status={m.role === "admin" ? "paid" : m.role === "manager" ? "confirmed" : "pending"} label={ROLE_LABELS[m.role]} />
                  </li>
                ))}
              </ul>
              <div className="lg:col-span-2">
                <ActionForm action={setTeamRole} resetOnSuccess>
                  <p className="text-sm text-[#5C4535]">
                    Give someone access: they register on the shop first, then you set their role here. Set a role
                    to <em>Customer</em> to remove access.
                  </p>
                  <F label="Email"><input name="email" type="email" required className={inputCls} /></F>
                  <F label="Role">
                    <select name="role" defaultValue="staff" className={inputCls}>
                      {(["staff", "manager", "admin", "customer"] as const).map((r) => (
                        <option key={r} value={r}>{ROLE_LABELS[r]}{ROLE_HELP[r] ? ` — ${ROLE_HELP[r]}` : " (no admin access)"}</option>
                      ))}
                    </select>
                  </F>
                  <SubmitButton>Set role</SubmitButton>
                </ActionForm>
              </div>
            </div>
          </Card>
        )}
      </div>
    </>
  );
}

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className={labelCls}>{label}</span>
      {children}
    </label>
  );
}
