import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import ProductCard from "@/components/ProductCard";
import * as CartContextModule from "@/app/context/CartContext";

const mockProduct = {
  id: "test-shoe-1",
  name: "Classic Leather Sneaker",
  slug: "classic-leather-sneaker",
  price: 2490,
  originalPrice: 2990,
  discountPercent: 17,
  rating: 4.8,
  reviewCount: 32,
  image: "/shose4.png",
  images: ["/shose4.png"],
  colors: [{ name: "Brown", hex: "#78350f" }],
  sizes: ["39", "40", "41", "42"],
  category: "sneakers",
  isNew: false,
  isBestSeller: true,
  description: "Premium handcrafted leather shoes",
  details: ["Genuine leather", "Cushioned insole"],
  inStock: true,
};

describe("ProductCard component", () => {
  it("renders product name, price, and discount badge", () => {
    vi.spyOn(CartContextModule, "useCart").mockReturnValue({
      addToCart: vi.fn(),
      toggleWishlist: vi.fn(),
      isInWishlist: () => false,
    } as any);

    render(<ProductCard product={mockProduct as any} />);

    expect(screen.getByText("Classic Leather Sneaker")).toBeInTheDocument();
    expect(screen.getByText(/2,490/)).toBeInTheDocument();
    expect(screen.getByText("-17%")).toBeInTheDocument();
    expect(screen.getByText("Best Seller")).toBeInTheDocument();
  });

  it("calls addToCart with selected size when Add to Bag is clicked", () => {
    const addToCart = vi.fn();
    vi.spyOn(CartContextModule, "useCart").mockReturnValue({
      addToCart,
      toggleWishlist: vi.fn(),
      isInWishlist: () => false,
    } as any);

    render(<ProductCard product={mockProduct as any} />);

    // Click size 42
    const size42Btn = screen.getByRole("button", { name: "42" });
    fireEvent.click(size42Btn);

    // Click Add to Bag
    const addBtn = screen.getByRole("button", { name: /add to bag/i });
    fireEvent.click(addBtn);

    expect(addToCart).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "test-shoe-1",
        size: "42",
        price: 2490,
        quantity: 1,
      })
    );
  });

  it("toggles wishlist when heart icon is clicked", () => {
    const toggleWishlist = vi.fn();
    vi.spyOn(CartContextModule, "useCart").mockReturnValue({
      addToCart: vi.fn(),
      toggleWishlist,
      isInWishlist: () => false,
    } as any);

    render(<ProductCard product={mockProduct as any} />);

    const wishlistBtn = screen.getByRole("button", {
      name: /add to wishlist/i,
    });
    fireEvent.click(wishlistBtn);

    expect(toggleWishlist).toHaveBeenCalledWith("test-shoe-1");
  });
});
