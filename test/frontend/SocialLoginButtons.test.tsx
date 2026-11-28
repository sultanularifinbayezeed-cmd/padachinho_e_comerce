import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import SocialLoginButtons from "@/components/SocialLoginButtons";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
  }),
}));

describe("SocialLoginButtons component", () => {
  it("renders Google and Facebook login buttons", () => {
    render(<SocialLoginButtons />);

    expect(screen.getByRole("button", { name: /continue with google/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /continue with facebook/i })).toBeInTheDocument();
  });

  it("opens modal with prefilled data when Google button is clicked", () => {
    render(<SocialLoginButtons />);

    const googleBtn = screen.getByRole("button", { name: /continue with google/i });
    fireEvent.click(googleBtn);

    expect(screen.getByText(/Sign In with Google/i)).toBeInTheDocument();
    const emailInput = screen.getByDisplayValue("customer@gmail.com");
    expect(emailInput).toBeInTheDocument();
  });

  it("closes modal when cancel button is clicked", () => {
    render(<SocialLoginButtons />);

    const googleBtn = screen.getByRole("button", { name: /continue with google/i });
    fireEvent.click(googleBtn);

    const cancelBtn = screen.getByRole("button", { name: /cancel/i });
    fireEvent.click(cancelBtn);

    expect(screen.queryByText(/Sign In with Google/i)).not.toBeInTheDocument();
  });
});
