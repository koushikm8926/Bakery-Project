import type { Metadata } from "next";
import { Suspense } from "react";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { TopBar } from "@/components/layout/TopBar";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Toast } from "@/components/ui/Toast";
import { MotionProvider } from "@/components/motion/MotionProvider";

// Runs before first paint: marks the document as motion-capable so hero
// elements can start hidden without flashing. Skipped for reduced motion.
const motionFlagScript = `try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("motion-ok")}catch(e){}`;

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sandton Bakery | Freshly Baked Happiness",
  description:
    "Artisanal cakes, irresistible pastries, wholesome breads and gourmet treats crafted with premium ingredients.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${jakarta.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionFlagScript }} />
      </head>
      <body className="font-sans antialiased bg-[#FFFDF9] text-[#2B170B] min-h-screen flex flex-col">
        <MotionProvider>
        <CartProvider>
          <TopBar />
          <Suspense fallback={<div className="h-16 bg-[#FFFDF9]" />}>
            <Navbar />
          </Suspense>
          <main className="flex-1">{children}</main>
          <Footer />
          <Toast />
        </CartProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
