import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import Footer from "@/components/Footer";

describe("Footer component", () => {
  it("renders key value proposition badges", () => {
    render(<Footer />);

    expect(screen.getByText("Nationwide Delivery")).toBeInTheDocument();
    expect(screen.getAllByText("Cash on Delivery").length).toBeGreaterThan(0);
    expect(screen.getByText("7-Day Easy Exchange")).toBeInTheDocument();
  });

  it("renders brand description and copyright", () => {
    render(<Footer />);

    expect(screen.getByText("PADACHINHO FOOTWEAR")).toBeInTheDocument();
    expect(screen.getByText(/All rights reserved/i)).toBeInTheDocument();
  });

  it("renders customer service contact details", () => {
    render(<Footer />);

    expect(screen.getAllByText("+880 1628-376836").length).toBeGreaterThan(0);
    expect(screen.getByText("info@padachinho.com")).toBeInTheDocument();
  });
});
