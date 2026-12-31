"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Cake,
  Package,
  Warehouse,
  Users,
  Wallet,
  TicketPercent,
  BarChart3,
  Settings,
  Menu,
  X,
  LogOut,
  Store,
} from "lucide-react";
import { can, ROLE_LABELS, type Permission, type Role } from "@/lib/roles";
import { authClient } from "@/lib/auth-client";

const NAV: { href: string; label: string; icon: typeof LayoutDashboard; permission: Permission }[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, permission: "dashboard" },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag, permission: "orders" },
  { href: "/admin/custom-orders", label: "Custom Cakes", icon: Cake, permission: "custom-orders" },
  { href: "/admin/products", label: "Products", icon: Package, permission: "products" },
  { href: "/admin/inventory", label: "Inventory", icon: Warehouse, permission: "inventory" },
  { href: "/admin/customers", label: "Customers", icon: Users, permission: "customers" },
  { href: "/admin/payments", label: "Payments", icon: Wallet, permission: "payments" },
  { href: "/admin/offers", label: "Offers", icon: TicketPercent, permission: "offers" },
  { href: "/admin/reports", label: "Reports", icon: BarChart3, permission: "reports" },
  { href: "/admin/settings", label: "Settings", icon: Settings, permission: "dashboard" },
];

export function AdminSidebar({ user }: { user: { name: string; email: string; role: Role } }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const items = NAV.filter((n) => can(user.role, n.permission));

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const signOut = async () => {
    await authClient.signOut();
    // Full page load: clears portal pages Next.js keeps in memory after navigation.
    window.location.assign("/admin/login");
  };

  const nav = (
    <nav className="flex flex-col h-full">
      <div className="px-5 pt-6 pb-5 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#E58B23] to-[#8B1E2D] flex items-center justify-center shadow-md">
          <Cake className="w-5 h-5 text-white" />
        </div>
        <div className="leading-tight">
          <p className="font-serif font-bold text-[#FFF8EE]">Sandton Bakery</p>
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#F5B041]">Admin</p>
        </div>
      </div>

      <ul className="flex-1 overflow-y-auto px-3 space-y-0.5">
        {items.map(({ href, label, icon: Icon }) => {
          const active = isActive(href);
          return (
            <li key={href}>
              <Link
                href={href}
                onClick={() => setOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#FFF8EE] text-[#3A1407] shadow-sm"
                    : "text-[#E8DCD0] hover:bg-white/8 hover:text-white"
                }`}
              >
                <Icon className={`w-[18px] h-[18px] ${active ? "text-[#B45309]" : "text-[#C9B8A8] group-hover:text-[#F5B041]"}`} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="p-3 border-t border-white/10 space-y-1">
        <Link
          href="/shop"
          prefetch={false}
          className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-[#E8DCD0] hover:bg-white/8 hover:text-white"
        >
          <Store className="w-[18px] h-[18px] text-[#C9B8A8]" />
          View store
        </Link>
        <div className="flex items-center gap-3 rounded-xl px-3 py-2.5 bg-white/5">
          <div className="w-8 h-8 rounded-full bg-[#F5B041] text-[#3A1407] text-xs font-bold flex items-center justify-center shrink-0">
            {user.name.slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white truncate">{user.name}</p>
            <p className="text-[11px] text-[#C9B8A8]">{ROLE_LABELS[user.role]}</p>
          </div>
          <button
            type="button"
            onClick={signOut}
            className="p-1.5 rounded-lg text-[#C9B8A8] hover:text-white hover:bg-white/10"
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </nav>
  );

  return (
    <>
      {/* Mobile / tablet top bar */}
      <div className="lg:hidden sticky top-0 z-30 flex items-center justify-between bg-[#2A0F06] px-4 py-3">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="p-2 -ml-2 rounded-lg text-white hover:bg-white/10"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <p className="font-serif font-bold text-[#FFF8EE]">Sandton Bakery Admin</p>
        <span className="w-9" />
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-[#2A0F06] shadow-2xl">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute top-5 right-3 p-2 rounded-lg text-white hover:bg-white/10"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
            {nav}
          </aside>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-[#2A0F06] sticky top-0 h-screen">{nav}</aside>
    </>
  );
}
