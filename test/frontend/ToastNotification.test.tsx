import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import ToastNotification from "@/components/ToastNotification";
import * as CartContextModule from "@/app/context/CartContext";
import { createMockCart } from "./cartMock";

describe("ToastNotification component", () => {
  it("renders nothing when toast is null", () => {
    vi.spyOn(CartContextModule, "useCart").mockReturnValue(
      createMockCart({ toast: null, hideToast: vi.fn() })
    );

    const { container } = render(<ToastNotification />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders message when toast is present", () => {
    const hideToast = vi.fn();
    vi.spyOn(CartContextModule, "useCart").mockReturnValue(
      createMockCart({
        toast: {
          message: "Item added to cart successfully!",
          type: "success",
        },
        hideToast,
      })
    );

    render(<ToastNotification />);
    expect(
      screen.getByText("Item added to cart successfully!")
    ).toBeInTheDocument();
  });

  it("calls hideToast when dismiss button is clicked", () => {
    const hideToast = vi.fn();
    vi.spyOn(CartContextModule, "useCart").mockReturnValue(
      createMockCart({
        toast: {
          message: "Order placed!",
          type: "success",
        },
        hideToast,
      })
    );

    render(<ToastNotification />);
    const closeBtn = screen.getByRole("button", { name: /dismiss message/i });
    fireEvent.click(closeBtn);
    expect(hideToast).toHaveBeenCalledTimes(1);
  });
});
