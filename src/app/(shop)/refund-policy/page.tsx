import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Refund Policy | Sandton Bakery",
  description:
    "When Sandton Bakery refunds or replaces an order, and how and when refunds are paid.",
};

const linkCls = "text-[#8B1E2D] font-semibold underline";

const sections: LegalSection[] = [
  {
    id: "eligibility",
    heading: "When You Can Get a Refund",
    body: (
      <>
        <p>Because our products are fresh and perishable, we offer refunds when:</p>
        <ul>
          <li>
            You cancel within the windows set out in our{" "}
            <Link href="/cancellation-policy" className={linkCls}>
              Cancellation Policy
            </Link>
            .
          </li>
          <li>We cancel your order for any reason.</li>
          <li>Your order arrives damaged, incorrect or incomplete.</li>
          <li>Your order is delivered significantly late because of us.</li>
        </ul>
      </>
    ),
  },
  {
    id: "quality-issues",
    heading: "Damaged, Wrong or Missing Items",
    body: (
      <>
        <p>
          If something isn&apos;t right with your order, tell us{" "}
          <strong>within 2 hours of delivery</strong> and:
        </p>
        <ul>
          <li>Share clear photos of the product and its packaging.</li>
          <li>Include your order number.</li>
          <li>Keep the product until we have reviewed your complaint.</li>
        </ul>
        <p>
          After checking, we will offer a free replacement, store credit or a full refund for the
          affected items. The choice is yours where a replacement can be delivered in time.
        </p>
      </>
    ),
  },
  {
    id: "non-refundable",
    heading: "Non-Refundable Cases",
    body: (
      <ul>
        <li>Orders that could not be delivered because of a wrong address or no one available.</li>
        <li>Personal taste preferences, once the product matches its description.</li>
        <li>
          Small differences in colour or decoration on handcrafted and custom cakes that do not
          change the agreed design.
        </li>
        <li>Products damaged after delivery because of improper storage or handling.</li>
        <li>Complaints raised more than 2 hours after delivery.</li>
      </ul>
    ),
  },
  {
    id: "refund-timeline",
    heading: "How Refunds Are Paid",
    body: (
      <>
        <p>
          We process approved refunds within <strong>2 business days</strong>. Refunds go back to
          your original payment method:
        </p>
        <ul>
          <li>
            <strong>Card payments:</strong> reversed to the same card. Your bank usually shows it
            within 5 to 7 business days.
          </li>
          <li>
            <strong>EFT / bank transfer:</strong> paid back to your bank account within 2 to 3
            business days. We will ask you to confirm your banking details.
          </li>
          <li>
            <strong>Cash on Delivery:</strong> refunded by EFT to a bank account you nominate.
          </li>
        </ul>
        <p>If you choose store credit instead, it is added to your account immediately.</p>
      </>
    ),
  },
  {
    id: "how-to-request",
    heading: "How to Request a Refund",
    body: (
      <p>
        Call or WhatsApp us on +27 63 383 5284, or email support@sandtonbakery.com with your order
        number and, for quality issues, photos of the product. We reply within one business day.
      </p>
    ),
  },
  {
    id: "consumer-rights",
    heading: "Your Statutory Rights",
    body: (
      <p>
        This policy does not affect your rights under the Consumer Protection Act, 2008 or the
        Electronic Communications and Transactions Act, 2002. Where the law gives you more
        protection, the law applies.
      </p>
    ),
  },
];

export default function RefundPolicyPage() {
  return (
    <LegalPage
      eyebrow="Fair & Simple"
      title="Refund Policy"
      intro="If something goes wrong with your order, we'll make it right. Here's when we refund and how the money gets back to you."
      lastUpdated="1 December 2026"
      sections={sections}
    />
  );
}
