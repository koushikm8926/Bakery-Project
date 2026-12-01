import React from "react";
import Link from "next/link";
import Image from "next/image";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import {
  InstagramIcon,
  FacebookIcon,
  YouTubeIcon,
  WhatsAppIcon,
  PaymentBadgesPill,
} from "@/components/ui/BrandIcons";

export function Footer() {
  return (
    <footer className="bg-[#261006] text-[#D8C7B8] pt-14 pb-8 border-t-4 border-[#C2410C]">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-[#3E2114]">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="w-14 h-14 rounded-full bg-white p-1 shadow-md shrink-0 flex items-center justify-center hover:scale-105 transition-transform"
                aria-label="Sandton Bakery Home"
              >
                <Image
                  src="/images/logo.png"
                  alt="Sandton Bakery Official Logo"
                  width={54}
                  height={54}
                  className="w-full h-full object-contain"
                />
              </Link>
              <div>
                <h3 className="font-serif text-2xl font-bold text-white tracking-wide">
                  Sandton Bakery
                </h3>
                <p className="text-[11px] text-[#E58B23] uppercase tracking-widest font-semibold">
                  Freshly Baked with Love
                </p>
              </div>
            </div>

            <p className="text-sm text-[#BBA694] leading-relaxed max-w-sm">
              Sandton Bakery brings you a delightful range of freshly baked cakes,
              pastries, wholesome breads, and gourmet confections — crafted with
              the finest ingredients and a whole lot of love.
            </p>

            {/* Colorful Official Social Icons */}
            <div className="flex items-center gap-3.5 pt-3">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <InstagramIcon className="w-10 h-10" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
              >
                <FacebookIcon className="w-10 h-10" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
              >
                <YouTubeIcon className="w-10 h-10" />
              </a>
              <a
                href="https://wa.me/27633835284"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
              >
                <WhatsAppIcon className="w-10 h-10" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-serif text-base font-semibold text-white tracking-wide mb-4">
              Quick Links
            </h4>
            <ul className="space-y-2 text-sm text-[#BBA694]">
              <li>
                <Link href="/" className="hover:text-[#E58B23] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-[#E58B23] transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=cakes"
                  className="hover:text-[#E58B23] transition-colors"
                >
                  Signature Cakes
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=pastries"
                  className="hover:text-[#E58B23] transition-colors"
                >
                  Fresh Pastries
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=breads"
                  className="hover:text-[#E58B23] transition-colors"
                >
                  Artisanal Breads
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#E58B23] transition-colors">
                  Our Story &amp; Heritage
                </Link>
              </li>
              <li>
                <Link href="/custom-cake" className="hover:text-[#E58B23] transition-colors">
                  Custom Cakes
                </Link>
              </li>
            </ul>
          </div>

          {/* Help & Support */}
          <div>
            <h4 className="font-serif text-base font-semibold text-white tracking-wide mb-4">
              Help & Support
            </h4>
            <ul className="space-y-2 text-sm text-[#BBA694]">
              <li>
                <Link href="/account" className="hover:text-[#E58B23] transition-colors">
                  My Account
                </Link>
              </li>
              <li>
                <Link href="/track-order" className="hover:text-[#E58B23] transition-colors">
                  Track Order
                </Link>
              </li>
              <li>
                <Link href="/delivery-policy" className="hover:text-[#E58B23] transition-colors">
                  Shipping &amp; Delivery
                </Link>
              </li>
              <li>
                <Link href="/faqs" className="hover:text-[#E58B23] transition-colors">
                  FAQs &amp; Help
                </Link>
              </li>
            </ul>
          </div>

          {/* Get in Touch */}
          <div>
            <h4 className="font-serif text-base font-semibold text-white tracking-wide mb-4">
              Get in Touch
            </h4>
            <ul className="space-y-3 text-xs text-[#BBA694]">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#E58B23] shrink-0 mt-0.5" />
                <span>
                  54A Stiglingh Road, Edenburg,
                  Sandton 2191, South Africa
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#E58B23] shrink-0" />
                <a
                  href="tel:+27633835284"
                  className="hover:text-[#E58B23] transition-colors text-[13px]"
                >
                  +27 63 383 5284
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#E58B23] shrink-0" />
                <a
                  href="mailto:support@sandtonbakery.com"
                  className="hover:text-[#E58B23] transition-colors"
                >
                  support@sandtonbakery.com
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#E58B23] shrink-0" />
                <span>Mon - Sun: 8:00 AM – 10:00 PM</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#9E8978]">
          <p>© 2025 Sandton Bakery. All Rights Reserved.</p>

          <nav aria-label="Policies" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            <Link href="/terms" className="hover:text-[#E58B23]">
              Terms & Conditions
            </Link>
            <Link href="/privacy-policy" className="hover:text-[#E58B23]">
              Privacy Policy
            </Link>
            <Link href="/refund-policy" className="hover:text-[#E58B23]">
              Refund Policy
            </Link>
            <Link href="/cancellation-policy" className="hover:text-[#E58B23]">
              Cancellation Policy
            </Link>
            <Link href="/delivery-policy" className="hover:text-[#E58B23]">
              Delivery Policy
            </Link>
          </nav>

          {/* Official Colorful Payment Badges */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-medium text-[#BBA694]">We Accept:</span>
            <PaymentBadgesPill />
          </div>
        </div>
      </div>
    </footer>
  );
}
