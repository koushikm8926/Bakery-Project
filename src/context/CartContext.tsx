"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { Product, unitPrice } from "@/data/products";
import { useCatalog } from "@/context/CatalogContext";
import { validateCoupon, type CouponInfo } from "@/app/actions/shop";
import { couponDiscount } from "@/lib/format";

export interface CartItem {
  id: string; // unique item id composed of product.id + weight + eggPreference
  product: Product;
  quantity: number;
  weight?: string;
  isEggless: boolean;
}

interface CartContextType {
  cart: CartItem[];
  wishlist: string[]; // product IDs
  addToCart: (product: Product, quantity?: number, weight?: string, isEggless?: boolean) => void;
  removeFromCart: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, newQuantity: number) => void;
  setEggPreference: (cartItemId: string, isEggless: boolean) => void;
  clearCart: (silent?: boolean) => void;
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  cartCount: number;
  cartSubtotal: number;
  deliveryCharge: number;
  discount: number;
  couponCode: string;
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => void;
  totalAmount: number;
  // True once cart and wishlist have been loaded from localStorage
  isHydrated: boolean;
  // Toast
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { products, settings } = useCatalog();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [coupon, setCoupon] = useState<CouponInfo | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  // Restore cart and wishlist saved in this browser.
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("sandton_cart");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from localStorage
      if (savedCart) setCart(JSON.parse(savedCart));
      const savedWishlist = localStorage.getItem("sandton_wishlist");
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
    } catch {
      // Corrupt or unavailable storage – start empty
    }
    setIsHydrated(true);
  }, []);

  // Save to localStorage once the saved data has been loaded, so the initial
  // empty state never overwrites it.
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem("sandton_cart", JSON.stringify(cart));
    } catch {
      // Storage unavailable (private mode, quota) – keep working in memory
    }
  }, [cart, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem("sandton_wishlist", JSON.stringify(wishlist));
    } catch {
      // Storage unavailable
    }
  }, [wishlist, isHydrated]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Cart lines keep a snapshot of the product; prefer the live catalogue
  // version so price or size changes made in the admin portal apply.
  const live = (p: Product) => products.find((x) => x.id === p.id) ?? p;

  const addToCart = (
    product: Product,
    quantity: number = 1,
    weight: string = product.weightOptions?.[0] || "Standard",
    isEggless: boolean = product.isEggless
  ) => {
    if (!live(product).inStock) {
      showToast(`Sorry, "${product.name}" is sold out.`);
      return;
    }
    const itemId = `${product.id}-${weight}-${isEggless ? "eggless" : "egg"}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.id === itemId);
      if (existing) {
        return prev.map((item) =>
          item.id === itemId ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...prev, { id: itemId, product, quantity, weight, isEggless }];
    });
    showToast(`Added ${quantity}x "${product.name}" to your cart!`);
  };

  const removeFromCart = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== cartItemId));
    showToast("Item removed from cart");
  };

  const updateQuantity = (cartItemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.id === cartItemId ? { ...item, quantity: newQuantity } : item))
    );
  };

  // Switch a cart line between Veg (eggless) and Non-Veg (with egg). The egg
  // choice is part of the line id, so if the other variant is already in the
  // cart the two lines are merged.
  const setEggPreference = (cartItemId: string, isEggless: boolean) => {
    setCart((prev) => {
      const target = prev.find((item) => item.id === cartItemId);
      if (!target || target.isEggless === isEggless) return prev;
      const newId = `${target.product.id}-${target.weight}-${isEggless ? "eggless" : "egg"}`;
      const existing = prev.find((item) => item.id === newId);
      if (existing) {
        return prev
          .filter((item) => item.id !== cartItemId)
          .map((item) =>
            item.id === newId ? { ...item, quantity: item.quantity + target.quantity } : item
          );
      }
      return prev.map((item) =>
        item.id === cartItemId ? { ...item, id: newId, isEggless } : item
      );
    });
    showToast(isEggless ? "Switched to Veg (Eggless)" : "Switched to Non-Veg (With Egg)");
  };

  const clearCart = (silent = false) => {
    setCart([]);
    setCoupon(null);
    if (!silent) showToast("Cart cleared");
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const isFav = prev.includes(productId);
      const updated = isFav ? prev.filter((id) => id !== productId) : [...prev, productId];
      showToast(isFav ? "Removed from wishlist" : "Saved to your wishlist!");
      return updated;
    });
  };

  const isInWishlist = (productId: string) => wishlist.includes(productId);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  const cartSubtotal = cart.reduce(
    (total, item) => total + unitPrice(live(item.product), item.weight, item.isEggless) * item.quantity,
    0
  );

  const deliveryCharge =
    cartSubtotal === 0 || cartSubtotal >= settings.delivery.freeAbove ? 0 : settings.delivery.charge;

  // Derived from the current subtotal on every render so it stays correct when
  // the cart changes. The server re-checks the coupon when the order is placed.
  const couponValid = coupon && cartSubtotal >= coupon.minSubtotal;
  const discount = couponValid ? couponDiscount(coupon, cartSubtotal) : 0;

  const applyCoupon = async (code: string) => {
    const res = await validateCoupon(code, cartSubtotal);
    if (!res.ok) {
      showToast(res.error);
      return false;
    }
    setCoupon(res.coupon);
    showToast(`Coupon ${res.coupon.code} applied! You saved R${couponDiscount(res.coupon, cartSubtotal)}`);
    return true;
  };

  const removeCoupon = () => {
    setCoupon(null);
    showToast("Coupon removed");
  };

  const totalAmount = Math.max(0, cartSubtotal + deliveryCharge - discount);

  return (
    <CartContext.Provider
      value={{
        cart,
        wishlist,
        addToCart,
        removeFromCart,
        updateQuantity,
        setEggPreference,
        clearCart,
        toggleWishlist,
        isInWishlist,
        cartCount,
        cartSubtotal,
        deliveryCharge,
        discount,
        couponCode: couponValid ? coupon.code : "",
        applyCoupon,
        removeCoupon,
        totalAmount,
        isHydrated,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
