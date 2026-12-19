import React, { Suspense } from "react";
import { TopBar } from "@/components/layout/TopBar";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SmoothScroll } from "@/components/motion/SmoothScroll";

// Storefront header, footer and smooth scrolling. Used by the (shop) layout
// and the 404 page; the admin portal has its own layout.
export function ShopFrame({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SmoothScroll />
      <TopBar />
      <Suspense fallback={<div className="h-16 bg-[#FFFDF9]" />}>
        <Navbar />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
