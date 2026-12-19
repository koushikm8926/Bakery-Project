import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";
import { getStoreSettings } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Delivery Policy | Sandton Bakery",
  description:
    "Sandton Bakery delivery areas and fees, estimated lead times, receiving your order, and what happens if a delivery is delayed.",
};

const linkCls = "text-[#8B1E2D] font-semibold underline";

const LEAD_TIMES = [
  {
    type: "Available standard bakery items",
    time: "Usually 1–3 business days after order and payment confirmation, subject to availability.",
  },
  {
    type: "Customised cakes",
    time: "Usually 3–5 business days after design, date and payment/deposit are confirmed.",
  },
  {
    type: "Large, themed or special-event orders",
    time: "Usually 5–7 business days or longer, depending on complexity and capacity.",
  },
  {
    type: "Same-day or urgent orders",
    time: "Only if expressly confirmed; availability is not guaranteed.",
  },
];

export default async function DeliveryPolicyPage() {
  // Fee and free-delivery threshold are set in the admin portal, so read them live.
  const { delivery } = await getStoreSettings();

  const sections: LegalSection[] = [
    {
      id: "areas-fees",
      heading: "Delivery Areas and Fees",
      body: (
        <>
          <p>
            Delivery availability depends on the address, product, order size and available
            capacity. <Link href="/contact" className={linkCls}>Contact us</Link> or check at
            checkout to confirm whether we deliver to your area. Collection arrangements, where
            offered, will be confirmed with your order.
          </p>
          <p>
            Any delivery fee will be quoted before you confirm and pay. Our standard delivery fee
            is currently <strong>R{delivery.charge}</strong>, with free delivery on orders of{" "}
            <strong>R{delivery.freeAbove}</strong> or more.
          </p>
        </>
      ),
    },
    {
      id: "lead-times",
      heading: "Estimated Delivery Timelines",
      body: (
        <>
          <p>
            The following are planning estimates only and must be confirmed with Sandton Bakery
            when ordering:
          </p>
          <div className="overflow-x-auto rounded-xl border border-[#F0E3D3]">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#3B190B] text-[#FFF8EE]">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Order type
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Suggested notice / lead time
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E3D3]">
                {LEAD_TIMES.map((row) => (
                  <tr key={row.type} className="bg-[#FFFBF5]">
                    <td className="px-4 py-3 font-medium text-[#2B170B] align-top sm:w-2/5">
                      {row.type}
                    </td>
                    <td className="px-4 py-3 align-top">{row.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ),
    },
    {
      id: "date-time",
      heading: "Delivery Date and Time",
      body: (
        <p>
          We will agree an estimated delivery date and, where possible, a delivery window before
          confirming the order. Please order early for weekends, public holidays and busy
          celebration periods. An estimate is not a guaranteed time unless we expressly confirm it
          as such.
        </p>
      ),
    },
    {
      id: "receiving",
      heading: "Address and Receiving the Order",
      body: (
        <p>
          You must provide a complete and accurate address, working contact number and access
          instructions. Please ensure you or an authorised recipient is available. If nobody is
          available, we will contact you to agree what can reasonably be done. Any second delivery
          attempt or redelivery fee will be communicated and agreed before it is charged.
        </p>
      ),
    },
    {
      id: "handling",
      heading: "Handling Cakes and Fresh Products",
      body: (
        <p>
          We package products with reasonable care for transport. Keep cakes level and handle them
          carefully. Follow storage instructions supplied and refrigerate products where
          instructed. After delivery and acceptance, store products as directed. We are not
          responsible for damage caused after acceptance by improper handling or storage.
        </p>
      ),
    },
    {
      id: "delays",
      heading: "Delays and Failed Delivery",
      body: (
        <p>
          Traffic, severe weather, vehicle problems, high order volumes or events outside our
          reasonable control may affect delivery. If we become aware of a significant delay, we
          will contact you with an update and, where possible, a revised estimate. If we cannot
          fulfil the order within the agreed or legally applicable period, your cancellation and
          refund rights under applicable law remain available.
        </p>
      ),
    },
    {
      id: "inspection",
      heading: "Inspection and Delivery Enquiries",
      body: (
        <p>
          Please check your order on arrival and notify us promptly if it is damaged, incorrect or
          incomplete (see our{" "}
          <Link href="/refund-policy" className={linkCls}>
            Refund Policy
          </Link>
          ). Goods remain our responsibility until delivery is completed and accepted, subject to
          applicable law. For delivery availability, timing or updates, call or{" "}
          <a href="https://wa.me/27633835284" target="_blank" rel="noreferrer" className={linkCls}>
            WhatsApp
          </a>{" "}
          <a href="tel:+27633835284" className={linkCls}>
            063 383 5284
          </a>
          , or follow your order on the{" "}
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
      intro="Where we deliver, how much notice we need, and what to expect when your order arrives."
      lastUpdated="11 December 2026"
      sections={sections}
    />
  );
}
