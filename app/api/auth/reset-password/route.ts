import { NextResponse } from "next/server";
import { getErrorMessage } from "@/lib/api-error";
import { connectToDatabase } from "@/lib/mongodb";
import { CustomerModel } from "@/models/Customer";
import { hashPassword, hashToken } from "@/lib/auth";
import fs from "fs";
import path from "path";

interface StoredCustomer {
  resetPasswordToken: string;
  resetPasswordExpires: string | number | Date;
}

export async function POST(request: Request) {
  try {
    const { token, newPassword, confirmPassword } = await request.json();

    if (!token || !newPassword) {
      return NextResponse.json(
        { error: "Token and new password are required." },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        { error: "Passwords do not match." },
        { status: 400 }
      );
    }

    const hashedToken = hashToken(token);
    const now = new Date();

    const conn = await connectToDatabase();
    if (conn) {
      const customer = await CustomerModel.findOne({
        resetPasswordToken: hashedToken,
        resetPasswordExpires: { $gt: now },
      });

      if (!customer) {
        return NextResponse.json(
          { error: "Password reset token is invalid or has expired." },
          { status: 400 }
        );
      }

      customer.passwordHash = await hashPassword(newPassword);
      customer.resetPasswordToken = null;
      customer.resetPasswordExpires = null;
      await customer.save();

      return NextResponse.json({
        success: true,
        message: "Your password has been successfully reset. You may now log in.",
      });
    }

    // Local file fallback
    const DATA_DIR = path.join(process.cwd(), "data");
    const filePath = path.join(DATA_DIR, "customers.json");
    if (fs.existsSync(filePath)) {
      const customers = JSON.parse(fs.readFileSync(filePath, "utf8"));
      const target = customers.find(
        (c: StoredCustomer) =>
          c.resetPasswordToken === hashedToken &&
          new Date(c.resetPasswordExpires) > now
      );

      if (!target) {
        return NextResponse.json(
          { error: "Password reset token is invalid or has expired." },
          { status: 400 }
        );
      }

      target.passwordHash = await hashPassword(newPassword);
      target.resetPasswordToken = null;
      target.resetPasswordExpires = null;
      fs.writeFileSync(filePath, JSON.stringify(customers, null, 2), "utf8");

      return NextResponse.json({
        success: true,
        message: "Your password has been successfully reset. You may now log in.",
      });
    }

    return NextResponse.json(
      { error: "Password reset token is invalid or has expired." },
      { status: 400 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to reset password") },
      { status: 500 }
    );
  }
}
