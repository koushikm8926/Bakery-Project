import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Cancellation Policy | Sandton Bakery",
  description:
    "When and how you can cancel or reschedule a Sandton Bakery order, including custom cakes.",
};

const linkCls = "text-[#8B1E2D] font-semibold underline";

const sections: LegalSection[] = [
  {
    id: "standard-orders",
    heading: "Cancelling Standard Orders",
    body: (
      <>
        <p>
          You can cancel shop orders (cakes, pastries, breads and gift boxes) free of charge{" "}
          <strong>up to 4 hours before your delivery slot starts</strong>.
        </p>
        <p>
          Within 4 hours of the slot, your order is usually already being baked or packed, so we
          cannot cancel it. You may still be able to change the delivery address or the
          recipient&apos;s details. Just call us.
        </p>
      </>
    ),
  },
  {
    id: "custom-cakes",
    heading: "Cancelling Custom Cakes",
    body: (
      <>
        <p>
          Custom cakes are made to your design, so ingredients and decorations are prepared in
          advance:
        </p>
        <ul>
          <li>
            <strong>More than 24 hours before baking:</strong> free cancellation.
          </li>
          <li>
            <strong>Less than 24 hours before baking:</strong> 50% of the order value is charged to
            cover ingredients and decorations already prepared.
          </li>
          <li>
            <strong>Once baking has started:</strong> the order cannot be cancelled.
          </li>
        </ul>
        <p>We confirm the baking date for every custom cake when we accept the order.</p>
      </>
    ),
  },
  {
    id: "rescheduling",
    heading: "Rescheduling",
    body: (
      <p>
        You can move your delivery to another date or slot free of charge, as long as you ask
        before the cancellation window above closes. New slots depend on availability. Changes
        to a custom cake&apos;s design after we have accepted it may change the price or the
        earliest delivery date.
      </p>
    ),
  },
  {
    id: "cancellations-by-us",
    heading: "Cancellations by Sandton Bakery",
    body: (
      <>
        <p>We may need to cancel an order, for example when:</p>
        <ul>
          <li>An item or ingredient is unavailable and you do not want a substitute.</li>
          <li>The delivery address is outside our service area.</li>
          <li>A price was listed incorrectly, or we cannot verify payment.</li>
          <li>Severe weather or another event outside our control makes delivery unsafe.</li>
        </ul>
        <p>
          If we cancel, we will contact you straight away and refund the full amount you paid.
        </p>
      </>
    ),
  },
  {
    id: "how-to-cancel",
    heading: "How to Cancel or Reschedule",
    body: (
      <>
        <p>
          Call or WhatsApp us on +27 63 383 5284, or email support@sandtonbakery.com, with your
          order number. A cancellation is final once we confirm it back to you. You can check your
          order status on the{" "}
          <Link href="/track-order" className={linkCls}>
            Track Order
          </Link>{" "}
          page.
        </p>
      </>
    ),
  },
  {
    id: "refunds",
    heading: "Refunds for Cancelled Orders",
    body: (
      <p>
        Money owed to you for a cancelled order is refunded as described in our{" "}
        <Link href="/refund-policy" className={linkCls}>
          Refund Policy
        </Link>
        . Cash on Delivery orders cancelled before delivery have nothing to refund.
      </p>
    ),
  },
];

export default function CancellationPolicyPage() {
  return (
    <LegalPage
      eyebrow="Plans Change"
      title="Cancellation Policy"
      intro="Plans change, and we understand. Here's when you can cancel or reschedule an order, and what happens if we have to cancel."
      lastUpdated="1 December 2026"
      sections={sections}
    />
  );
}
