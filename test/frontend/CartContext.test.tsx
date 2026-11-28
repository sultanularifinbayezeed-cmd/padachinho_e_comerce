import React from "react";
import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { CartProvider, useCart } from "@/app/context/CartContext";

describe("CartContext & CartProvider", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <CartProvider>{children}</CartProvider>
  );

  it("initializes with an empty cart and zero delivery charge", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    expect(result.current.cart).toEqual([]);
    expect(result.current.totalItems).toBe(0);
    expect(result.current.subtotal).toBe(0);
    expect(result.current.deliveryCharge).toBe(0);
  });

  it("adds an item to the cart and calculates subtotal", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addToCart({
        id: "shoe-1",
        name: "Classic Loafer",
        price: 2500,
        image: "/test.jpg",
        size: "42",
        quantity: 1,
      });
    });

    expect(result.current.cart.length).toBe(1);
    expect(result.current.totalItems).toBe(1);
    expect(result.current.subtotal).toBe(2500);
  });

  it("updates quantity for an existing cart item", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addToCart({
        id: "shoe-1",
        name: "Classic Loafer",
        price: 2500,
        image: "/test.jpg",
        size: "42",
        quantity: 1,
      });
    });

    act(() => {
      result.current.updateQuantity("shoe-1", "42", 3);
    });

    expect(result.current.totalItems).toBe(3);
    expect(result.current.subtotal).toBe(7500);
  });

  it("removes an item from the cart", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addToCart({
        id: "shoe-1",
        name: "Classic Loafer",
        price: 2500,
        image: "/test.jpg",
        size: "42",
        quantity: 2,
      });
    });

    act(() => {
      result.current.removeFromCart("shoe-1", "42");
    });

    expect(result.current.cart.length).toBe(0);
    expect(result.current.totalItems).toBe(0);
    expect(result.current.subtotal).toBe(0);
  });

  it("applies valid coupons and rejects invalid coupons", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addToCart({
        id: "shoe-1",
        name: "Classic Loafer",
        price: 2000,
        image: "/test.jpg",
        size: "42",
        quantity: 1,
      });
    });

    // Apply valid 10% coupon
    act(() => {
      const res = result.current.applyCoupon("PADACHINHO10");
      expect(res.success).toBe(true);
    });

    expect(result.current.appliedCoupon).toBe("PADACHINHO10");
    expect(result.current.discountAmount).toBe(200); // 10% of 2000 = 200

    // Remove coupon
    act(() => {
      result.current.removeCoupon();
    });

    expect(result.current.appliedCoupon).toBeNull();
    expect(result.current.discountAmount).toBe(0);

    // Apply invalid coupon
    act(() => {
      const invalidRes = result.current.applyCoupon("INVALID_CODE");
      expect(invalidRes.success).toBe(false);
    });
  });

  it("toggles items in wishlist", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    expect(result.current.isInWishlist("shoe-1")).toBe(false);

    act(() => {
      result.current.toggleWishlist("shoe-1");
    });
    expect(result.current.isInWishlist("shoe-1")).toBe(true);

    act(() => {
      result.current.toggleWishlist("shoe-1");
    });
    expect(result.current.isInWishlist("shoe-1")).toBe(false);
  });
});
