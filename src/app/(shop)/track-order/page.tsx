"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Package,
  CheckCircle2,
  Truck,
  MapPin,
  Phone,
  Wheat,
  ChefHat,
  Box,
  XCircle,
  Search,
} from "lucide-react";
import { FeatureStrip } from "@/components/layout/FeatureStrip";
import { useCatalog } from "@/context/CatalogContext";
import { trackOrder, type OrderSummary } from "@/app/actions/shop";
import { formatDate, formatRand, humanize } from "@/lib/format";

const STEPS = [
  { status: "pending", title: "Order Received", desc: "Your order is in and waiting for confirmation.", icon: CheckCircle2 },
  { status: "confirmed", title: "Order Confirmed", desc: "Our team has confirmed your order and delivery slot.", icon: Box },
  { status: "preparing", title: "Freshly Baking", desc: "Your treats are being baked and decorated by hand.", icon: ChefHat },
  { status: "out_for_delivery", title: "Out for Delivery", desc: "Packed in our signature box and on its way to you.", icon: Truck },
  { status: "delivered", title: "Delivered", desc: "Handed over fresh. Enjoy!", icon: Package },
];

const PAYMENT_LABELS: Record<string, string> = {
  cod: "Cash on Delivery",
  eft: "EFT / Bank Transfer",
  online: "Card Payment",
};

export default function TrackOrderPage() {
  return (
    <Suspense>
      <TrackOrderView />
    </Suspense>
  );
}

function TrackOrderView() {
  const { settings } = useCatalog();
  const searchParams = useSearchParams();
  const [code, setCode] = useState(searchParams.get("code") ?? "");
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState<OrderSummary | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "notfound" | "found">("idle");

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("loading");
    const result = await trackOrder(code, email);
    setOrder(result);
    setState(result ? "found" : "notfound");
  };

  const currentIndex = order ? STEPS.findIndex((s) => s.status === order.status) : -1;
  const cancelled = order?.status === "cancelled";
  const phoneHref = settings.store.phone ? `tel:${settings.store.phone.replace(/[^\d+]/g, "")}` : undefined;

  return (
    <div className="space-y-12 pb-16">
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
                <span className="text-[#2B170B] font-semibold">Track Order</span>
              </nav>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#2B170B]">Track Your Bakery Order</h1>
              <div className="flex items-center justify-center md:justify-start gap-2">
                <Wheat className="w-4 h-4 text-[#D97706]" />
                <p className="text-xs sm:text-sm text-[#786558]">
                  Enter your order number and the email you used at checkout.
                </p>
              </div>
            </div>

            <form
              onSubmit={handleTrack}
              className="w-full md:w-auto bg-white p-3 rounded-2xl border border-[#EADBCE] shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
            >
              <input
                type="text"
                required
                aria-label="Order number"
                placeholder="Order no. (e.g. #SB784326)"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="px-3 py-2 text-xs rounded-xl bg-[#FAF5EE] border border-[#EADBCE] text-[#2B170B] font-bold uppercase"
              />
              <input
                type="email"
                required
                aria-label="Email address"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="px-3 py-2 text-xs rounded-xl bg-[#FAF5EE] border border-[#EADBCE] text-[#2B170B]"
              />
              <button
                type="submit"
                disabled={state === "loading"}
                className="bg-[#3A1407] hover:bg-[#250D04] disabled:opacity-50 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors"
              >
                {state === "loading" ? "Checking…" : "Track"}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* 2. TRACKING DETAILS */}
      <section className="max-w-5xl mx-auto px-4 md:px-8">
        {state !== "found" || !order ? (
          <div className="bg-white rounded-3xl border border-[#F0E5D8] shadow-sm p-8 md:p-12 text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-[#FFF6E5] border border-[#FDE68A] flex items-center justify-center">
              <Search className="w-8 h-8 text-[#D97706]" />
            </div>
            {state === "notfound" ? (
              <>
                <h2 className="font-serif text-2xl font-bold text-[#2B170B]">Order not found</h2>
                <p className="text-sm text-[#5C4535] max-w-md mx-auto">
                  We couldn&apos;t find an order matching that number and email. Please check both and try again.
                </p>
              </>
            ) : (
              <>
                <h2 className="font-serif text-2xl font-bold text-[#2B170B]">Where&apos;s my order?</h2>
                <p className="text-sm text-[#5C4535] max-w-md mx-auto">
                  Your order number is in the confirmation you saw at checkout. Signed-in customers can also see
                  every order under <Link href="/account" className="font-semibold text-[#8B1E2D] hover:underline">My Account</Link>.
                </p>
              </>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-[#F0E5D8] shadow-sm p-6 md:p-8 space-y-8">
            {/* Status Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-[#F0E5D8]">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-[#9E8B7C] font-bold">Order Status</span>
                <div className="flex items-center gap-3 mt-1">
                  <h2 className="font-serif text-2xl font-bold text-[#2B170B]">{order.code}</h2>
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5 border ${
                      cancelled
                        ? "bg-[#FBEDEE] text-[#8B1E2D] border-[#E8B9BF]"
                        : "bg-emerald-50 text-emerald-800 border-emerald-200"
                    }`}
                  >
                    {cancelled ? <XCircle className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                    <span>{humanize(order.status)}</span>
                  </span>
                </div>
                <p className="text-xs text-[#8C7A6B] mt-1">
                  Delivery: <strong>{formatDate(order.deliveryDate)}</strong> ({order.deliverySlot})
                </p>
              </div>
              {phoneHref && (
                <a
                  href={phoneHref}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#EADBCE] text-xs font-semibold text-[#2B170B] hover:bg-[#FAF5EE]"
                >
                  <Phone className="w-3.5 h-3.5 text-[#D97706]" />
                  <span>Call Bakery</span>
                </a>
              )}
            </div>

            {/* Timeline */}
            {!cancelled && (
              <div className="relative pl-6 md:pl-10 space-y-6">
                <div className="absolute left-9 md:left-13 top-4 bottom-4 w-0.5 bg-[#EADBCE]"></div>
                {STEPS.map((st, idx) => {
                  const Icon = st.icon;
                  const done = idx <= currentIndex;
                  return (
                    <div key={st.status} className="relative flex items-start gap-4 z-10">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border-2 transition-all ${
                          done
                            ? "bg-[#3A1407] border-[#3A1407] text-[#FBBF24] shadow-sm"
                            : "bg-white border-[#EADBCE] text-[#9E8B7C]"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className={`flex-1 rounded-2xl p-4 border ${idx === currentIndex ? "bg-[#FFF8EE] border-[#E58B23]/50" : "bg-[#FAF5EE] border-[#EADBCE]"}`}>
                        <h4 className={`font-serif font-bold text-sm ${done ? "text-[#2B170B]" : "text-[#9E8B7C]"}`}>{st.title}</h4>
                        <p className="text-xs text-[#5C4535] mt-1">{st.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Delivery & Items Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-[#F0E5D8]">
              <div className="space-y-2">
                <h4 className="font-serif font-bold text-sm text-[#2B170B] flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#D97706]" />
                  <span>Delivery Address</span>
                </h4>
                <p className="text-xs text-[#5C4535] leading-relaxed bg-[#FAF5EE] p-4 rounded-2xl border border-[#EADBCE] whitespace-pre-line">
                  {order.address}
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-serif font-bold text-sm text-[#2B170B] flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#D97706]" />
                  <span>Payment &amp; Items</span>
                </h4>
                <div className="text-xs text-[#5C4535] leading-relaxed bg-[#FAF5EE] p-4 rounded-2xl border border-[#EADBCE] space-y-1.5">
                  {order.items.map((i, idx) => (
                    <p key={idx} className="flex justify-between gap-3">
                      <span>
                        {i.quantity}× {i.name}
                        {i.size && i.size !== "Standard" ? ` · ${i.size}` : ""} · {i.isEggless ? "Veg" : "Non-Veg"}
                      </span>
                      <span className="font-semibold">{formatRand(i.unitPrice * i.quantity)}</span>
                    </p>
                  ))}
                  <p className="pt-2 border-t border-[#EADBCE]">
                    Payment: <strong>{PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod}</strong> ·{" "}
                    {humanize(order.paymentStatus)}
                  </p>
                  <p>
                    Total: <strong className="text-[#8B1E2D]">{formatRand(order.total)}</strong>
                  </p>
                  {order.payPath && (
                    <Link href={order.payPath} className="inline-block font-bold text-[#8B1E2D] hover:underline">
                      Pay now
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      <FeatureStrip />
    </div>
  );
}
