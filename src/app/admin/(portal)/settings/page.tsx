import React, { Suspense } from "react";
import { requirePermission } from "@/lib/session";
import { can, ROLE_LABELS } from "@/lib/roles";
import { getStoreSettings } from "@/lib/catalog";
import { Card, PageHeader, PageSkeleton, inputCls, labelCls } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/admin/forms";
import { saveDeliverySettings, saveProfile, saveStoreSettings } from "./actions";

export const metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Settings />
    </Suspense>
  );
}

async function Settings() {
  const user = await requirePermission("dashboard");
  const isAdmin = can(user.role, "settings");
  const settings = await getStoreSettings();

  return (
    <>
      <PageHeader title="Settings" description={isAdmin ? "Store information and delivery." : "Your admin profile."} />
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
