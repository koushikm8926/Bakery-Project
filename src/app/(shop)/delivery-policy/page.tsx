import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";
import { getStoreSettings } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Delivery Policy | Sandton Bakery",
  description:
    "Where Sandton Bakery delivers, delivery times and slots, delivery charges, and what happens if a delivery fails.",
};

const linkCls = "text-[#8B1E2D] font-semibold underline";

export default async function DeliveryPolicyPage() {
  // Fee, threshold and slots are set in the admin portal, so read them live.
  const { delivery } = await getStoreSettings();

  const sections: LegalSection[] = [
    {
      id: "service-area",
      heading: "Where We Deliver",
      body: (
        <>
          <p>
            We deliver across Sandton, Johannesburg and surrounding suburbs in Gauteng. If your
            address is outside our service area, we will contact you before baking and refund
            your order in full if we cannot deliver.
          </p>
          <p>
            You can also collect your order from our bakery at 54A Stiglingh Road, Edenburg,
            Sandton. Please choose this in the order notes at checkout.
          </p>
        </>
      ),
    },
    {
      id: "delivery-times",
      heading: "Delivery Days & Slots",
      body: (
        <>
          <p>
            We deliver seven days a week. At checkout you choose a delivery day (up to five days
            ahead) and one of these slots:
          </p>
          <ul>
            {delivery.slots.map((slot) => (
              <li key={slot}>{slot}</li>
            ))}
          </ul>
          <p>
            <strong>Same-day delivery</strong> is available for in-stock items. Order before
            2:00 PM to get an afternoon slot the same day. Custom cakes need at least 24
            hours&apos; notice, and multi-tier cakes 3 to 5 days.
          </p>
        </>
      ),
    },
    {
      id: "charges",
      heading: "Delivery Charges",
      body: (
        <ul>
          <li>
            Orders under R{delivery.freeAbove}: a flat delivery fee of{" "}
            <strong>R{delivery.charge}</strong>.
          </li>
          <li>
            Orders of R{delivery.freeAbove} or more: <strong>free delivery</strong>.
          </li>
          <li>
            The delivery fee is shown in your order summary before you pay. Collection from the
            bakery is free.
          </li>
        </ul>
      ),
    },
    {
      id: "handling",
      heading: "How We Deliver",
      body: (
        <p>
          Cakes are chilled, packed in reinforced boxes with anti-slip pads and carried in
          temperature-controlled vehicles. Our driver will call you when they are on the way. Please
          check your order when you receive it and refrigerate cream cakes straight away.
        </p>
      ),
    },
    {
      id: "receiving",
      heading: "Receiving Your Order",
      body: (
        <ul>
          <li>
            Please make sure someone is available at the address during your slot. Add gate codes
            or complex details in the order notes.
          </li>
          <li>
            If no one is available, the driver will try to call you and wait up to 10 minutes. We
            can leave the order with a security guard or neighbour only if you tell us to.
          </li>
          <li>
            If we still cannot deliver, we return the order to the bakery. You can collect it the
            same day or book a re-delivery, which is charged at the standard delivery fee.
          </li>
        </ul>
      ),
    },
    {
      id: "delays",
      heading: "Delays",
      body: (
        <p>
          We aim to deliver within your chosen slot. Traffic, load-shedding, severe weather or
          other events outside our control can occasionally cause delays. If your order will be
          late, we will let you know as soon as possible. If a delay caused by us means your order
          arrives too late to be used, contact us for a refund under our{" "}
          <Link href="/refund-policy" className={linkCls}>
            Refund Policy
          </Link>
          .
        </p>
      ),
    },
    {
      id: "problems",
      heading: "Damaged or Missing Items",
      body: (
        <p>
          If anything arrives damaged, wrong or missing, tell us within 2 hours of delivery with
          photos and your order number. See our{" "}
          <Link href="/refund-policy" className={linkCls}>
            Refund Policy
          </Link>{" "}
          for how we put it right. You can follow your order on the{" "}
          <Link href="/track-order" className={linkCls}>
            Track Order
          </Link>{" "}
          page.
        </p>
      ),
    },
  ];

  return (
    <LegalPage
      eyebrow="Fresh to Your Door"
      title="Delivery Policy"
      intro="Everything you need to know about where we deliver, when your order arrives and what it costs."
      lastUpdated="1 December 2026"
      sections={sections}
    />
  );
}
