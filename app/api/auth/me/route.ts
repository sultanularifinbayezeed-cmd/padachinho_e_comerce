import { NextResponse } from "next/server";
import { getErrorMessage } from "@/lib/api-error";
import { getCustomerSession, hashPassword, comparePassword } from "@/lib/auth";
import { getCustomerByIdFromStore, updateCustomerInStore } from "@/lib/data-store";

export async function GET() {
  try {
    const session = await getCustomerSession();
    if (!session) {
      return NextResponse.json({ authenticated: false, customer: null }, { status: 401 });
    }

    const customer = await getCustomerByIdFromStore(session.customerId);
    if (!customer) {
      return NextResponse.json({ authenticated: false, customer: null }, { status: 401 });
    }

    return NextResponse.json({
      authenticated: true,
      customer: {
        id: customer._id || customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        wishlist: customer.wishlist || [],
        addresses: customer.addresses || [],
        createdAt: customer.createdAt,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to fetch profile") },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getCustomerSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const customer = await getCustomerByIdFromStore(session.customerId);
    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    const updates: Record<string, unknown> = {};

    if (body.name && body.name.trim().length >= 2) {
      updates.name = body.name.trim();
    }

    if (body.phone) {
      const cleanPhone = body.phone.trim().replace(/[\s-]/g, "");
      const bdPhoneRegex = /^(?:\+?88)?01[3-9]\d{8}$/;
      if (bdPhoneRegex.test(cleanPhone)) {
        updates.phone = cleanPhone;
      }
    }

    // Password change workflow with reauthentication
    if (body.newPassword) {
      if (!body.currentPassword) {
        return NextResponse.json(
          { error: "Current password is required to change your password." },
          { status: 400 }
        );
      }

      const isCurrentValid = await comparePassword(body.currentPassword, customer.passwordHash);
      if (!isCurrentValid) {
        return NextResponse.json(
          { error: "Incorrect current password." },
          { status: 400 }
        );
      }

      if (body.newPassword.length < 6) {
        return NextResponse.json(
          { error: "New password must be at least 6 characters long." },
          { status: 400 }
        );
      }

      updates.passwordHash = await hashPassword(body.newPassword);
    }

    // Wishlist update
    if (Array.isArray(body.wishlist)) {
      updates.wishlist = body.wishlist;
    }

    const updated = await updateCustomerInStore(session.customerId, updates);
    if (!updated) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully.",
      customer: {
        id: updated._id || updated.id,
        name: updated.name,
        email: updated.email,
        phone: updated.phone,
        wishlist: updated.wishlist || [],
        addresses: updated.addresses || [],
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to update profile") },
      { status: 500 }
    );
  }
}
