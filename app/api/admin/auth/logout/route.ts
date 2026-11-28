import { NextResponse } from "next/server";
import { getErrorMessage } from "@/lib/api-error";
import { cookies } from "next/headers";
import { ADMIN_COOKIE_NAME } from "@/lib/auth";

export async function POST() {
  try {
    const cookieStore = await cookies();
    cookieStore.set(ADMIN_COOKIE_NAME, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 0,
      path: "/",
    });

    return NextResponse.json({
      success: true,
      message: "Admin logged out successfully.",
    });
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to log out admin") },
      { status: 500 }
    );
  }
}
