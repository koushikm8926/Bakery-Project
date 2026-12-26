import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { CheckCircle2, Clock, CreditCard, XCircle } from "lucide-react";
import { queryOne } from "@/lib/db";
import { formatRand } from "@/lib/format";
import { createPayfastPayment, orderCodeFromToken } from "@/lib/payfast";
import { PayfastForm } from "@/components/payment/PayfastForm";
import { PaymentPoller } from "@/components/payment/PaymentPoller";

export const metadata: Metadata = {
  title: "Payment | Sandton Bakery",
  robots: { index: false, follow: false },
  referrer: "origin", // the link itself gives access to this page
};

type Props = {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default function PaymentPage(props: Props) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center bg-white rounded-3xl border border-[#F0E5D8] shadow-sm p-8 space-y-4">
        <Suspense fallback={<p className="text-sm text-[#5C4535]">Loading your payment…</p>}>
          <PaymentStatus {...props} />
        </Suspense>
      </div>
    </div>
  );
}

async function PaymentStatus({ params, searchParams }: Props) {
  const [{ token }, search] = await Promise.all([params, searchParams]);
  const code = orderCodeFromToken(token);
  if (!code) notFound();
  await connection(); // payment status must always be current
  const order = await queryOne<{
    total: number; status: string; payment_method: string; payment_status: string;
    customer_name: string; customer_email: string;
  }>(
    `select total, status, payment_method, payment_status, customer_name, customer_email
       from orders where code = $1`,
    [code]
  );
  if (!order) notFound();

  const trackLink = (
    <Link
      href={`/track-order?code=${encodeURIComponent(code)}`}
      className="block text-xs font-bold text-[#8B1E2D] hover:underline"
    >
      Track this order
    </Link>
  );
  const summary = (
    <p className="p-4 rounded-2xl bg-[#FFFBF5] border border-[#FDE68A] text-sm text-[#5C4535]">
      Order <strong className="text-[#2B170B]">{code}</strong> ·{" "}
      <strong className="text-[#8B1E2D]">{formatRand(order.total)}</strong>
    </p>
  );

  if (order.payment_status === "paid") {
    return (
      <>
        <CheckCircle2 className="w-14 h-14 mx-auto text-emerald-600" />
        <h1 className="font-serif text-2xl font-bold text-[#2B170B]">Payment received</h1>
        <p className="text-sm text-[#5C4535]">Thank you! Your order is paid and with our bakers.</p>
        {summary}
        {trackLink}
      </>
    );
  }

  const payment =
    order.status !== "cancelled" && order.payment_method === "online" && order.payment_status === "unpaid"
      ? createPayfastPayment({
          code,
          total: order.total,
          customerName: order.customer_name,
          customerEmail: order.customer_email,
        })
      : null;

  if (!payment) {
    return (
      <>
        <XCircle className="w-14 h-14 mx-auto text-[#8B1E2D]" />
        <h1 className="font-serif text-2xl font-bold text-[#2B170B]">This order can&apos;t be paid online</h1>
        <p className="text-sm text-[#5C4535]">Please contact us if you have a question about this payment.</p>
        {summary}
        {trackLink}
      </>
    );
  }

  if (search.returned) {
    return (
      <>
        <PaymentPoller />
        <Clock className="w-14 h-14 mx-auto text-[#D97706]" />
        <h1 className="font-serif text-2xl font-bold text-[#2B170B]">Confirming your payment</h1>
        <p className="text-sm text-[#5C4535]" role="status">
          We&apos;re waiting for Payfast to confirm your payment. This usually takes a few seconds. If you&apos;ve
          already paid, please don&apos;t pay again.
        </p>
        {summary}
        {trackLink}
        <Link href={`/payment/${token}`} className="block text-xs text-[#8C7A6B] hover:underline">
          Didn&apos;t finish paying?
        </Link>
      </>
    );
  }

  return (
    <>
      <CreditCard className="w-14 h-14 mx-auto text-[#D97706]" />
      <h1 className="font-serif text-2xl font-bold text-[#2B170B]">
        {search.cancelled ? "Payment not completed" : "Pay for your order"}
      </h1>
      <p className="text-sm text-[#5C4535]">
        {search.cancelled
          ? "Your order is saved but not paid yet. You can try again whenever you're ready."
          : "You'll pay securely on Payfast, then come back here."}
      </p>
      {summary}
      <PayfastForm payment={payment} label={`Pay ${formatRand(order.total)}`} />
      {trackLink}
    </>
  );
}
