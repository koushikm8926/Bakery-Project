import React, { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin/Sidebar";
import { getCurrentUser } from "@/lib/session";
import { isStaff } from "@/lib/roles";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Sandton Bakery Admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#FBF8F3] lg:flex">
      <Suspense fallback={<aside className="hidden lg:block w-64 shrink-0 bg-[#2A0F06] h-screen" />}>
        <SidebarForUser />
      </Suspense>
      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-10 py-6 lg:py-8 max-w-[1400px]">{children}</main>
    </div>
  );
}

async function SidebarForUser() {
  const user = await getCurrentUser();
  if (!user || !isStaff(user.role)) redirect("/admin/login");
  return <AdminSidebar user={{ name: user.name, email: user.email, role: user.role }} />;
}
