"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Check, Heart, ShoppingBag, Star } from "lucide-react";
import { Product, unitPrice, wasPrice } from "@/data/products";
import { useCart } from "@/context/CartContext";

interface ProductCardProps {
  product: Product;
  showBadge?: "new" | "bestseller";
}

export function ProductCard({ product, showBadge }: ProductCardProps) {
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const isFavorite = isInWishlist(product.id);
  const [justAdded, setJustAdded] = useState(false);
  const addedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (addedTimer.current) clearTimeout(addedTimer.current);
  }, []);

  const handleAdd = () => {
    addToCart(product, 1);
    setJustAdded(true);
    if (addedTimer.current) clearTimeout(addedTimer.current);
    addedTimer.current = setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    // Outer wrapper is left free for scroll-reveal transforms; the inner
    // motion layer owns the hover lift so the two never fight.
    <div className="h-full">
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 320, damping: 24, mass: 0.7 }}
      className="group h-full bg-white rounded-2xl border border-[#F0E5D8] overflow-hidden shadow-sm hover:shadow-[0_22px_40px_-18px_rgba(58,20,7,0.35)] hover:border-[#EAD3BC] transition-[box-shadow,border-color] duration-500 flex flex-col"
    >
      {/* Product Image & Badges */}
      <div className="relative aspect-square overflow-hidden bg-[#FAF6EE]">
        <Link href={`/products/${product.slug}`} className="block w-full h-full">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-[1.07] transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
          />
        </Link>

        {/* Badge */}
        {showBadge === "new" || product.isNewArrival ? (
          <span className="absolute top-3 left-3 bg-[#8B1E2D] text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full shadow-md">
            New
          </span>
        ) : showBadge === "bestseller" || product.isBestseller ? (
          <span className="absolute top-3 left-3 bg-[#E58B23] text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full shadow-md">
            Bestseller
          </span>
        ) : null}

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product.id);
          }}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#8B1E2D] flex items-center justify-center shadow-md transition-transform hover:scale-110 active:scale-95"
          aria-label={isFavorite ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={isFavorite}
        >
          <motion.span
            key={isFavorite ? "fav" : "not-fav"}
            initial={isFavorite ? { scale: 0.4 } : false}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 520, damping: 14 }}
            className="flex"
          >
            <Heart
              className={`w-4 h-4 ${isFavorite ? "fill-[#8B1E2D] text-[#8B1E2D]" : "text-[#786558]"}`}
            />
          </motion.span>
        </button>

        {/* Eggless badge */}
        {product.isEggless && (
          <span className="absolute bottom-2 left-2 bg-emerald-50/90 text-emerald-800 text-[10px] font-medium px-2 py-0.5 rounded border border-emerald-200 backdrop-blur-xs flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
            Eggless
          </span>
        )}
      </div>

      {/* Info Section */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-1 text-[12px] text-[#D97706] mb-1">
            <Star className="w-3.5 h-3.5 fill-[#D97706]" />
            <span className="font-semibold">{product.rating}</span>
            <span className="text-[#9E8B7C]">({product.reviewsCount})</span>
          </div>

          <Link href={`/products/${product.slug}`}>
            <h3 className="font-serif text-[15px] font-bold text-[#2B170B] group-hover:text-[#8B1E2D] transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>
          <p className="text-xs text-[#8C7A6B] line-clamp-1 mt-0.5">
            {product.shortDescription}
          </p>
        </div>

        {/* Price & Action */}
        <div className="mt-4 pt-3 border-t border-[#F5EDE3] flex flex-col gap-2.5">
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-bold text-[#2B170B]">
                R{unitPrice(product)}
              </span>
              {product.originalPrice && (
                <span className="text-xs text-[#9E8B7C] line-through">
                  R{wasPrice(product)}
                </span>
              )}
            </div>
            {product.weightOptions && (
              <span className="text-[11px] text-[#8C7A6B] bg-[#FAF5EE] px-1.5 py-0.5 rounded">
                From {product.weightOptions[0]}
              </span>
            )}
          </div>

          <motion.button
            onClick={handleAdd}
            disabled={!product.inStock}
            whileTap={{ scale: 0.96 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className="btn-sheen w-full bg-[#8B1E2D] hover:bg-[#701522] disabled:bg-[#B8A99C] disabled:cursor-not-allowed text-white text-xs font-semibold py-2 px-3 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={justAdded ? "added" : "add"}
                initial={{ y: 12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -12, opacity: 0 }}
                transition={{ type: "spring", stiffness: 420, damping: 30 }}
                className="flex items-center gap-2"
              >
                {justAdded ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Added</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>{product.inStock ? "Add to Cart" : "Sold out"}</span>
                  </>
                )}
              </motion.span>
            </AnimatePresence>
          </motion.button>
        </div>
      </div>
    </motion.div>
    </div>
  );
}

