import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { Toast } from "@/components/ui/Toast";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { CatalogProvider } from "@/context/CatalogContext";
import { getCatalog, getStoreSettings } from "@/lib/catalog";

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

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [catalog, settings] = await Promise.all([getCatalog(), getStoreSettings()]);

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
          <CatalogProvider value={{ ...catalog, settings }}>
            <CartProvider>
              {children}
              <Toast />
            </CartProvider>
          </CatalogProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
