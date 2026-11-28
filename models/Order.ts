import mongoose, { Schema, Document, Model } from "mongoose";

export interface IOrderItem {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  size: string;
  color?: string;
  quantity: number;
  image: string;
  sku?: string;
}

export interface IOrderDocument extends Document {
  orderId: string;
  customerId?: string | null;
  guestTrackingToken: string;
  idempotencyKey?: string | null;
  customer: {
    name: string;
    phone: string;
    email?: string;
    division: string;
    district: string;
    cityArea?: string;
    address: string;
    notes?: string;
  };
  items: IOrderItem[];
  financials: {
    subtotal: number;
    deliveryCharge: number;
    discount: number;
    coupon?: string | null;
    finalTotal: number;
  };
  payment: {
    method: string;
    status: "Pending" | "Paid" | "Failed" | "Refunded";
    transactionId?: string;
  };
  delivery: {
    method: string;
    estimatedDays: string;
    courierName?: string;
    trackingNumber?: string;
  };
  status:
    | "Pending"
    | "Confirmed"
    | "Processing"
    | "Shipped"
    | "Delivered"
    | "Cancelled"
    | "Return_Requested"
    | "Returned"
    | "Exchange_Requested"
    | "Exchanged";
  cancellation?: {
    requested: boolean;
    reason?: string;
    requestedAt?: Date;
    resolvedAt?: Date;
    status?: "pending" | "approved" | "rejected";
    adminNote?: string;
  };
  returnRequest?: {
    requested: boolean;
    reason?: string;
    details?: string;
    requestedAt?: Date;
    resolvedAt?: Date;
    status?: "pending" | "approved" | "rejected";
    adminNote?: string;
  };
  exchangeRequest?: {
    requested: boolean;
    currentSize: string;
    requestedSize: string;
    reason?: string;
    requestedAt?: Date;
    resolvedAt?: Date;
    status?: "pending" | "approved" | "rejected";
    adminNote?: string;
  };
  statusHistory: Array<{
    status: string;
    changedAt: Date;
    changedBy: string;
    note?: string;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema = new Schema<IOrderDocument>(
  {
    orderId: { type: String, required: true, unique: true, index: true },
    customerId: { type: String, default: null, index: true },
    guestTrackingToken: { type: String, required: true, index: true },
    idempotencyKey: { type: String, default: null, index: true },
    customer: {
      name: { type: String, required: true },
      phone: { type: String, required: true, index: true },
      email: { type: String, default: "" },
      division: { type: String, required: true },
      district: { type: String, required: true },
      cityArea: { type: String, default: "" },
      address: { type: String, required: true },
      notes: { type: String, default: "" },
    },
    items: [
      {
        id: { type: String, required: true },
        name: { type: String, required: true },
        price: { type: Number, required: true },
        originalPrice: { type: Number },
        size: { type: String, required: true },
        color: { type: String, default: "Standard" },
        quantity: { type: Number, required: true, min: 1 },
        image: { type: String, required: true },
        sku: { type: String },
      },
    ],
    financials: {
      subtotal: { type: Number, required: true },
      deliveryCharge: { type: Number, required: true },
      discount: { type: Number, default: 0 },
      coupon: { type: String, default: null },
      finalTotal: { type: Number, required: true },
    },
    payment: {
      method: { type: String, default: "Cash on Delivery" },
      status: {
        type: String,
        enum: ["Pending", "Paid", "Failed", "Refunded"],
        default: "Pending",
      },
      transactionId: { type: String },
    },
    delivery: {
      method: { type: String, default: "Standard Delivery" },
      estimatedDays: { type: String, default: "2 - 4 Days" },
      courierName: { type: String, default: "Steadfast Courier" },
      trackingNumber: { type: String, default: "" },
    },
    status: {
      type: String,
      enum: [
        "Pending",
        "Confirmed",
        "Processing",
        "Shipped",
        "Delivered",
        "Cancelled",
        "Return_Requested",
        "Returned",
        "Exchange_Requested",
        "Exchanged",
      ],
      default: "Pending",
      index: true,
    },
    cancellation: {
      requested: { type: Boolean, default: false },
      reason: { type: String },
      requestedAt: { type: Date },
      resolvedAt: { type: Date },
      status: { type: String, enum: ["pending", "approved", "rejected"] },
      adminNote: { type: String },
    },
    returnRequest: {
      requested: { type: Boolean, default: false },
      reason: { type: String },
      details: { type: String },
      requestedAt: { type: Date },
      resolvedAt: { type: Date },
      status: { type: String, enum: ["pending", "approved", "rejected"] },
      adminNote: { type: String },
    },
    exchangeRequest: {
      requested: { type: Boolean, default: false },
      currentSize: { type: String },
      requestedSize: { type: String },
      reason: { type: String },
      requestedAt: { type: Date },
      resolvedAt: { type: Date },
      status: { type: String, enum: ["pending", "approved", "rejected"] },
      adminNote: { type: String },
    },
    statusHistory: [
      {
        status: { type: String, required: true },
        changedAt: { type: Date, default: Date.now },
        changedBy: { type: String, default: "System" },
        note: { type: String },
      },
    ],
  },
  {
    timestamps: true,
  }
);

OrderSchema.index({ customerId: 1, createdAt: -1 });
OrderSchema.index({ "customer.phone": 1 });

export const OrderModel: Model<IOrderDocument> =
  mongoose.models.Order || mongoose.model<IOrderDocument>("Order", OrderSchema);
