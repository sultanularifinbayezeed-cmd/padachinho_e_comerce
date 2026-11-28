import mongoose, { Schema, Document, Model } from "mongoose";

export type AdminRole = "super_admin" | "product_manager" | "order_manager" | "support";

export interface IAdminUserDocument extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: AdminRole;
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AdminUserSchema = new Schema<IAdminUserDocument>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["super_admin", "product_manager", "order_manager", "support"],
      default: "order_manager",
      index: true,
    },
    isActive: { type: Boolean, default: true, index: true },
    lastLogin: { type: Date },
  },
  {
    timestamps: true,
  }
);

export const AdminUserModel: Model<IAdminUserDocument> =
  mongoose.models.AdminUser ||
  mongoose.model<IAdminUserDocument>("AdminUser", AdminUserSchema);
