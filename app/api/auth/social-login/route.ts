import { NextResponse } from "next/server";
import { getErrorMessage } from "@/lib/api-error";
import { cookies } from "next/headers";
import {
  getCustomerByEmailFromStore,
  createCustomerInStore,
  updateCustomerInStore,
} from "@/lib/data-store";
import {
  createCustomerToken,
  CUSTOMER_COOKIE_NAME,
  hashPassword,
  generateSecureToken,
} from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const rateCheck = checkRateLimit(`social-login:${clientIp}`, 15, 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: `Too many login attempts. Please wait ${rateCheck.resetInSec} seconds.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { provider, email, name, avatar, phone } = body;

    const validProviders = ["google", "facebook", "apple"];
    const chosenProvider = (provider || "google").toLowerCase();

    if (!validProviders.includes(chosenProvider)) {
      return NextResponse.json(
        { error: "Invalid social authentication provider." },
        { status: 400 }
      );
    }

    const normEmail = (email || "").toLowerCase().trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!normEmail || !emailRegex.test(normEmail)) {
      return NextResponse.json(
        { error: "A valid email address is required from your social profile." },
        { status: 400 }
      );
    }

    const customerName = (name || "").trim() || normEmail.split("@")[0];

    // Check if customer already exists
    let customer = await getCustomerByEmailFromStore(normEmail);
    let isNew = false;

    if (customer) {
      // Existing customer login
      const updates: Record<string, string> = {
        lastLoginAt: new Date().toISOString(),
      };
      if (!customer.authProvider || customer.authProvider === "local") {
        updates.authProvider = chosenProvider;
      }
      if (avatar && !customer.avatar) {
        updates.avatar = avatar;
      }
      if (phone && !customer.phone) {
        updates.phone = phone.trim();
      }

      await updateCustomerInStore(String(customer._id || customer.id || ""), updates);
      customer = { ...customer, ...updates };
    } else {
      // Register new social customer
      isNew = true;
      const randomSecret = generateSecureToken(32);
      const dummyPasswordHash = await hashPassword(randomSecret);

      customer = await createCustomerInStore({
        name: customerName,
        email: normEmail,
        phone: phone ? phone.trim() : "",
        passwordHash: dummyPasswordHash,
        role: "customer",
        authProvider: chosenProvider,
        avatar: avatar || "",
        isEmailVerified: true, // Auto-verified by Google/Facebook OAuth
        isPhoneVerified: false,
        lastLoginAt: new Date().toISOString(),
        wishlist: [],
        addresses: [],
      });
    }

    // Generate authenticated customer JWT session token
    const token = createCustomerToken({
      id: String(customer._id || customer.id || ""),
      email: customer.email,
      name: customer.name,
      phone: customer.phone || "",
    });

    const cookieStore = await cookies();
    cookieStore.set(CUSTOMER_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: "/",
    });

    return NextResponse.json({
      success: true,
      isNew,
      provider: chosenProvider,
      message: isNew
        ? `Welcome to Padachinho, ${customerName}!`
        : `Welcome back, ${customerName}!`,
      customer: {
        id: customer._id || customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone || "",
        authProvider: customer.authProvider || chosenProvider,
        avatar: customer.avatar || "",
      },
    });
  } catch (error) {
    console.error("Social login exception:", error);
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to complete social login") },
      { status: 500 }
    );
  }
}
