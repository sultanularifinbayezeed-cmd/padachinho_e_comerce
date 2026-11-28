import mongoose, { Schema, Document, Model } from "mongoose";

export interface IProductVariantStock {
  size: string;
  color: string;
  stock: number;
}

export interface IProductDocument extends Document {
  id: string;
  name: string;
  slug: string;
  category: "High Tops" | "Low Tops" | "Slip-ons" | "Canvas Sneakers" | "Urban Street";
  gender: "Unisex" | "Men" | "Women";
  price: number;
  originalPrice: number;
  discountPercent: number;
  rating: number;
  reviewCount: number;
  image: string;
  images: string[];
  colors: Array<{ name: string; hex: string; image?: string }>;
  sizes: string[];
  variantStock?: IProductVariantStock[];
  totalStock: number;
  description: string;
  features: string[];
  inStock: boolean;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isFlashDeal?: boolean;
  sku: string;
  material: string;
  soleType: string;
  status: "active" | "archived" | "draft";
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProductDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, lowercase: true, trim: true, index: true },
    category: {
      type: String,
      required: true,
      enum: ["High Tops", "Low Tops", "Slip-ons", "Canvas Sneakers", "Urban Street"],
    },
    gender: {
      type: String,
      enum: ["Unisex", "Men", "Women"],
      default: "Unisex",
    },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, default: 0, min: 0 },
    discountPercent: { type: Number, default: 0, min: 0, max: 100 },
    rating: { type: Number, default: 4.8, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    image: { type: String, required: true },
    images: { type: [String], default: [] },
    colors: [
      {
        name: { type: String, required: true },
        hex: { type: String, required: true },
        image: { type: String },
      },
    ],
    sizes: { type: [String], default: ["38", "39", "40", "41", "42", "43", "44"] },
    variantStock: [
      {
        size: { type: String, required: true },
        color: { type: String, default: "Standard" },
        stock: { type: Number, default: 20, min: 0 },
      },
    ],
    totalStock: { type: Number, default: 100, min: 0 },
    description: { type: String, required: true },
    features: { type: [String], default: [] },
    inStock: { type: Boolean, default: true, index: true },
    isFeatured: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    isFlashDeal: { type: Boolean, default: false },
    sku: { type: String, required: true, index: true },
    material: { type: String, default: "100% Breathable Cotton Canvas" },
    soleType: { type: String, default: "Vulcanized Anti-Skid Rubber" },
    status: {
      type: String,
      enum: ["active", "archived", "draft"],
      default: "active",
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Helpful compound indexes
ProductSchema.index({ status: 1, inStock: 1, category: 1 });
ProductSchema.index({ status: 1, isFlashDeal: 1 });
ProductSchema.index({ status: 1, isBestSeller: 1 });

export const ProductModel: Model<IProductDocument> =
  mongoose.models.Product || mongoose.model<IProductDocument>("Product", ProductSchema);
