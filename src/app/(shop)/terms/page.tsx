import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Terms & Conditions | Sandton Bakery",
  description:
    "The terms that apply to orders placed with Sandton Bakery through our website, WhatsApp, telephone or other sales channels.",
};

const linkCls = "text-[#8B1E2D] font-semibold underline";

const sections: LegalSection[] = [
  {
    id: "about",
    heading: "About These Terms",
    body: (
      <p>
        These terms apply to orders placed with Sandton Bakery through our website, WhatsApp,
        telephone or other sales channels. By placing an order, you agree to these terms, subject
        to your rights under South African law. How we handle your personal information is
        explained in our{" "}
        <Link href="/privacy-policy" className={linkCls}>
          Privacy Policy
        </Link>
        .
      </p>
    ),
  },
  {
    id: "products",
    heading: "Products",
    body: (
      <p>
        We prepare and sell bakery products including cakes, bread, cookies, pastries and
        desserts. Product photographs are examples. Handmade products may vary slightly in colour,
        decoration, size or appearance. We will make reasonable efforts to supply products that
        match the description and agreed specifications.
      </p>
    ),
  },
  {
    id: "orders",
    heading: "Orders and Confirmation",
    body: (
      <p>
        An order is accepted only once Sandton Bakery has confirmed the products, price,
        collection or delivery arrangements and any required payment or deposit. For customised
        cakes, please check the spelling, wording, design, size, flavour and date in your
        confirmation. Changes may not be possible once preparation has started.
      </p>
    ),
  },
  {
    id: "prices-payment",
    heading: "Prices and Payment",
    body: (
      <p>
        Prices are quoted in South African rand (ZAR). Delivery fees and other applicable charges
        will be communicated before you confirm the order. Payment instructions and accepted
        methods will be provided when the order is confirmed. An order is secured only when the
        agreed payment or deposit has been received and confirmed.
      </p>
    ),
  },
  {
    id: "allergens",
    heading: "Ingredients and Allergens",
    body: (
      <p>
        Products may contain or come into contact with common allergens, including wheat/gluten,
        eggs, milk, soya, peanuts and tree nuts. Tell us about allergies or dietary requirements
        before ordering. We will share ingredient information available to us and take reasonable
        care, but cannot guarantee an allergen-free environment or absence of cross-contact.{" "}
        <strong>Do not order a product if its ingredients may be unsafe for you.</strong>
      </p>
    ),
  },
  {
    id: "customer-responsibilities",
    heading: "Customer Responsibilities",
    body: (
      <p>
        Please provide an accurate name, contact number, delivery address, access instructions and
        requested date. You are responsible for checking the order confirmation and ensuring
        someone is available to receive the order. Follow the storage, transport and serving
        instructions supplied.
      </p>
    ),
  },
  {
    id: "availability",
    heading: "Availability and Substitutions",
    body: (
      <p>
        Products are subject to ingredient and production availability. If we cannot supply an
        item as confirmed, we will contact you to discuss an alternative, revised date or refund,
        as appropriate. We will not make a material substitution without your agreement.
      </p>
    ),
  },
  {
    id: "related-policies",
    heading: "Cancellations, Refunds and Delivery",
    body: (
      <p>
        Cancellations are covered by our{" "}
        <Link href="/cancellation-policy" className={linkCls}>
          Cancellation Policy
        </Link>
        , refunds and remedies by our{" "}
        <Link href="/refund-policy" className={linkCls}>
          Refund Policy
        </Link>
        , and delivery areas, fees and timelines by our{" "}
        <Link href="/delivery-policy" className={linkCls}>
          Delivery Policy
        </Link>
        .
      </p>
    ),
  },
  {
    id: "consumer-rights",
    heading: "Consumer Rights and Contact",
    body: (
      <p>
        Nothing in these terms limits a right or remedy that cannot lawfully be limited under
        South African law, including the Consumer Protection Act 68 of 2008 and the Electronic
        Communications and Transactions Act 25 of 2002. Your statutory rights remain unaffected if
        goods are defective, unsafe or do not meet the agreed description. Contact us on{" "}
        <a href="tel:+27633835284" className={linkCls}>
          063 383 5284
        </a>{" "}
        (call or{" "}
        <a href="https://wa.me/27633835284" target="_blank" rel="noreferrer" className={linkCls}>
          WhatsApp
        </a>
        ) or through our{" "}
        <Link href="/contact" className={linkCls}>
          Contact page
        </Link>
        .
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="The Fine Print"
      title="Terms & Conditions"
      intro="These terms explain how ordering, payment, allergens and substitutions work when you buy from Sandton Bakery."
      lastUpdated="11 December 2026"
      sections={sections}
    />
  );
}
