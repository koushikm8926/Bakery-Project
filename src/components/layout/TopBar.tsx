"use client";

import { MapPin, Sparkles, Truck, ShieldCheck, Phone } from "lucide-react";

export function TopBar() {
  return (
    <div className="bg-[#2D1308] text-[#F3E8DF] text-[12px] py-1.5 px-4 md:px-8 border-b border-[#4A2518]">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Store Location */}
        <div className="flex items-center gap-1.5 font-medium">
          <MapPin className="w-3.5 h-3.5 text-[#E58B23]" />
          <span>Sandton, Johannesburg</span>
        </div>

        {/* Value Propositions */}
        <div className="hidden lg:flex items-center gap-6 text-[12px] text-[#E0CFC2]">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#E58B23]" />
            <span>Freshly Baked Daily</span>
          </div>
          <span className="text-[#5E3624]">|</span>
          <div className="flex items-center gap-1.5">
            <Truck className="w-3.5 h-3.5 text-[#E58B23]" />
            <span>Same Day Delivery in Your Area</span>
          </div>
          <span className="text-[#5E3624]">|</span>
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#E58B23]" />
            <span>100% Quality & Freshness</span>
          </div>
        </div>

        {/* Customer Support Phone */}
        <div className="flex items-center gap-2 font-medium">
          <Phone className="w-3.5 h-3.5 text-[#E58B23]" />
          <a
            href="tel:+27633835284"
            className="hover:text-[#E58B23] transition-colors"
          >
            +27 63 383 5284
          </a>
        </div>
      </div>
    </div>
  );
}

