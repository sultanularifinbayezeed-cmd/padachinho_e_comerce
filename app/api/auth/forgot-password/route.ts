import { NextResponse } from "next/server";
import { getErrorMessage } from "@/lib/api-error";
import { getCustomerByEmailFromStore, updateCustomerInStore } from "@/lib/data-store";
import { generateSecureToken, hashToken } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const rateCheck = checkRateLimit(`forgot-pw:${clientIp}`, 5, 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: "Too many password reset requests. Please try again in a few minutes." },
        { status: 429 }
      );
    }

    const { email } = await request.json();
    if (!email) {
      return NextResponse.json({ error: "Email is required." }, { status: 400 });
    }

    const customer = await getCustomerByEmailFromStore(email);
    if (customer) {
      const rawToken = generateSecureToken(32);
      const hashed = hashToken(rawToken);
      const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await updateCustomerInStore(String(customer._id || customer.id || ""), {
        resetPasswordToken: hashed,
        resetPasswordExpires: expires,
      });

      // If email provider is configured, send email. Otherwise document/log in dev.
      console.log(
        `[SECURITY] Password reset link generated for customer ${customer.email}: /reset-password?token=${rawToken}`
      );
    }

    // Always return same message to prevent account enumeration
    return NextResponse.json({
      success: true,
      message:
        "If an account with that email exists, password reset instructions have been dispatched.",
    });
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to process password reset request") },
      { status: 500 }
    );
  }
}
