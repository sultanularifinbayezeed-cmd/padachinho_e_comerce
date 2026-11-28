import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import AnnouncementBar from "@/components/AnnouncementBar";

describe("AnnouncementBar component", () => {
  it("renders promotional coupon code", () => {
    render(<AnnouncementBar />);
    expect(screen.getByText("PADACHINHO10")).toBeInTheDocument();
  });

  it("renders delivery information", () => {
    render(<AnnouncementBar />);
    expect(
      screen.getByText("Free Delivery Nationwide on Orders Over ৳3,000")
    ).toBeInTheDocument();
  });

  it("renders customer support hotline", () => {
    render(<AnnouncementBar />);
    const hotline = screen.getByText("Hotline: +880 1628-376836");
    expect(hotline).toBeInTheDocument();
  });

  it("renders link to shop deals", () => {
    render(<AnnouncementBar />);
    const shopLink = screen.getByRole("link", { name: /shop deals/i });
    expect(shopLink).toBeInTheDocument();
    expect(shopLink).toHaveAttribute("href", "/shop");
  });
});
