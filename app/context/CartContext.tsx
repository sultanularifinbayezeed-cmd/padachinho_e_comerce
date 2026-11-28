"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  size: string;
  color?: string;
  quantity: number;
}

export interface CartItemInput {
  id?: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  size?: string;
  color?: string;
  quantity?: number;
}

interface CouponResult {
  success: boolean;
  message: string;
  discountPercent?: number;
}

interface CartContextType {
  cart: CartItem[];
  mounted: boolean;
  addToCart: (product: CartItemInput) => void;
  removeFromCart: (indexOrId: number | string, size?: string) => void;
  updateQuantity: (id: string, size: string, newQty: number) => void;
  clearCart: () => void;
  subtotal: number;
  totalItems: number;
  deliveryCharge: number;
  setDeliveryCharge: (charge: number) => void;
  appliedCoupon: string | null;
  discountAmount: number;
  finalTotal: number;
  applyCoupon: (code: string) => CouponResult;
  removeCoupon: () => void;
  // Wishlist
  wishlist: string[];
  addToWishlist: (productId: string) => void;
  removeFromWishlist: (productId: string) => void;
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  // Toast notifications
  toast: { message: string; type: "success" | "info" | "error" } | null;
  showToast: (message: string, type?: "success" | "info" | "error") => void;
  hideToast: () => void;
}

const CartContext = createContext<CartContextType | null>(null);

export { CartContext };

const VALID_COUPONS: Record<string, number> = {
  PADACHINHO10: 10, // 10% off
  WELCOMEBD: 15,    // 15% off
  EIDSPECIAL: 20,   // 20% off
  FREESHIP: 100,    // Free delivery indicator
};

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponDiscountPercent, setCouponDiscountPercent] = useState<number>(0);
  const [deliveryCharge, setDeliveryCharge] = useState<number>(70); // Default inside Dhaka ৳70
  const [mounted, setMounted] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "info" | "error" } | null>(null);

  const showToast = useCallback((message: string, type: "success" | "info" | "error" = "success") => {
    setToast({ message, type });
  }, []);

  const hideToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast(null);
    }, 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  // Load cart and wishlist from localStorage on client mount
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const savedCart = localStorage.getItem("padachinho_cart") || localStorage.getItem("cart");
        if (savedCart) {
          const parsed = JSON.parse(savedCart);
          if (Array.isArray(parsed)) {
            // Normalize items to ensure quantity exists
            const normalized = parsed.map((item) => ({
              ...item,
              id: String(item.id || item.slug || Math.random()),
              quantity: typeof item.quantity === "number" && item.quantity > 0 ? item.quantity : 1,
              size: item.size || "Free Size",
            }));
            setCart(normalized);
          }
        }

        const savedWishlist = localStorage.getItem("padachinho_wishlist");
        if (savedWishlist) {
          const parsed = JSON.parse(savedWishlist);
          if (Array.isArray(parsed)) {
            setWishlist(parsed);
          }
        }

        const savedCoupon = localStorage.getItem("padachinho_coupon");
        if (savedCoupon && VALID_COUPONS[savedCoupon.toUpperCase()]) {
          setAppliedCoupon(savedCoupon.toUpperCase());
          setCouponDiscountPercent(VALID_COUPONS[savedCoupon.toUpperCase()]);
        }
      } catch (error) {
        console.error("Failed to load initial storage:", error);
      }

      setMounted(true);
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  // Save cart changes
  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem("padachinho_cart", JSON.stringify(cart));
      localStorage.setItem("cart", JSON.stringify(cart)); // Keep legacy key sync
    } catch (error) {
      console.error("Failed to save cart:", error);
    }
  }, [cart, mounted]);

  // Save wishlist changes
  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem("padachinho_wishlist", JSON.stringify(wishlist));
    } catch (error) {
      console.error("Failed to save wishlist:", error);
    }
  }, [wishlist, mounted]);

  const addToCart = useCallback((product: CartItemInput) => {
    const productId = product.id || "1";
    const targetSize = product.size || "40";
    const addQty = product.quantity && product.quantity > 0 ? product.quantity : 1;

    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.id === productId && item.size === targetSize
      );

      if (existingIndex > -1) {
        // Increment quantity of existing item
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + addQty,
        };
        return updated;
      }

      const newItem: CartItem = {
        id: productId,
        name: product.name,
        price: Number(product.price) || 0,
        originalPrice: product.originalPrice,
        image: product.image,
        size: targetSize,
        color: product.color,
        quantity: addQty,
      };

      return [...prev, newItem];
    });

    showToast(`Added "${product.name}" (Size ${targetSize}) to your cart!`, "success");
  }, [showToast]);

  const removeFromCart = useCallback((indexOrId: number | string, size?: string) => {
    setCart((prev) => {
      if (typeof indexOrId === "number") {
        const removed = prev[indexOrId];
        if (removed) {
          showToast(`Removed "${removed.name}" from cart`, "info");
        }
        return prev.filter((_, i) => i !== indexOrId);
      }

      // If id is string and optional size
      const removed = prev.find(
        (item) => item.id === indexOrId && (!size || item.size === size)
      );
      if (removed) {
        showToast(`Removed "${removed.name}" from cart`, "info");
      }
      return prev.filter(
        (item) => !(item.id === indexOrId && (!size || item.size === size))
      );
    });
  }, [showToast]);

  const updateQuantity = useCallback((id: string, size: string, newQty: number) => {
    if (newQty <= 0) {
      removeFromCart(id, size);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.id === id && item.size === size
          ? { ...item, quantity: newQty }
          : item
      )
    );
  }, [removeFromCart]);

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCoupon(null);
    setCouponDiscountPercent(0);
    try {
      localStorage.removeItem("padachinho_cart");
      localStorage.removeItem("cart");
      localStorage.removeItem("padachinho_coupon");
    } catch {}
  }, []);

  const applyCoupon = useCallback((code: string): CouponResult => {
    const cleaned = code.trim().toUpperCase();
    if (!cleaned) {
      return { success: false, message: "Please enter a coupon code." };
    }

    if (VALID_COUPONS[cleaned] !== undefined) {
      const discount = VALID_COUPONS[cleaned];
      setAppliedCoupon(cleaned);
      setCouponDiscountPercent(discount);
      try {
        localStorage.setItem("padachinho_coupon", cleaned);
      } catch {}

      if (cleaned === "FREESHIP") {
        showToast("Coupon applied! Free delivery activated.", "success");
        return {
          success: true,
          message: "Free Delivery coupon applied successfully!",
          discountPercent: 100,
        };
      }

      showToast(`Coupon applied! ${discount}% discount active.`, "success");
      return {
        success: true,
        message: `Success! ${discount}% discount applied to your order.`,
        discountPercent: discount,
      };
    }

    return {
      success: false,
      message: "Invalid coupon code. Try 'PADACHINHO10' or 'FREESHIP'",
    };
  }, [showToast]);

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    setCouponDiscountPercent(0);
    try {
      localStorage.removeItem("padachinho_coupon");
    } catch {}
    showToast("Coupon removed.", "info");
  }, [showToast]);

  // Wishlist actions
  const addToWishlist = useCallback((productId: string) => {
    setWishlist((prev) => {
      if (prev.includes(productId)) return prev;
      return [...prev, productId];
    });
    showToast("Added to your Wishlist!", "success");
  }, [showToast]);

  const removeFromWishlist = useCallback((productId: string) => {
    setWishlist((prev) => prev.filter((id) => id !== productId));
    showToast("Removed from Wishlist", "info");
  }, [showToast]);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) => {
      if (prev.includes(productId)) {
        showToast("Removed from Wishlist", "info");
        return prev.filter((id) => id !== productId);
      } else {
        showToast("Added to Wishlist!", "success");
        return [...prev, productId];
      }
    });
  }, [showToast]);

  const isInWishlist = useCallback((productId: string) => {
    return wishlist.includes(productId);
  }, [wishlist]);

  // Calculations
  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [cart]);

  const totalItems = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart]);

  const effectiveDeliveryCharge = useMemo(() => {
    if (cart.length === 0) return 0;
    if (appliedCoupon === "FREESHIP" || subtotal >= 3000) return 0; // Free over ৳3,000
    return deliveryCharge;
  }, [cart.length, appliedCoupon, subtotal, deliveryCharge]);

  const discountAmount = useMemo(() => {
    if (!appliedCoupon || appliedCoupon === "FREESHIP") return 0;
    return Math.round((subtotal * couponDiscountPercent) / 100);
  }, [subtotal, appliedCoupon, couponDiscountPercent]);

  const finalTotal = useMemo(() => {
    if (cart.length === 0) return 0;
    return Math.max(0, subtotal - discountAmount + effectiveDeliveryCharge);
  }, [cart.length, subtotal, discountAmount, effectiveDeliveryCharge]);

  return (
    <CartContext.Provider
      value={{
        cart,
        mounted,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        subtotal,
        totalItems,
        deliveryCharge: effectiveDeliveryCharge,
        setDeliveryCharge,
        appliedCoupon,
        discountAmount,
        finalTotal,
        applyCoupon,
        removeCoupon,
        wishlist,
        addToWishlist,
        removeFromWishlist,
        toggleWishlist,
        isInWishlist,
        toast,
        showToast,
        hideToast,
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