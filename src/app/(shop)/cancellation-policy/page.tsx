import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Cancellation Policy | Sandton Bakery",
  description:
    "How to cancel a Sandton Bakery order, the notice we ask for, and how deposits and work already completed are handled.",
};

const linkCls = "text-[#8B1E2D] font-semibold underline";

const sections: LegalSection[] = [
  {
    id: "change-of-mind",
    heading: "Change-of-Mind Cancellations",
    body: (
      <>
        <p>
          Please contact us as soon as possible if you need to cancel. As a requested notice
          period, please give at least:
        </p>
        <ul>
          <li>
            <strong>24 hours</strong> before collection/delivery for standard bakery orders; and
          </li>
          <li>
            <strong>72 hours</strong> for customised cakes or special-event orders.
          </li>
        </ul>
        <p>These notice periods do not waive any rights you have under applicable law.</p>
      </>
    ),
  },
  {
    id: "deposits",
    heading: "Deposits and Work Already Completed",
    body: (
      <p>
        We assess cancellations fairly. Where permitted by law, we may deduct reasonable costs
        actually incurred or committed for that specific order, such as ingredients bought
        specifically for it, personalised decorations or work already completed. We will explain
        any deduction and refund any remaining balance.{" "}
        <strong>A deposit is not automatically non-refundable.</strong>
      </p>
    ),
  },
  {
    id: "late-cancellations",
    heading: "Late Cancellations and Prepared Orders",
    body: (
      <p>
        If an order has already been baked, decorated, personalised or dispatched, cancellation
        may no longer be practical. We will consider the stage of preparation, costs reasonably
        incurred and available options. Statutory consumer rights are not affected.
      </p>
    ),
  },
  {
    id: "perishable-customised",
    heading: "Perishable and Customised Products",
    body: (
      <p>
        Freshly baked goods are perishable, and some cakes are made to a customer&apos;s
        specifications or personalised. They may not be suitable for return simply because a
        customer changes their mind. This does not remove your rights if goods are defective,
        unsafe, not as described or otherwise covered by consumer law. The ECTA online cooling-off
        right has exceptions, including certain foodstuffs and goods made to a consumer&apos;s
        specifications or likely to deteriorate rapidly; whether an exception applies depends on
        the transaction.
      </p>
    ),
  },
  {
    id: "how-to-cancel",
    heading: "How to Request a Cancellation",
    body: (
      <>
        <p>
          Call or{" "}
          <a href="https://wa.me/27633835284" target="_blank" rel="noreferrer" className={linkCls}>
            WhatsApp
          </a>{" "}
          <a href="tel:+27633835284" className={linkCls}>
            063 383 5284
          </a>
          . Please include:
        </p>
        <ul>
          <li>your name;</li>
          <li>your order number, if available;</li>
          <li>the order date and the collection/delivery date; and</li>
          <li>a brief explanation.</li>
        </ul>
        <p>
          We will acknowledge your request and explain the next steps. Any money owed to you is
          refunded as described in our{" "}
          <Link href="/refund-policy" className={linkCls}>
            Refund Policy
          </Link>
          .
        </p>
      </>
    ),
  },
];

export default function CancellationPolicyPage() {
  return (
    <LegalPage
      eyebrow="Plans Change"
      title="Cancellation Policy"
      intro="Plans change, and we understand. Here's the notice we ask for, how we treat deposits and what happens once an order is already being prepared."
      lastUpdated="11 December 2026"
      sections={sections}
    />
  );
}
