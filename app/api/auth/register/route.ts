import { NextResponse } from "next/server";
import { getErrorMessage } from "@/lib/api-error";
import { cookies } from "next/headers";
import {
  getCustomerByEmailFromStore,
  createCustomerInStore,
} from "@/lib/data-store";
import { hashPassword, createCustomerToken, CUSTOMER_COOKIE_NAME } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const rateCheck = checkRateLimit(`register:${clientIp}`, 10, 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: `Too many attempts. Please try again in ${rateCheck.resetInSec} seconds.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { name, email, phone, password, confirmPassword } = body;

    // Server-side validation
    if (!name || name.trim().length < 2) {
      return NextResponse.json(
        { error: "Full name must be at least 2 characters long." },
        { status: 400 }
      );
    }

    const normEmail = (email || "").toLowerCase().trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normEmail)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const cleanPhone = (phone || "").trim().replace(/[\s-]/g, "");
    const bdPhoneRegex = /^(?:\+?88)?01[3-9]\d{8}$/;
    if (!bdPhoneRegex.test(cleanPhone)) {
      return NextResponse.json(
        { error: "Please enter a valid 11-digit Bangladeshi mobile number (e.g. 017XXXXXXXX)." },
        { status: 400 }
      );
    }

    if (!password || password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        { error: "Passwords do not match." },
        { status: 400 }
      );
    }

    // Check unique email
    const existing = await getCustomerByEmailFromStore(normEmail);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email address already exists. Please log in." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);

    const newCustomer = await createCustomerInStore({
      name: name.trim(),
      email: normEmail,
      phone: cleanPhone,
      passwordHash,
      role: "customer",
      isEmailVerified: false,
      isPhoneVerified: false,
      wishlist: [],
      addresses: [],
    });

    const token = createCustomerToken({
      id: String(newCustomer._id || newCustomer.id || ""),
      email: newCustomer.email,
      name: newCustomer.name,
      phone: String(newCustomer.phone || ""),
    });

    const cookieStore = await cookies();
    cookieStore.set(CUSTOMER_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Customer account created successfully!",
        customer: {
          id: newCustomer._id || newCustomer.id,
          name: newCustomer.name,
          email: newCustomer.email,
          phone: newCustomer.phone,
          wishlist: newCustomer.wishlist || [],
          addresses: newCustomer.addresses || [],
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to register account") },
      { status: 500 }
    );
  }
}
