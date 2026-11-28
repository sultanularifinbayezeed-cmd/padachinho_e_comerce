import { NextResponse } from "next/server";
import { getErrorMessage } from "@/lib/api-error";
import { cookies } from "next/headers";
import { getCustomerByEmailFromStore } from "@/lib/data-store";
import { comparePassword, createCustomerToken, CUSTOMER_COOKIE_NAME } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const rateCheck = checkRateLimit(`login:${clientIp}`, 10, 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: `Too many login attempts. Please wait ${rateCheck.resetInSec} seconds.` },
        { status: 429 }
      );
    }

    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const customer = await getCustomerByEmailFromStore(email);
    if (!customer) {
      // Generic invalid credentials message to prevent account enumeration
      return NextResponse.json(
        { error: "Invalid email or password credentials." },
        { status: 401 }
      );
    }

    const isMatch = await comparePassword(password, customer.passwordHash);
    if (!isMatch) {
      return NextResponse.json(
        { error: "Invalid email or password credentials." },
        { status: 401 }
      );
    }

    const token = createCustomerToken({
      id: String(customer._id || customer.id || ""),
      email: customer.email,
      name: customer.name,
      phone: String(customer.phone || ""),
    });

    const cookieStore = await cookies();
    cookieStore.set(CUSTOMER_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });

    return NextResponse.json({
      success: true,
      message: "Logged in successfully!",
      customer: {
        id: customer._id || customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        wishlist: customer.wishlist || [],
        addresses: customer.addresses || [],
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to log in") },
      { status: 500 }
    );
  }
}
