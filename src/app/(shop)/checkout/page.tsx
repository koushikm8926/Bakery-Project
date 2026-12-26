"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Calendar,
  Clock,
  CreditCard,
  Building,
  Wallet,
  Smartphone,
  Lock,
  Check,
  CheckCircle2,
  Wheat,
  X,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useCatalog } from "@/context/CatalogContext";
import { placeOrder, type PlacedOrder } from "@/app/actions/shop";
import { authClient } from "@/lib/auth-client";
import { formatDate, isoDay } from "@/lib/format";
import { PayfastForm } from "@/components/payment/PayfastForm";
import { FeatureStrip } from "@/components/layout/FeatureStrip";
import { hasEggChoice } from "@/data/products";
import { EggPreferenceToggle } from "@/components/cart/EggPreferenceToggle";
import { VisaBadge, MastercardBadge } from "@/components/ui/BrandIcons";

export default function CheckoutPage() {
  const {
    cart,
    cartSubtotal,
    deliveryCharge,
    discount,
    totalAmount,
    cartCount,
    setEggPreference,
    clearCart,
    couponCode,
    isHydrated,
  } = useCart();

  const { settings } = useCatalog();
  const { data: session } = authClient.useSession();

  // Contact & address
  const [contact, setContact] = useState({ name: "", email: "", phone: "", address: "", notes: "" });
  const [prefilled, setPrefilled] = useState(false);
  if (session?.user && !prefilled) {
    setPrefilled(true);
    setContact((c) => ({
      ...c,
      name: c.name || session.user.name,
      email: c.email || session.user.email,
      phone: c.phone || (session.user.phone ?? ""),
    }));
  }
  const field = (key: keyof typeof contact) => ({
    value: contact[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setContact((c) => ({ ...c, [key]: e.target.value })),
  });

  // Delivery Date & Slot – the next five days in the bakery's timezone
  const timeSlots = settings.delivery.slots;
  // Empty means "today" (the first day shown by <DeliveryDays>)
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliverySlot, setDeliverySlot] = useState(timeSlots[0] ?? "");

  // Payment method
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "eft" | "online">("cod");

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // Success modal state
  const [placedOrder, setPlacedOrder] = useState<PlacedOrder | null>(null);

  const handlePlaceOrder = async () => {
    setFormError("");
    setSubmitting(true);
    const res = await placeOrder({
      items: cart.map((item) => ({
        productId: item.product.id,
        size: item.weight,
        isEggless: item.isEggless,
        quantity: item.quantity,
      })),
      customer: contact,
      notes: contact.notes,
      deliveryDate: deliveryDate || isoDay(),
      deliverySlot,
      paymentMethod,
      couponCode: couponCode || undefined,
    });
    setSubmitting(false);
    if (!res.ok) {
      setFormError(res.error);
      return;
    }
    clearCart(true);
    setPlacedOrder(res.order);
  };

  // Wait for the saved cart to load before deciding the cart is empty.
  if (!isHydrated) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div
          className="w-10 h-10 rounded-full border-4 border-[#EADBCE] border-t-[#D97706] animate-spin"
          role="status"
          aria-label="Loading checkout"
        />
      </div>
    );
  }

  // Card orders are saved first, then paid for on Payfast.
  if (placedOrder?.payment) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full text-center bg-white rounded-3xl border border-[#F0E5D8] shadow-sm p-8 space-y-4">
          <h1 className="font-serif text-2xl font-bold text-[#2B170B]">Taking you to Payfast…</h1>
          <p className="text-sm text-[#5C4535]" role="status">
            Order <strong>{placedOrder.code}</strong> is saved. If the payment page doesn&apos;t open, use the button
            below.
          </p>
          <PayfastForm payment={placedOrder.payment} label={`Pay R${placedOrder.total}`} auto />
        </div>
      </div>
    );
  }

  // Nothing to check out (unless we're showing the success popup for an order
  // that was just placed, which empties the cart).
  if (cart.length === 0 && !placedOrder) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full text-center bg-white rounded-3xl border border-[#F0E5D8] shadow-sm p-8 space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#FFF6E5] border border-[#FDE68A] flex items-center justify-center">
            <ShoppingBag className="w-8 h-8 text-[#D97706]" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#2B170B]">Your cart is empty</h1>
          <p className="text-sm text-[#5C4535]">
            Add some freshly baked treats to your cart before checking out.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/shop"
              className="w-full sm:w-auto bg-[#3A1407] hover:bg-[#250D04] text-white text-xs font-bold py-3 px-6 rounded-full flex items-center justify-center gap-2 transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Browse the Shop</span>
            </Link>
            <Link
              href="/track-order"
              className="w-full sm:w-auto bg-white hover:bg-[#FAF5EE] text-[#4A2D1B] border border-[#EADBCE] text-xs font-bold py-3 px-6 rounded-full flex items-center justify-center gap-2 transition-colors"
            >
              <span>Track an Order</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-16 relative">
      {/* 1. CHECKOUT HEADER HERO */}
      <section className="bg-gradient-to-r from-[#FAF5EE] via-[#FFF8EE] to-[#FAF5EE] border-b border-[#F0E5D8] py-8 md:py-10">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <nav className="text-xs text-[#8C7A6B] flex items-center justify-center md:justify-start gap-2">
                <Link href="/" className="hover:text-[#8B1E2D]">
                  Home
                </Link>
                <span>&gt;</span>
                <Link href="/cart" className="hover:text-[#8B1E2D]">
                  Cart
                </Link>
                <span>&gt;</span>
                <span className="text-[#2B170B] font-semibold">Checkout</span>
              </nav>

              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#2B170B]">
                Checkout
              </h1>

              <div className="flex items-center justify-center md:justify-start gap-2">
                <Wheat className="w-4 h-4 text-[#D97706]" />
                <p className="text-xs sm:text-sm text-[#786558]">
                  Complete your order in a few simple steps.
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

      {/* 2. STEPPER PROGRESS BAR */}
      <section className="max-w-4xl mx-auto px-4">
        <div className="flex items-center justify-between relative">
          <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-0.5 bg-[#EADBCE] -z-0"></div>

          {[
            { id: "cart", label: "Cart", icon: ShoppingBag, completed: true },
            { id: "address", label: "Address", icon: MapPin, completed: true, active: true },
            { id: "delivery", label: "Delivery", icon: Calendar, completed: false },
            { id: "payment", label: "Payment", icon: CreditCard, completed: false },
            { id: "review", label: "Review", icon: CheckCircle2, completed: false },
          ].map((step, idx) => {
            const Icon = step.icon;
            return (
              <div key={idx} className="flex flex-col items-center gap-1.5 z-10 bg-[#FFFDF9] px-2">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                    step.active
                      ? "bg-[#3A1407] text-white ring-4 ring-[#3A1407]/20 shadow-md"
                      : step.completed
                      ? "bg-[#E58B23] text-white"
                      : "bg-[#FAF5EE] text-[#9E8B7C] border border-[#EADBCE]"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span
                  className={`text-[11px] font-semibold ${
                    step.active
                      ? "text-[#3A1407] font-bold"
                      : step.completed
                      ? "text-[#C2410C]"
                      : "text-[#9E8B7C]"
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. MAIN CHECKOUT FORM & SUMMARY */}
      <section className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: ADDRESS, SLOTS & PAYMENT */}
          <div className="lg:col-span-8 space-y-8">
            {/* 1. CONTACT & DELIVERY ADDRESS */}
            <div className="bg-white rounded-3xl p-6 border border-[#F0E5D8] shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#F0E5D8]">
                <div className="flex items-center gap-2 font-serif text-lg font-bold text-[#2B170B]">
                  <MapPin className="w-5 h-5 text-[#D97706]" />
                  <span>Contact &amp; Delivery Address</span>
                </div>
                {!session && (
                  <Link href="/login" className="text-xs font-bold text-[#8B1E2D] hover:underline">
                    Sign in for faster checkout
                  </Link>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {([
                  ["name", "Full name", "text", "name"],
                  ["phone", "Phone number", "tel", "tel"],
                  ["email", "Email address", "email", "email"],
                ] as const).map(([key, label, type, autoComplete]) => (
                  <label key={key} className={`space-y-1.5 ${key === "email" ? "md:col-span-2" : ""}`}>
                    <span className="text-xs font-bold text-[#2B170B] block">{label}</span>
                    <input
                      type={type}
                      autoComplete={autoComplete}
                      required
                      {...field(key)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#FAF5EE] border border-[#EADBCE] text-[#2B170B] focus:outline-none focus:border-[#D97706] focus:bg-white"
                    />
                  </label>
                ))}
                <label className="space-y-1.5 md:col-span-2">
                  <span className="text-xs font-bold text-[#2B170B] block">Delivery address</span>
                  <textarea
                    rows={2}
                    required
                    autoComplete="street-address"
                    placeholder="Street, suburb, city and postal code"
                    {...field("address")}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#FAF5EE] border border-[#EADBCE] text-[#2B170B] focus:outline-none focus:border-[#D97706] focus:bg-white"
                  />
                </label>
                <label className="space-y-1.5 md:col-span-2">
                  <span className="text-xs font-bold text-[#2B170B] block">
                    Order notes <span className="font-normal text-[#8C7A6B]">(optional)</span>
                  </span>
                  <input
                    type="text"
                    placeholder="Gate code, message for the cake card, allergies…"
                    {...field("notes")}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#FAF5EE] border border-[#EADBCE] text-[#2B170B] focus:outline-none focus:border-[#D97706] focus:bg-white"
                  />
                </label>
              </div>
            </div>

            {/* 2. DELIVERY DATE & TIME */}
            <div className="bg-white rounded-3xl p-6 border border-[#F0E5D8] shadow-xs space-y-6">
              <div className="flex items-center gap-2 font-serif text-lg font-bold text-[#2B170B] pb-3 border-b border-[#F0E5D8]">
                <Calendar className="w-5 h-5 text-[#D97706]" />
                <span>Delivery Date &amp; Time</span>
              </div>

              {/* Date selection pills */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#2B170B] uppercase tracking-wider block">
                  Select Delivery Day
                </label>
                <div className="flex items-center gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                  <DeliveryDays value={deliveryDate} onChange={setDeliveryDate} />
                </div>
              </div>

              {/* Time slot selection */}
              <div className="space-y-2 pt-2 border-t border-[#F5EDE3]">
                <label className="text-xs font-bold text-[#2B170B] uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#D97706]" />
                  <span>Select Delivery Slot</span>
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  {timeSlots.map((slot) => {
                    const isSelected = deliverySlot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setDeliverySlot(slot)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                          isSelected
                            ? "bg-[#D97706] text-white border-[#D97706] shadow-sm"
                            : "bg-white text-[#4A2D1B] border-[#EADBCE] hover:bg-[#FAF5EE]"
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 3. PAYMENT METHOD */}
            <div className="bg-white rounded-3xl p-6 border border-[#F0E5D8] shadow-xs space-y-4">
              <div className="flex items-center gap-2 font-serif text-lg font-bold text-[#2B170B] pb-3 border-b border-[#F0E5D8]">
                <CreditCard className="w-5 h-5 text-[#D97706]" />
                <span>Payment Method</span>
              </div>

              <div className="space-y-3">
                {([
                  { id: "cod", title: "Cash on Delivery", desc: "Pay in cash or by card when your order arrives", Icon: Wallet },
                  { id: "eft", title: "EFT / Bank Transfer", desc: "We'll send our banking details with your order confirmation", Icon: Building },
                  { id: "online", title: "Card Payment", desc: "Pay now by card on Payfast's secure page", Icon: Smartphone },
                ] as const).map(({ id, title, desc, Icon }) => (
                  <label
                    key={id}
                    className={`flex items-center justify-between p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                      paymentMethod === id
                        ? "border-[#D97706] bg-[#FFF8EE]"
                        : "border-[#F0E5D8] hover:border-[#EADBCE] bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentRadio"
                        checked={paymentMethod === id}
                        onChange={() => setPaymentMethod(id)}
                        className="accent-[#D97706]"
                      />
                      <Icon className="w-5 h-5 text-[#C2410C]" />
                      <div>
                        <h4 className="font-bold text-xs text-[#2B170B]">{title}</h4>
                        <p className="text-[11px] text-[#8C7A6B]">{desc}</p>
                      </div>
                    </div>
                    {id === "online" && (
                      <div className="hidden sm:flex items-center gap-2">
                        <VisaBadge />
                        <MastercardBadge />
                      </div>
                    )}
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: ORDER SUMMARY & PLACE ORDER BUTTON */}
          <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-[#F0E5D8] shadow-xs space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#F0E5D8]">
              <h3 className="font-serif text-lg font-bold text-[#2B170B]">Order Summary</h3>
              <span className="text-xs font-bold text-[#8C7A6B]">{cartCount} Items</span>
            </div>

            {cart.some((item) => hasEggChoice(item.product)) && (
              <p className="text-[11px] text-[#5C4535] bg-[#FFF6E5] border border-[#FDE68A] rounded-xl px-3 py-2">
                Our cakes can be baked Veg (eggless) or Non-Veg (with egg). Pick one for each cake before you pay.
              </p>
            )}

            {/* Selected Items Previews */}
            <div className="space-y-3 divide-y divide-[#F5EDE3] max-h-80 overflow-y-auto pr-1">
              {cart.map((item) => {
                let multiplier = 1;
                if (item.weight === "1kg") multiplier = 1.35;
                if (item.weight === "2kg") multiplier = 2.4;
                const unitPrice = Math.round(item.product.price * multiplier);

                return (
                  <div key={item.id} className="pt-3 first:pt-0 space-y-2">
                    <div className="flex items-center gap-3">
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="w-12 h-12 rounded-xl object-cover shrink-0 border border-[#EADBCE]"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-[#2B170B] truncate">
                          {item.product.name}
                        </p>
                        <p className="text-[10px] text-[#8C7A6B]">
                          {item.weight || "500g"} &bull; {item.isEggless ? "Veg (Eggless)" : "Non-Veg (With Egg)"} &bull; Qty {item.quantity}
                        </p>
                      </div>
                      <span className="text-xs font-bold text-[#2B170B]">
                        R{unitPrice * item.quantity}
                      </span>
                    </div>
                    {hasEggChoice(item.product) && (
                      <EggPreferenceToggle
                        size="xs"
                        isEggless={item.isEggless}
                        onChange={(veg) => setEggPreference(item.id, veg)}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Calculations */}
            <div className="space-y-2.5 text-xs pt-4 border-t border-[#F0E5D8]">
              <div className="flex items-center justify-between text-[#5C4535]">
                <span>Subtotal</span>
                <span className="font-bold text-[#2B170B]">R{cartSubtotal}</span>
              </div>
              <div className="flex items-center justify-between text-[#5C4535]">
                <span>Delivery Charges</span>
                <span className="font-bold text-[#2B170B]">
                  {deliveryCharge === 0 ? <span className="text-emerald-700">FREE</span> : `R${deliveryCharge}`}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex items-center justify-between text-emerald-700 font-bold">
                  <span>Coupon Discount</span>
                  <span>-R{discount}</span>
                </div>
              )}
            </div>

            {/* Total */}
            <div className="pt-4 border-t border-[#F0E5D8] space-y-1">
              <div className="flex items-baseline justify-between">
                <span className="font-serif font-bold text-base text-[#2B170B]">Total Amount</span>
                <span className="text-2xl font-bold text-[#8B1E2D]">R{totalAmount}</span>
              </div>
              <p className="text-[11px] text-[#8C7A6B]">Inclusive of all taxes</p>
            </div>

            {/* Submit Button */}
            <button
              onClick={handlePlaceOrder}
              disabled={cart.length === 0 || submitting}
              className="w-full bg-[#3A1407] hover:bg-[#250D04] disabled:opacity-50 text-white font-bold text-sm py-4 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg active:scale-98"
            >
              <Lock className="w-4 h-4 text-[#FBBF24]" />
              <span>{submitting ? "Placing your order…" : <>Place Order &middot; R{totalAmount} &rarr;</>}</span>
            </button>

            <p className="text-[11px] text-center text-[#8C7A6B] leading-relaxed">
              By placing your order you agree to our{" "}
              <Link href="/terms" target="_blank" className="underline hover:text-[#8B1E2D]">Terms</Link>,{" "}
              <Link href="/privacy-policy" target="_blank" className="underline hover:text-[#8B1E2D]">Privacy</Link>,{" "}
              <Link href="/refund-policy" target="_blank" className="underline hover:text-[#8B1E2D]">Refund</Link>,{" "}
              <Link href="/cancellation-policy" target="_blank" className="underline hover:text-[#8B1E2D]">Cancellation</Link> and{" "}
              <Link href="/delivery-policy" target="_blank" className="underline hover:text-[#8B1E2D]">Delivery</Link> policies.
            </p>

            {/* Security Promise */}
            <div className="flex items-center justify-center gap-2 text-[10px] text-[#8C7A6B] pt-2">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Secure checkout &bull; SSL Encrypted</span>
            </div>
            {formError && (
              <p role="alert" className="text-xs font-semibold text-[#8B1E2D] bg-[#FBEDEE] border border-[#E8B9BF] rounded-xl px-3 py-2">
                {formError}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 4. ORDER SUCCESS POPUP MODAL */}
      {placedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl p-8 max-w-lg w-full text-center relative shadow-2xl border border-[#F0E5D8] animate-scaleUp">
            {/* Close Button */}
            <button
              onClick={() => setPlacedOrder(null)}
              className="absolute top-4 right-4 p-2 text-[#8C7A6B] hover:text-[#2B170B] rounded-full hover:bg-[#FAF5EE]"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Illustrative Bag Graphic */}
            <div className="relative w-28 h-28 mx-auto mb-4 flex items-center justify-center">
              <div className="w-24 h-24 rounded-3xl bg-[#FFF6E5] border-2 border-[#E58B23] flex flex-col items-center justify-center shadow-lg relative">
                <ShoppingBag className="w-12 h-12 text-[#D97706]" />
                <div className="absolute -bottom-2 -right-2 w-9 h-9 rounded-full bg-[#D97706] text-white flex items-center justify-center shadow-md border-2 border-white">
                  <Check className="w-5 h-5 stroke-[3]" />
                </div>
              </div>
            </div>

            <h2 className="font-serif text-3xl font-bold text-[#2B170B]">
              Order Placed Successfully!
            </h2>

            <p className="text-xs sm:text-sm text-[#5C4535] mt-2 max-w-sm mx-auto leading-relaxed">
              Thank you for your order with <strong className="text-[#2B170B]">Sandton Bakery</strong>.
              Your oven-fresh treats are received and will be prepared with care.
            </p>

            {/* Order ID Box */}
            <div className="my-6 p-4 rounded-2xl bg-[#FFFBF5] border border-[#FDE68A] inline-block">
              <span className="text-[11px] uppercase tracking-wider text-[#9E8B7C] block font-bold">
                Order ID
              </span>
              <span className="font-serif text-2xl font-bold text-[#8B1E2D]">
                {placedOrder.code}
              </span>
              <span className="text-[11px] text-[#5C4535] block mt-1">
                Estimated Delivery: {formatDate(placedOrder.deliveryDate)} ({placedOrder.deliverySlot})
              </span>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/shop"
                onClick={() => setPlacedOrder(null)}
                className="w-full sm:w-auto bg-[#3A1407] hover:bg-[#250D04] text-white text-xs font-bold py-3 px-6 rounded-full flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Continue Shopping</span>
              </Link>

              <Link
                href={`/track-order?code=${encodeURIComponent(placedOrder.code)}`}
                onClick={() => setPlacedOrder(null)}
                className="w-full sm:w-auto bg-white hover:bg-[#FAF5EE] text-[#4A2D1B] border border-[#EADBCE] text-xs font-bold py-3 px-6 rounded-full flex items-center justify-center gap-2 transition-colors"
              >
                <span>View Order</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* 5. FEATURE STRIP */}
      <FeatureStrip />
    </div>
  );
}


// The next five delivery days. Rendered only in the browser (after the cart
// has loaded) so "today" is always the visitor's real today.
function DeliveryDays({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [dates] = useState(() =>
    Array.from({ length: 5 }, (_, i) => {
      const d = new Date(Date.now() + i * 86_400_000);
      return {
        value: isoDay(d),
        label: i === 0 ? "Today" : i === 1 ? "Tomorrow" : d.toLocaleDateString("en-ZA", { weekday: "short" }),
        date: d.toLocaleDateString("en-ZA", { day: "2-digit", month: "short" }),
      };
    })
  );
  const selected = value || dates[0].value;
  return (
    <>
      {dates.map((d) => {
        const isSelected = selected === d.value;
        return (
          <button
            key={d.value}
            type="button"
            onClick={() => onChange(d.value)}
            aria-pressed={isSelected}
            className={`px-4 py-2.5 rounded-2xl border text-center min-w-[5rem] transition-all ${
              isSelected
                ? "bg-[#3A1407] text-white border-[#3A1407] shadow-sm scale-102"
                : "bg-[#FAF5EE] text-[#4A2D1B] border-[#EADBCE] hover:bg-white"
            }`}
          >
            <span className="block text-[11px] font-bold">{d.label}</span>
            <span className="block text-[10px] opacity-80">{d.date}</span>
          </button>
        );
      })}
    </>
  );
}
