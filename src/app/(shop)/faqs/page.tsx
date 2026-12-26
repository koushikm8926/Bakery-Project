"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  HelpCircle,
  Search,
  ChevronDown,
  ChevronUp,
  Phone,
  MessageCircle,
  Wheat,
  Sparkles,
} from "lucide-react";
import { FeatureStrip } from "@/components/layout/FeatureStrip";

interface FAQItem {
  question: string;
  answer: string;
  category: "delivery" | "ingredients" | "custom" | "payments";
}

const FAQ_DATA: FAQItem[] = [
  {
    category: "delivery",
    question: "How long does delivery take? Do you offer same-day delivery?",
    answer:
      "Available standard bakery items usually take 1–3 business days after your order and payment are confirmed. Same-day or urgent orders are possible only if we expressly confirm them, and availability is not guaranteed. We agree an estimated delivery date and, where possible, a delivery window before confirming your order. See our Delivery Policy for full details.",
  },
  {
    category: "delivery",
    question: "How are cakes transported safely without getting damaged?",
    answer:
      "All our celebration cakes are chilled, secured in heavy-duty reinforced corrugated boxes with internal anti-slip pads, and transported in temperature-controlled vehicles. Complimentary wooden cake knives and sparklers are included.",
  },
  {
    category: "ingredients",
    question: "Are your bakes 100% vegetarian / eggless?",
    answer:
      "A large selection of our catalog is certified 100% Eggless (Vegetarian). Look for the green '🌱 Eggless' badge on product cards. Our eggless cakes use fresh organic curd, condensed milk, and pure extracts to guarantee an exceptionally moist and tender sponge.",
  },
  {
    category: "ingredients",
    question: "How should I store my cake, and what is its shelf life?",
    answer:
      "Fresh cream and chocolate truffle cakes should be stored in the refrigerator between 4°C - 8°C and consumed within 48 to 72 hours. For the best flavor and melt-in-the-mouth texture, bring chocolate cakes to room temperature 15 minutes before cutting.",
  },
  {
    category: "ingredients",
    question: "Do you cater to nut or gluten allergies?",
    answer:
      "Our products may contain or come into contact with common allergens, including wheat/gluten, eggs, milk, soya, peanuts and tree nuts. Please tell us about allergies or dietary requirements before ordering. We take reasonable care, but cannot guarantee an allergen-free environment or absence of cross-contact, so please do not order a product if its ingredients may be unsafe for you.",
  },
  {
    category: "custom",
    question: "How far in advance should I order a custom celebration cake?",
    answer:
      "Customised cakes usually take 3–5 business days after the design, date and payment/deposit are confirmed. Large, themed or special-event orders usually need 5–7 business days or longer, depending on complexity. Please order early for weekends, public holidays and busy celebration periods.",
  },
  {
    category: "payments",
    question: "What payment methods do you accept?",
    answer:
      "You can pay Cash on Delivery (cash or card when your order arrives), by EFT / bank transfer, or by credit or debit card on Payfast's secure payment page at checkout. All online transactions are SSL encrypted.",
  },
  {
    category: "payments",
    question: "Can I cancel or reschedule my order?",
    answer:
      "Please contact us as soon as possible. We ask for at least 24 hours' notice before collection/delivery for standard bakery orders and 72 hours for customised cakes or special-event orders. Where permitted by law we may deduct reasonable costs already incurred for your order and refund the balance; a deposit is not automatically non-refundable. See our Cancellation Policy and Refund Policy for full details.",
  },
];

export default function FAQPage() {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const filteredFaqs = FAQ_DATA.filter((item) => {
    if (activeCategory !== "all" && item.category !== activeCategory) {
      return false;
    }
    if (
      searchQuery &&
      !item.question.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !item.answer.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-12 pb-16">
      {/* 1. HEADER BANNER */}
      <section className="bg-gradient-to-r from-[#FAF5EE] via-[#FFF8EE] to-[#FAF5EE] border-b border-[#F0E5D8] py-10 md:py-14 text-center">
        <div className="max-w-4xl mx-auto px-4 space-y-4">
          <nav className="text-xs text-[#8C7A6B] flex items-center justify-center gap-2">
            <Link href="/" className="hover:text-[#8B1E2D]">
              Home
            </Link>
            <span>&gt;</span>
            <span className="text-[#2B170B] font-semibold">FAQs &amp; Help</span>
          </nav>

          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#2B170B]">
            Frequently Asked Questions
          </h1>

          <p className="text-xs sm:text-sm text-[#786558] max-w-lg mx-auto">
            Everything you need to know about our fresh bakes, delivery promises, allergen safety,
            and custom cake crafting.
          </p>

          {/* Search Box */}
          <div className="max-w-md mx-auto pt-2">
            <div className="relative">
              <Search className="w-4 h-4 text-[#9E8B7C] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search questions (e.g. eggless, delivery time, cancellation)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-full bg-white border border-[#EADBCE] text-xs sm:text-sm text-[#2B170B] placeholder-[#9E8B7C] focus:outline-none focus:border-[#C2410C] shadow-sm"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. CATEGORY PILLS */}
      <section className="max-w-4xl mx-auto px-4">
        <div className="flex items-center justify-center gap-2.5 overflow-x-auto pb-2 no-scrollbar">
          {[
            { id: "all", label: "All Questions" },
            { id: "delivery", label: "Orders & Delivery" },
            { id: "ingredients", label: "Ingredients & Shelf Life" },
            { id: "custom", label: "Custom Cakes" },
            { id: "payments", label: "Payments & Refunds" },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
                activeCategory === cat.id
                  ? "bg-[#3A1407] text-white shadow-sm"
                  : "bg-white text-[#4A2D1B] border border-[#F0E5D8] hover:bg-[#FAF5EE]"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      {/* 3. ACCORDION LIST */}
      <section className="max-w-4xl mx-auto px-4 space-y-4">
        {filteredFaqs.length > 0 ? (
          filteredFaqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-[#F0E5D8] overflow-hidden shadow-xs transition-all"
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 font-serif font-bold text-sm sm:text-base text-[#2B170B] hover:text-[#8B1E2D] transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <HelpCircle className="w-4 h-4 text-[#D97706] shrink-0" />
                    <span>{faq.question}</span>
                  </span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-[#8C7A6B] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#8C7A6B] shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 text-xs sm:text-sm text-[#5C4535] leading-relaxed border-t border-[#FAF5EE] pt-3 animate-fadeIn">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="text-center py-12 bg-white rounded-3xl border border-[#F0E5D8] p-6 space-y-2">
            <p className="font-serif font-bold text-base text-[#2B170B]">
              No questions found matching your search
            </p>
            <p className="text-xs text-[#8C7A6B]">
              Try searching with other keywords or reach out directly to our customer team.
            </p>
          </div>
        )}
      </section>

      {/* 4. NEED MORE HELP? */}
      <section className="max-w-4xl mx-auto px-4">
        <div className="bg-[#FAF5EE] rounded-3xl p-8 border border-[#EADBCE] text-center space-y-4">
          <h3 className="font-serif text-2xl font-bold text-[#2B170B]">
            Still Have Questions?
          </h3>
          <p className="text-xs sm:text-sm text-[#786558] max-w-md mx-auto">
            Our bakery concierge team is online 7 days a week from 8:00 AM to 10:00 PM to help you
            with cake orders, customization, or delivery details.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <a
              href="tel:+27633835284"
              className="inline-flex items-center gap-2 bg-[#3A1407] hover:bg-[#250D04] text-white text-xs font-bold px-6 py-3 rounded-full transition-colors shadow-sm"
            >
              <Phone className="w-4 h-4 text-[#FBBF24]" />
              <span>Call +27 63 383 5284</span>
            </a>

            <a
              href="https://wa.me/27633835284"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs font-bold px-6 py-3 rounded-full transition-all shadow-sm hover:scale-105"
            >
              <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
              </svg>
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* 5. FEATURE STRIP */}
      <FeatureStrip />
    </div>
  );
}

