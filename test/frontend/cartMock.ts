import { vi } from "vitest";
import type { useCart } from "@/app/context/CartContext";

type CartContextValue = ReturnType<typeof useCart>;

/**
 * Builds a complete CartContext value so `useCart` spies can return a fully
 * typed object without falling back to `any` for the partial mocks in tests.
 */
export function createMockCart(
  overrides: Partial<CartContextValue> = {}
): CartContextValue {
  return {
    cart: [],
    mounted: true,
    addToCart: vi.fn(),
    removeFromCart: vi.fn(),
    updateQuantity: vi.fn(),
    clearCart: vi.fn(),
    subtotal: 0,
    totalItems: 0,
    deliveryCharge: 0,
    setDeliveryCharge: vi.fn(),
    appliedCoupon: null,
    discountAmount: 0,
    finalTotal: 0,
    applyCoupon: vi.fn(() => ({ success: false, message: "" })),
    removeCoupon: vi.fn(),
    wishlist: [],
    addToWishlist: vi.fn(),
    removeFromWishlist: vi.fn(),
    toggleWishlist: vi.fn(),
    isInWishlist: () => false,
    toast: null,
    showToast: vi.fn(),
    hideToast: vi.fn(),
    ...overrides,
  };
}
