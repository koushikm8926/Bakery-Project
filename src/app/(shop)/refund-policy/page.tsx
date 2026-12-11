import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Refund Policy | Sandton Bakery",
  description:
    "What to do if a Sandton Bakery order is incorrect or damaged, and how and when approved refunds are paid.",
};

const linkCls = "text-[#8B1E2D] font-semibold underline";

const sections: LegalSection[] = [
  {
    id: "incorrect-damaged",
    heading: "Incorrect, Damaged or Unsatisfactory Orders",
    body: (
      <>
        <p>
          Please inspect your order on receipt. If it is incorrect, damaged, unsafe or does not
          match the agreed order, contact us as soon as reasonably possible,{" "}
          <strong>preferably within 24 hours</strong>, with your order details and clear
          photographs where relevant.
        </p>
        <p>
          We will investigate and, where required by law, arrange an appropriate remedy, which may
          include a replacement, price reduction or refund.
        </p>
      </>
    ),
  },
  {
    id: "cancellations",
    heading: "Refunds for Cancelled Orders",
    body: (
      <p>
        If you cancel an order, we assess it fairly, may deduct only reasonable costs actually
        incurred for that specific order where permitted by law, and refund any remaining balance.
        A deposit is not automatically non-refundable. See our{" "}
        <Link href="/cancellation-policy" className={linkCls}>
          Cancellation Policy
        </Link>{" "}
        for notice periods and details.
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
    id: "refund-timing",
    heading: "Refund Method and Timing",
    body: (
      <p>
        Approved refunds will normally be processed using the original payment method where
        reasonably possible. We aim to initiate an agreed refund within{" "}
        <strong>7–10 business days</strong> after receiving the information reasonably needed to
        process it. Banks or payment providers may take additional time. Any statutory refund
        period or remedy takes precedence.
      </p>
    ),
  },
  {
    id: "how-to-request",
    heading: "How to Request a Refund",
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
          <li>a brief explanation, with photographs if the order is damaged or incorrect.</li>
        </ul>
        <p>We will acknowledge your request and explain the next steps.</p>
      </>
    ),
  },
  {
    id: "consumer-rights",
    heading: "Your Statutory Rights",
    body: (
      <p>
        This policy does not limit any right or remedy you have under the Consumer Protection Act
        68 of 2008 or the Electronic Communications and Transactions Act 25 of 2002. Your
        statutory rights remain unaffected if goods are defective, unsafe or do not meet the
        agreed description.
      </p>
    ),
  },
];

export default function RefundPolicyPage() {
  return (
    <LegalPage
      eyebrow="Fair & Simple"
      title="Refund Policy"
      intro="If something isn't right with your order, tell us and we'll put it right. Here's what to do and how refunds are paid."
      lastUpdated="11 December 2026"
      sections={sections}
    />
  );
}
