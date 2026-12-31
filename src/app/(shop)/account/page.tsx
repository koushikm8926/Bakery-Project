"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  User,
  Package,
  CreditCard,
  Heart,
  LogOut,
  Edit2,
  CheckCircle2,
  Truck,
  ArrowRight,
  Clock,
  Wheat,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { unitPrice } from "@/data/products";
import { useCatalog } from "@/context/CatalogContext";
import { authClient } from "@/lib/auth-client";
import { getMyOrders, type OrderSummary } from "@/app/actions/shop";
import { formatDate, formatRand, humanize } from "@/lib/format";

export default function AccountPage() {
  const router = useRouter();
  const { wishlist, toggleWishlist, addToCart } = useCart();
  const { products } = useCatalog();
  const { data: session, isPending } = authClient.useSession();
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [activeTab, setActiveTab] = useState<"overview" | "orders" | "wishlist" | "profile">("overview");

  const userId = session?.user.id;
  useEffect(() => {
    if (!userId) return;
    getMyOrders().then(setOrders);
  }, [userId]);

  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));
  const user = session?.user;
  const initials = (user?.name ?? "")
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const signOut = async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  if (isPending) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-4 border-[#EADBCE] border-t-[#D97706] animate-spin" role="status" aria-label="Loading account" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full text-center bg-white rounded-3xl border border-[#F0E5D8] shadow-sm p-8 space-y-4">
          <h1 className="font-serif text-2xl font-bold text-[#2B170B]">Sign in to your account</h1>
          <p className="text-sm text-[#5C4535]">See your orders, track deliveries and manage your details.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link href="/login" className="w-full sm:w-auto bg-[#3A1407] hover:bg-[#250D04] text-white text-xs font-bold py-3 px-6 rounded-full">
              Sign In
            </Link>
            <Link href="/register" className="w-full sm:w-auto bg-white hover:bg-[#FAF5EE] text-[#4A2D1B] border border-[#EADBCE] text-xs font-bold py-3 px-6 rounded-full">
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-16">
      {/* 1. HEADER BANNER */}
      <section className="bg-gradient-to-r from-[#FAF5EE] via-[#FFF8EE] to-[#FAF5EE] border-b border-[#F0E5D8] py-8 md:py-10">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <nav className="text-xs text-[#8C7A6B] flex items-center justify-center md:justify-start gap-2">
                <Link href="/" className="hover:text-[#8B1E2D]">
                  Home
                </Link>
                <span>&gt;</span>
                <span className="text-[#2B170B] font-semibold">My Account</span>
              </nav>

              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#2B170B]">
                My Account
              </h1>

              <div className="flex items-center justify-center md:justify-start gap-2">
                <Wheat className="w-4 h-4 text-[#D97706]" />
                <p className="text-xs sm:text-sm text-[#786558]">
                  Manage your orders, addresses and account details.
                </p>
              </div>
            </div>

            {/* Cake Header Thumbnail */}
            <div className="hidden lg:block w-72 h-24 rounded-2xl overflow-hidden shadow-sm border border-[#EADBCE]">
              <img
                src="/images/products/hero-cake.jpg"
                alt="Fresh Bakes"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. MAIN DASHBOARD */}
      <section className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT SIDEBAR NAVIGATION */}
          <aside className="lg:col-span-4 bg-white rounded-3xl p-6 border border-[#F0E5D8] shadow-xs space-y-6">
            {/* User Profile Card */}
            <div className="flex items-center justify-between pb-6 border-b border-[#F0E5D8]">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-[#3A1407] text-[#FBBF24] font-serif text-xl font-bold flex items-center justify-center shadow-md">
                  {initials || <User className="w-6 h-6" />}
                </div>
                <div>
                  <h3 className="font-serif font-bold text-base text-[#2B170B]">
                    {user.name}
                  </h3>
                  <p className="text-xs text-[#8C7A6B]">{user.email}</p>
                </div>
              </div>
              <button
                onClick={() => setActiveTab("profile")}
                className="p-2 text-[#8C7A6B] hover:text-[#8B1E2D] rounded-full hover:bg-[#FAF5EE]"
                title="Edit profile"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            </div>

            {/* Menu Items */}
            <nav className="space-y-1.5 text-xs font-semibold">
              {[
                { id: "overview", label: "Account Overview", icon: User },
                { id: "orders", label: "My Orders", icon: Package },
                { id: "wishlist", label: "Wishlist", icon: Heart },
                { id: "profile", label: "Profile Details", icon: User },
              ].map((item) => {
                const Icon = item.icon;
                const isSelected = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id as typeof activeTab)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all text-left ${
                      isSelected
                        ? "bg-[#3A1407] text-white shadow-sm font-bold"
                        : "text-[#4A2D1B] hover:bg-[#FAF5EE] hover:text-[#8B1E2D]"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <button
                onClick={signOut}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-red-700 hover:bg-red-50 transition-colors text-left font-bold pt-4"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </nav>
          </aside>

          {/* RIGHT MAIN CONTENT */}
          <div className="lg:col-span-8 space-y-6">
            {activeTab === "overview" && (
              <>
                {/* Greeting */}
                <div className="bg-[#FAF5EE] rounded-3xl p-6 border border-[#EADBCE]">
                  <h2 className="font-serif text-2xl font-bold text-[#2B170B]">
                    Hello, {user.name.split(" ")[0]}! 👋
                  </h2>
                  <p className="text-xs text-[#786558] mt-1">
                    Here&apos;s a quick overview of your freshly baked orders and saved treats.
                  </p>
                </div>

                {/* 4 Stat Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="bg-white rounded-2xl p-4 border border-[#F0E5D8] shadow-xs space-y-1">
                    <div className="w-9 h-9 rounded-xl bg-[#FFF6E5] text-[#D97706] flex items-center justify-center">
                      <Package className="w-5 h-5" />
                    </div>
                    <span className="text-2xl font-bold text-[#2B170B] block pt-2">
                      {orders.length}
                    </span>
                    <span className="text-[11px] text-[#8C7A6B]">Total Orders</span>
                  </div>

                  <div className="bg-white rounded-2xl p-4 border border-[#F0E5D8] shadow-xs space-y-1">
                    <div className="w-9 h-9 rounded-xl bg-red-50 text-[#8B1E2D] flex items-center justify-center">
                      <Truck className="w-5 h-5" />
                    </div>
                    <span className="text-2xl font-bold text-[#2B170B] block pt-2">
                      {orders.filter((o) => !["delivered", "cancelled"].includes(o.status)).length}
                    </span>
                    <span className="text-[11px] text-[#8C7A6B]">Active Orders</span>
                  </div>

                  <div className="bg-white rounded-2xl p-4 border border-[#F0E5D8] shadow-xs space-y-1">
                    <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center">
                      <Heart className="w-5 h-5" />
                    </div>
                    <span className="text-2xl font-bold text-[#2B170B] block pt-2">
                      {wishlist.length}
                    </span>
                    <span className="text-[11px] text-[#8C7A6B]">Wishlist Items</span>
                  </div>

                  <div className="bg-white rounded-2xl p-4 border border-[#F0E5D8] shadow-xs space-y-1">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <span className="text-2xl font-bold text-[#2B170B] block pt-2">
                      {formatRand(orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.total, 0))}
                    </span>
                    <span className="text-[11px] text-[#8C7A6B]">Total Spent</span>
                  </div>
                </div>

                {/* Recent Orders Section */}
                <div className="bg-white rounded-3xl p-6 border border-[#F0E5D8] shadow-xs space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#F0E5D8]">
                    <div className="flex items-center gap-2 font-serif text-lg font-bold text-[#2B170B]">
                      <Package className="w-5 h-5 text-[#D97706]" />
                      <span>Recent Orders</span>
                    </div>
                    <button
                      onClick={() => setActiveTab("orders")}
                      className="text-xs font-bold text-[#8B1E2D] hover:underline flex items-center gap-1"
                    >
                      <span>View All Orders</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    {orders.length === 0 && (
                      <p className="text-xs text-[#8C7A6B]">
                        No orders yet. <Link href="/shop" className="font-semibold text-[#8B1E2D] hover:underline">Browse the shop</Link>
                      </p>
                    )}
                    {orders.slice(0, 3).map((order) => {
                      const firstItem = order.items[0];
                      return (
                        <div
                          key={order.code}
                          className="p-4 rounded-2xl bg-[#FFFDF9] border border-[#F0E5D8] flex flex-col sm:flex-row items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-4 w-full sm:w-auto">
                            <img
                              src={firstItem?.image || "/images/products/hero-cake.jpg"}
                              alt="Order Item"
                              className="w-16 h-16 rounded-xl object-cover shrink-0 border border-[#EADBCE]"
                            />
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-xs text-[#2B170B]">
                                  Order ID: {order.code}
                                </span>
                              </div>
                              <p className="text-xs text-[#8C7A6B] mt-0.5">
                                {order.items.length} {order.items.length === 1 ? "Item" : "Items"} &bull;{" "}
                                <strong className="text-[#2B170B]">{formatRand(order.total)}</strong>
                              </p>
                              <p className="text-[11px] text-[#9E8B7C] flex items-center gap-1 mt-0.5">
                                <Clock className="w-3 h-3" />
                                <span>Placed on {formatDate(order.createdAt)}</span>
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
                            <span
                              className={`text-[11px] font-bold px-3 py-1 rounded-full flex items-center gap-1.5 ${
                                order.status === "delivered"
                                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                  : "bg-blue-50 text-blue-800 border border-blue-200"
                              }`}
                            >
                              {order.status === "delivered" ? (
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              ) : (
                                <Truck className="w-3.5 h-3.5" />
                              )}
                              <span>{humanize(order.status)}</span>
                            </span>

                            <button
                              onClick={() => setActiveTab("orders")}
                              className="text-xs font-bold text-[#3A1407] hover:text-[#8B1E2D] border border-[#EADBCE] bg-white px-3 py-1.5 rounded-xl hover:bg-[#FAF5EE] transition-colors"
                            >
                              View Details
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Quick Action Navigation Tiles */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div
                    onClick={() => setActiveTab("wishlist")}
                    className="p-4 rounded-2xl bg-white border border-[#F0E5D8] hover:border-[#D97706] cursor-pointer transition-all shadow-xs flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#FFF6E5] text-[#D97706] flex items-center justify-center">
                        <Heart className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-bold text-xs text-[#2B170B]">Wishlist</h4>
                        <p className="text-[10px] text-[#8C7A6B]">Saved treats</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#8C7A6B]" />
                  </div>
                </div>
              </>
            )}

            {/* WISHLIST TAB */}
            {activeTab === "wishlist" && (
              <div className="bg-white rounded-3xl p-6 border border-[#F0E5D8] shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#F0E5D8]">
                  <h3 className="font-serif text-lg font-bold text-[#2B170B]">
                    My Wishlist ({wishlistProducts.length})
                  </h3>
                  <button
                    onClick={() => setActiveTab("overview")}
                    className="text-xs font-semibold text-[#8B1E2D]"
                  >
                    Back to Overview
                  </button>
                </div>

                {wishlistProducts.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {wishlistProducts.map((p) => (
                      <div
                        key={p.id}
                        className="bg-[#FFFDF9] rounded-2xl border border-[#F0E5D8] p-3 space-y-2 relative"
                      >
                        <div className="aspect-square rounded-xl overflow-hidden bg-[#FAF6EE]">
                          <img
                            src={p.image}
                            alt={p.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <h4 className="font-serif text-xs font-bold text-[#2B170B] truncate">
                          {p.name}
                        </h4>
                        <p className="text-xs font-bold text-[#8B1E2D]">R{unitPrice(p)}</p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => addToCart(p, 1)}
                            className="flex-1 bg-[#3A1407] text-white text-[10px] font-bold py-1.5 rounded-lg"
                          >
                            Add to Cart
                          </button>
                          <button
                            onClick={() => toggleWishlist(p.id)}
                            className="px-2 py-1.5 border border-[#EADBCE] text-red-600 rounded-lg text-[10px]"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#8C7A6B] py-8 text-center">
                    No items saved yet. Browse the shop to add items to your wishlist!
                  </p>
                )}
              </div>
            )}

            {/* ORDERS TAB */}
            {activeTab === "orders" && (
              <div className="bg-white rounded-3xl p-6 border border-[#F0E5D8] shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#F0E5D8]">
                  <h3 className="font-serif text-lg font-bold text-[#2B170B]">
                    All Orders ({orders.length})
                  </h3>
                  <button
                    onClick={() => setActiveTab("overview")}
                    className="text-xs font-semibold text-[#8B1E2D]"
                  >
                    Back to Overview
                  </button>
                </div>

                <div className="space-y-4">
                  {orders.map((o) => (
                    <div
                      key={o.code}
                      className="p-4 rounded-2xl border border-[#F0E5D8] bg-[#FFFDF9] space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-serif font-bold text-sm text-[#2B170B]">
                          Order ID: {o.code}
                        </span>
                        <span className="text-xs font-bold text-[#8B1E2D]">{formatRand(o.total)}</span>
                      </div>
                      <p className="text-xs text-[#5C4535]">
                        {o.items.map((i) => `${i.quantity}× ${i.name} (${i.isEggless ? "Veg" : "Non-Veg"})`).join(", ")}
                      </p>
                      <p className="text-xs text-[#5C4535]">Delivery To: {o.address}</p>
                      <p className="text-[11px] text-[#8C7A6B]">
                        {formatDate(o.deliveryDate)} ({o.deliverySlot}) &bull; {humanize(o.status)} &bull; Payment{" "}
                        {humanize(o.paymentStatus).toLowerCase()}
                      </p>
                      {o.payPath && (
                        <Link href={o.payPath} className="inline-block text-xs font-bold text-[#8B1E2D] hover:underline">
                          Pay now
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PROFILE */}
            {activeTab === "profile" && (
              <div className="bg-white rounded-3xl p-6 border border-[#F0E5D8] shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#F0E5D8]">
                  <h3 className="font-serif text-lg font-bold text-[#2B170B]">Profile Details</h3>
                  <button onClick={() => setActiveTab("overview")} className="text-xs font-semibold text-[#8B1E2D]">
                    Back to Overview
                  </button>
                </div>
                <dl className="p-4 bg-[#FAF5EE] rounded-2xl text-xs text-[#5C4535] grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
                  <dt className="font-bold text-[#2B170B]">Name</dt>
                  <dd>{user.name}</dd>
                  <dt className="font-bold text-[#2B170B]">Email</dt>
                  <dd>{user.email}</dd>
                  <dt className="font-bold text-[#2B170B]">Phone</dt>
                  <dd>{user.phone || "—"}</dd>
                </dl>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

