import { NextResponse } from "next/server";
import { getErrorMessage } from "@/lib/api-error";
import { getAdminSession } from "@/lib/auth";
import { getAdminByIdFromStore } from "@/lib/data-store";

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ authenticated: false, admin: null }, { status: 401 });
    }

    const admin = await getAdminByIdFromStore(session.adminId);
    if (!admin || !admin.isActive) {
      return NextResponse.json({ authenticated: false, admin: null }, { status: 401 });
    }

    return NextResponse.json({
      authenticated: true,
      admin: {
        id: admin._id || admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to fetch admin session") },
      { status: 500 }
    );
  }
}
