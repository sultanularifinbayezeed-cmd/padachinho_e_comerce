import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICustomerAddress {
  id: string;
  recipientName: string;
  phone: string;
  division: string;
  district: string;
  cityArea?: string;
  address: string;
  postalCode?: string;
  deliveryInstructions?: string;
  isDefault: boolean;
}

export interface ICustomerDocument extends Document {
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
  role: "customer";
  authProvider?: "local" | "google" | "facebook";
  avatar?: string;
  lastLoginAt?: Date;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  resetPasswordToken?: string | null;
  resetPasswordExpires?: Date | null;
  wishlist: string[];
  addresses: ICustomerAddress[];
  createdAt: Date;
  updatedAt: Date;
}

const AddressSchema = new Schema<ICustomerAddress>({
  id: { type: String, required: true },
  recipientName: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  division: { type: String, required: true },
  district: { type: String, required: true },
  cityArea: { type: String, default: "" },
  address: { type: String, required: true, trim: true },
  postalCode: { type: String, default: "" },
  deliveryInstructions: { type: String, default: "" },
  isDefault: { type: Boolean, default: false },
});

const CustomerSchema = new Schema<ICustomerDocument>(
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
    phone: {
      type: String,
      default: "",
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true },
    role: { type: String, default: "customer" },
    authProvider: { type: String, default: "local" },
    avatar: { type: String, default: "" },
    lastLoginAt: { type: Date, default: null },
    isEmailVerified: { type: Boolean, default: false },
    isPhoneVerified: { type: Boolean, default: false },
    resetPasswordToken: { type: String, default: null },
    resetPasswordExpires: { type: Date, default: null },
    wishlist: { type: [String], default: [] },
    addresses: { type: [AddressSchema], default: [] },
  },
  {
    timestamps: true,
  }
);

export const CustomerModel: Model<ICustomerDocument> =
  mongoose.models.Customer ||
  mongoose.model<ICustomerDocument>("Customer", CustomerSchema);
