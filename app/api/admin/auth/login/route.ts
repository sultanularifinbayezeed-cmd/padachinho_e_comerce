import { NextResponse } from "next/server";
import { getErrorMessage } from "@/lib/api-error";
import { cookies } from "next/headers";
import {
  getAdminByEmailFromStore,
  ensureDefaultAdminUser,
  logAuditEvent,
} from "@/lib/data-store";
import {
  comparePassword,
  createAdminToken,
  ADMIN_COOKIE_NAME,
} from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const rateCheck = checkRateLimit(`admin-login:${clientIp}`, 5, 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: `Too many login attempts. Please try again in ${rateCheck.resetInSec} seconds.` },
        { status: 429 }
      );
    }

    // Auto-ensure initial admin account exists
    await ensureDefaultAdminUser();

    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const admin = await getAdminByEmailFromStore(email);
    if (!admin || !admin.isActive) {
      return NextResponse.json(
        { error: "Invalid administrator credentials or account disabled." },
        { status: 401 }
      );
    }

    const isMatch = await comparePassword(password, admin.passwordHash);
    if (!isMatch) {
      return NextResponse.json(
        { error: "Invalid administrator credentials." },
        { status: 401 }
      );
    }

    const token = createAdminToken({
      id: String(admin._id || admin.id || ""),
      email: admin.email,
      name: admin.name,
      role: admin.role,
    });

    const cookieStore = await cookies();
    cookieStore.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 12 * 60 * 60, // 12 hours
      path: "/",
    });

    await logAuditEvent(
      { id: String(admin._id || admin.id || ""), email: admin.email, role: admin.role },
      "ADMIN_LOGIN_SUCCESS",
      "Auth",
      String(admin._id || admin.id || ""),
      { role: admin.role },
      clientIp
    );

    return NextResponse.json({
      success: true,
      message: "Administrator authenticated successfully.",
      admin: {
        id: String(admin._id || admin.id || ""),
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error("Admin login error:", error);
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to authenticate administrator") },
      { status: 500 }
    );
  }
}
