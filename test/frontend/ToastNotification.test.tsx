import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import ToastNotification from "@/components/ToastNotification";
import * as CartContextModule from "@/app/context/CartContext";

describe("ToastNotification component", () => {
  it("renders nothing when toast is null", () => {
    vi.spyOn(CartContextModule, "useCart").mockReturnValue({
      toast: null,
      hideToast: vi.fn(),
    } as any);

    const { container } = render(<ToastNotification />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders message when toast is present", () => {
    const hideToast = vi.fn();
    vi.spyOn(CartContextModule, "useCart").mockReturnValue({
      toast: {
        message: "Item added to cart successfully!",
        type: "success",
      },
      hideToast,
    } as any);

    render(<ToastNotification />);
    expect(
      screen.getByText("Item added to cart successfully!")
    ).toBeInTheDocument();
  });

  it("calls hideToast when dismiss button is clicked", () => {
    const hideToast = vi.fn();
    vi.spyOn(CartContextModule, "useCart").mockReturnValue({
      toast: {
        message: "Order placed!",
        type: "success",
      },
      hideToast,
    } as any);

    render(<ToastNotification />);
    const closeBtn = screen.getByRole("button", { name: /dismiss message/i });
    fireEvent.click(closeBtn);
    expect(hideToast).toHaveBeenCalledTimes(1);
  });
});
