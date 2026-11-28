import fs from "fs";
import path from "path";
import { connectToDatabase } from "@/lib/mongodb";
import { ProductModel, IProductDocument } from "@/models/Product";
import { CustomerModel, ICustomerDocument } from "@/models/Customer";
import { OrderModel, IOrderDocument } from "@/models/Order";
import { ReviewModel, IReviewDocument } from "@/models/Review";
import { AdminUserModel, IAdminUserDocument, AdminRole } from "@/models/AdminUser";
import { AuditLogModel, IAuditLogDocument } from "@/models/AuditLog";
import { PRODUCTS } from "@/app/data/products";
import { hashPassword } from "@/lib/auth";

/**
 * Record shapes returned by this store. Records come from either Mongoose
 * `.lean()` documents or the JSON files in `data/`, so dates may be either
 * `Date` objects or ISO strings. Core fields mirror the Mongoose schemas;
 * fields that the schemas make optional (or that only exist in legacy JSON)
 * stay optional here.
 */
export type StoreProduct = {
  _id?: unknown;
  id?: string;
  name: string;
  slug: string;
  category: string;
  gender: string;
  price: number;
  originalPrice?: number;
  discountPercent: number;
  rating: number;
  reviewCount: number;
  image: string;
  images: string[];
  colors: Array<{ name: string; hex: string; image?: string }>;
  sizes: string[];
  variantStock?: Array<{ size: string; color: string; stock: number }>;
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
  status: string;
  colorName?: string;
  colorHex?: string;
  createdAt?: string | Date;
  updatedAt?: string | Date;
};

export type StoreCustomerAddress = {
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
};

export type StoreCustomer = {
  _id?: unknown;
  id?: string;
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
  role: string;
  authProvider?: string;
  avatar?: string;
  lastLoginAt?: string | Date;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  resetPasswordToken?: string | null;
  resetPasswordExpires?: string | Date | null;
  wishlist: string[];
  addresses: StoreCustomerAddress[];
  createdAt?: string | Date;
  updatedAt?: string | Date;
};

export type StoreOrder = {
  _id?: unknown;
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
  items: Array<{
    id: string;
    name: string;
    price: number;
    originalPrice?: number;
    size: string;
    color?: string;
    quantity: number;
    image: string;
    sku?: string;
  }>;
  financials: {
    subtotal: number;
    deliveryCharge: number;
    discount: number;
    coupon?: string | null;
    finalTotal: number;
  };
  payment: {
    method: string;
    status: string;
    transactionId?: string;
  };
  delivery: {
    method: string;
    estimatedDays: string;
    courierName?: string;
    trackingNumber?: string;
  };
  status: string;
  cancellation?: {
    requested?: boolean;
    reason?: string;
    requestedAt?: string | Date;
    resolvedAt?: string | Date;
    status?: string;
    adminNote?: string;
  };
  returnRequest?: {
    requested?: boolean;
    reason?: string;
    details?: string;
    requestedAt?: string | Date;
    resolvedAt?: string | Date;
    status?: string;
    adminNote?: string;
  };
  exchangeRequest?: {
    requested?: boolean;
    currentSize?: string;
    requestedSize?: string;
    reason?: string;
    requestedAt?: string | Date;
    resolvedAt?: string | Date;
    status?: string;
    adminNote?: string;
  };
  statusHistory: Array<{
    status: string;
    changedAt: string | Date;
    changedBy: string;
    note?: string;
  }>;
  createdAt?: string | Date;
  updatedAt?: string | Date;
};

export type StoreAdminUser = {
  _id?: unknown;
  id?: string;
  name: string;
  email: string;
  passwordHash: string;
  role: AdminRole;
  isActive: boolean;
  lastLogin?: string | Date;
  createdAt?: string | Date;
  updatedAt?: string | Date;
};

export type StoreReview = {
  _id?: unknown;
  productId: string;
  customerId: string;
  customerName: string;
  orderId?: string;
  rating: number;
  comment: string;
  images: string[];
  isVerifiedPurchase: boolean;
  status: string;
  adminNotes?: string;
  createdAt?: string | Date;
  updatedAt?: string | Date;
};

export type StoreAuditLog = {
  _id?: unknown;
  actor: { id: string; email: string; role: string };
  action: string;
  entity: "Product" | "Order" | "Customer" | "AdminUser" | "Review" | "Auth" | "System";
  entityId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
  createdAt: string | Date;
};

const DATA_DIR = path.join(process.cwd(), "data");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJsonFile<T>(filename: string, defaultValue: T): T {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultValue, null, 2), "utf8");
    return defaultValue;
  }
  try {
    const raw = fs.readFileSync(filePath, "utf8");
    return JSON.parse(raw);
  } catch {
    return defaultValue;
  }
}

function writeJsonFile<T>(filename: string, data: T) {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
}

// Initialize default products if empty
function getInitialProducts(): StoreProduct[] {
  return PRODUCTS.map((p) => ({
    ...p,
    status: "active",
    variantStock: p.sizes.map((s) => ({
      size: s,
      color: p.colors[0]?.name || "Standard",
      stock: 25,
    })),
    totalStock: p.sizes.length * 25,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }));
}

// ================= PRODUCT OPERATIONS =================
export async function getAllProductsFromStore(filterArchived = false): Promise<StoreProduct[]> {
  try {
    const conn = await connectToDatabase();
    if (conn) {
      const query = filterArchived ? { status: "active" as const } : {};
      const dbProducts = await ProductModel.find(query).sort({ createdAt: -1 }).lean();
      if (dbProducts && dbProducts.length > 0) {
        return dbProducts;
      }
      // If DB is empty, automatically seed with initial products
      const initial = getInitialProducts();
      await ProductModel.insertMany(initial).catch(() => {});
      return initial;
    }
  } catch (err) {
    console.error("MongoDB get products failed, falling back to local store:", err);
  }

  // Local fallback
  const local = readJsonFile<StoreProduct[]>("products.json", getInitialProducts());
  return filterArchived ? local.filter((p) => p.status === "active") : local;
}

export async function getProductByIdFromStore(id: string): Promise<StoreProduct | null> {
  try {
    const conn = await connectToDatabase();
    if (conn) {
      const dbProduct = await ProductModel.findOne({ id }).lean();
      if (dbProduct) return dbProduct;
    }
  } catch (err) {
    console.error("MongoDB getProductById error:", err);
  }

  const local = readJsonFile<StoreProduct[]>("products.json", getInitialProducts());
  return local.find((p) => String(p.id) === String(id) || p.slug === id) || null;
}

export async function createProductInStore(productData: StoreProduct): Promise<StoreProduct> {
  const newId = productData.id || `PDC-${Date.now().toString().slice(-5)}`;
  const slug =
    productData.slug ||
    productData.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

  const fullProduct = {
    ...productData,
    id: newId,
    slug,
    status: productData.status || "active",
    inStock: productData.inStock !== false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  try {
    const conn = await connectToDatabase();
    if (conn) {
      const created = await ProductModel.create(
        fullProduct as unknown as Partial<IProductDocument>
      );
      return created.toObject();
    }
  } catch (err) {
    console.error("MongoDB create product failed, saving to local store:", err);
  }

  const local = readJsonFile<StoreProduct[]>("products.json", getInitialProducts());
  const updated = [fullProduct, ...local];
  writeJsonFile("products.json", updated);
  return fullProduct;
}

export async function updateProductInStore(
  id: string,
  updates: Record<string, unknown>
): Promise<StoreProduct | null> {
  const updatedAt = new Date().toISOString();
  try {
    const conn = await connectToDatabase();
    if (conn) {
      const updated = await ProductModel.findOneAndUpdate(
        { id },
        { ...updates, updatedAt } as unknown as Partial<IProductDocument>,
        { new: true }
      ).lean();
      if (updated) return updated;
    }
  } catch (err) {
    console.error("MongoDB update product failed, saving to local store:", err);
  }

  const local = readJsonFile<StoreProduct[]>("products.json", getInitialProducts());
  const idx = local.findIndex((p) => String(p.id) === String(id));
  if (idx === -1) return null;
  local[idx] = { ...local[idx], ...updates, updatedAt };
  writeJsonFile("products.json", local);
  return local[idx];
}

export async function deleteProductFromStore(id: string): Promise<boolean> {
  try {
    const conn = await connectToDatabase();
    if (conn) {
      await ProductModel.deleteOne({ id });
      return true;
    }
  } catch (err) {
    console.error("MongoDB delete product failed, deleting from local store:", err);
  }

  const local = readJsonFile<StoreProduct[]>("products.json", getInitialProducts());
  const filtered = local.filter((p) => String(p.id) !== String(id));
  writeJsonFile("products.json", filtered);
  return true;
}

// ================= ORDER OPERATIONS =================
export async function getAllOrdersFromStore(): Promise<StoreOrder[]> {
  try {
    const conn = await connectToDatabase();
    if (conn) {
      return await OrderModel.find({}).sort({ createdAt: -1 }).lean();
    }
  } catch (err) {
    console.error("MongoDB get orders error:", err);
  }
  return readJsonFile<StoreOrder[]>("orders.json", []);
}

export async function getOrdersByCustomerFromStore(customerId: string): Promise<StoreOrder[]> {
  try {
    const conn = await connectToDatabase();
    if (conn) {
      return await OrderModel.find({ customerId }).sort({ createdAt: -1 }).lean();
    }
  } catch (err) {
    console.error("MongoDB get customer orders error:", err);
  }
  const orders = readJsonFile<StoreOrder[]>("orders.json", []);
  return orders.filter((o) => o.customerId === customerId);
}

export async function getOrderByTrackingToken(
  orderId: string,
  tokenOrPhone: string
): Promise<StoreOrder | null> {
  const normId = (orderId || "").trim().toUpperCase();
  const rawTarget = (tokenOrPhone || "").trim();
  const digitsTarget = rawTarget.replace(/\D/g, "").slice(-11);

  try {
    const conn = await connectToDatabase();
    if (conn) {
      const order = await OrderModel.findOne({
        orderId: { $regex: new RegExp(`^${normId}$`, "i") },
        $or: [
          { guestTrackingToken: rawTarget },
          { "customer.phone": { $regex: digitsTarget || rawTarget } },
        ],
      }).lean();
      if (order) return order;
    }
  } catch (err) {
    console.error("MongoDB get guest order error:", err);
  }
  const orders = readJsonFile<StoreOrder[]>("orders.json", []);
  return (
    orders.find((o) => {
      const matchId = (o.orderId || "").trim().toUpperCase() === normId;
      if (!matchId) return false;
      if (o.guestTrackingToken && o.guestTrackingToken === rawTarget) return true;
      const orderPhoneDigits = (o.customer?.phone || "").replace(/\D/g, "").slice(-11);
      if (digitsTarget && orderPhoneDigits === digitsTarget) return true;
      return false;
    }) || null
  );
}

export async function getOrderByIdFromStore(orderId: string): Promise<StoreOrder | null> {
  try {
    const conn = await connectToDatabase();
    if (conn) {
      return await OrderModel.findOne({ orderId }).lean();
    }
  } catch (err) {
    console.error("MongoDB getOrderById error:", err);
  }
  const orders = readJsonFile<StoreOrder[]>("orders.json", []);
  return orders.find((o) => o.orderId === orderId) || null;
}

export async function createOrderInStore(orderData: StoreOrder): Promise<StoreOrder> {
  try {
    const conn = await connectToDatabase();
    if (conn) {
      const order = await OrderModel.create(orderData as unknown as Partial<IOrderDocument>);
      return order.toObject();
    }
  } catch (err) {
    console.error("MongoDB create order failed, saving locally:", err);
  }

  const orders = readJsonFile<StoreOrder[]>("orders.json", []);
  // Check idempotency
  if (orderData.idempotencyKey) {
    const existing = orders.find((o) => o.idempotencyKey === orderData.idempotencyKey);
    if (existing) return existing;
  }
  const updated = [orderData, ...orders];
  writeJsonFile("orders.json", updated);
  return orderData;
}

export async function updateOrderInStore(
  orderId: string,
  updates: Record<string, unknown>
): Promise<StoreOrder | null> {
  try {
    const conn = await connectToDatabase();
    if (conn) {
      return await OrderModel.findOneAndUpdate(
        { orderId },
        updates as unknown as Partial<IOrderDocument>,
        { new: true }
      ).lean();
    }
  } catch (err) {
    console.error("MongoDB update order error:", err);
  }
  const orders = readJsonFile<StoreOrder[]>("orders.json", []);
  const idx = orders.findIndex((o) => o.orderId === orderId);
  if (idx === -1) return null;
  orders[idx] = { ...orders[idx], ...updates, updatedAt: new Date().toISOString() };
  writeJsonFile("orders.json", orders);
  return orders[idx];
}

// ================= CUSTOMER OPERATIONS =================
export async function getAllCustomersFromStore(): Promise<StoreCustomer[]> {
  try {
    const conn = await connectToDatabase();
    if (conn) {
      return await CustomerModel.find({}).sort({ createdAt: -1 }).lean();
    }
  } catch (err) {
    console.error("MongoDB get all customers error:", err);
  }
  const customers = readJsonFile<StoreCustomer[]>("customers.json", []);
  return customers.sort(
    (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
  );
}

export async function getCustomerByEmailFromStore(email: string): Promise<StoreCustomer | null> {
  const normEmail = email.toLowerCase().trim();
  try {
    const conn = await connectToDatabase();
    if (conn) {
      return await CustomerModel.findOne({ email: normEmail }).lean();
    }
  } catch (err) {
    console.error("MongoDB get customer error:", err);
  }
  const customers = readJsonFile<StoreCustomer[]>("customers.json", []);
  return customers.find((c) => c.email.toLowerCase().trim() === normEmail) || null;
}

export async function getCustomerByIdFromStore(id: string): Promise<StoreCustomer | null> {
  try {
    const conn = await connectToDatabase();
    if (conn) {
      return await CustomerModel.findById(id).lean();
    }
  } catch (err) {
    console.error("MongoDB get customer by id error:", err);
  }
  const customers = readJsonFile<StoreCustomer[]>("customers.json", []);
  return customers.find((c) => c._id === id || c.id === id) || null;
}

export async function createCustomerInStore(customerData: StoreCustomer): Promise<StoreCustomer> {
  try {
    const conn = await connectToDatabase();
    if (conn) {
      const cust = await CustomerModel.create(
        customerData as unknown as Partial<ICustomerDocument>
      );
      return cust.toObject();
    }
  } catch (err) {
    console.error("MongoDB create customer failed, saving locally:", err);
  }

  const customers = readJsonFile<StoreCustomer[]>("customers.json", []);
  const newCust = {
    ...customerData,
    _id: `cust_${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  customers.push(newCust);
  writeJsonFile("customers.json", customers);
  return newCust;
}

export async function updateCustomerInStore(
  id: string,
  updates: Record<string, unknown>
): Promise<StoreCustomer | null> {
  try {
    const conn = await connectToDatabase();
    if (conn) {
      return await CustomerModel.findByIdAndUpdate(
        id,
        updates as unknown as Partial<ICustomerDocument>,
        { new: true }
      ).lean();
    }
  } catch (err) {
    console.error("MongoDB update customer error:", err);
  }

  const customers = readJsonFile<StoreCustomer[]>("customers.json", []);
  const idx = customers.findIndex((c) => c._id === id || c.id === id);
  if (idx === -1) return null;
  customers[idx] = { ...customers[idx], ...updates, updatedAt: new Date().toISOString() };
  writeJsonFile("customers.json", customers);
  return customers[idx];
}

// ================= ADMIN USER OPERATIONS =================
export async function getAdminByEmailFromStore(email: string): Promise<StoreAdminUser | null> {
  const normEmail = email.toLowerCase().trim();
  try {
    const conn = await connectToDatabase();
    if (conn) {
      return await AdminUserModel.findOne({ email: normEmail }).lean();
    }
  } catch (err) {
    console.error("MongoDB get admin error:", err);
  }
  const admins = readJsonFile<StoreAdminUser[]>("admin-users.json", []);
  return admins.find((a) => a.email.toLowerCase().trim() === normEmail) || null;
}

export async function getAdminByIdFromStore(id: string): Promise<StoreAdminUser | null> {
  try {
    const conn = await connectToDatabase();
    if (conn) {
      return await AdminUserModel.findById(id).lean();
    }
  } catch (err) {
    console.error("MongoDB get admin by id error:", err);
  }
  const admins = readJsonFile<StoreAdminUser[]>("admin-users.json", []);
  return admins.find((a) => a._id === id || a.id === id) || null;
}

export async function ensureDefaultAdminUser(): Promise<StoreAdminUser> {
  const defaultEmail = process.env.INITIAL_ADMIN_EMAIL || "admin@padachinho.com";
  const defaultPass = process.env.INITIAL_ADMIN_PASSWORD || "Padachinho@Admin2026!";
  const hash = await hashPassword(defaultPass);

  const adminData = {
    name: "Master Administrator",
    email: defaultEmail.toLowerCase().trim(),
    passwordHash: hash,
    role: "super_admin" as const,
    isActive: true,
    createdAt: new Date().toISOString(),
  };

  try {
    const conn = await connectToDatabase();
    if (conn) {
      const exists = await AdminUserModel.findOne({ email: adminData.email });
      if (!exists) {
        const created = await AdminUserModel.create(
          adminData as unknown as Partial<IAdminUserDocument>
        );
        return created ? created.toObject() : adminData;
      }
      return exists.toObject();
    }
  } catch (err) {
    console.error("MongoDB ensure admin failed:", err);
  }

  const admins = readJsonFile<StoreAdminUser[]>("admin-users.json", []);
  const found = admins.find((a) => a.email === adminData.email);
  if (!found) {
    const localAdmin = { ...adminData, _id: "admin_super_01" };
    admins.push(localAdmin);
    writeJsonFile("admin-users.json", admins);
    return localAdmin;
  }
  return found;
}

// ================= REVIEWS OPERATIONS =================
export async function getReviewsFromStore(productId?: string): Promise<StoreReview[]> {
  try {
    const conn = await connectToDatabase();
    if (conn) {
      const query = productId
        ? { productId, status: "approved" as const }
        : { status: "approved" as const };
      return await ReviewModel.find(query).sort({ createdAt: -1 }).lean();
    }
  } catch (err) {
    console.error("MongoDB get reviews error:", err);
  }
  const reviews = readJsonFile<StoreReview[]>("reviews.json", []);
  return productId
    ? reviews.filter((r) => r.productId === productId && r.status === "approved")
    : reviews;
}

export async function getAllReviewsAdminFromStore(): Promise<StoreReview[]> {
  try {
    const conn = await connectToDatabase();
    if (conn) {
      return await ReviewModel.find({}).sort({ createdAt: -1 }).lean();
    }
  } catch (err) {
    console.error("MongoDB get all reviews error:", err);
  }
  return readJsonFile<StoreReview[]>("reviews.json", []);
}

export async function createReviewInStore(reviewData: StoreReview): Promise<StoreReview> {
  try {
    const conn = await connectToDatabase();
    if (conn) {
      const rev = await ReviewModel.create(reviewData as unknown as Partial<IReviewDocument>);
      return rev.toObject();
    }
  } catch (err) {
    console.error("MongoDB create review failed, saving locally:", err);
  }

  const reviews = readJsonFile<StoreReview[]>("reviews.json", []);
  const newRev = {
    ...reviewData,
    _id: `rev_${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  reviews.push(newRev);
  writeJsonFile("reviews.json", reviews);
  return newRev;
}

export async function updateReviewStatusInStore(
  reviewId: string,
  status: string
): Promise<StoreReview | null> {
  try {
    const conn = await connectToDatabase();
    if (conn) {
      return await ReviewModel.findByIdAndUpdate(reviewId, { status }, { new: true }).lean();
    }
  } catch (err) {
    console.error("MongoDB update review error:", err);
  }
  const reviews = readJsonFile<StoreReview[]>("reviews.json", []);
  const idx = reviews.findIndex((r) => r._id === reviewId);
  if (idx === -1) return null;
  reviews[idx].status = status;
  writeJsonFile("reviews.json", reviews);
  return reviews[idx];
}

// ================= AUDIT LOGGING =================
export async function logAuditEvent(
  actor: { id: string; email: string; role: string },
  action: string,
  entity: "Product" | "Order" | "Customer" | "AdminUser" | "Review" | "Auth" | "System",
  entityId?: string,
  details?: Record<string, unknown>,
  ipAddress?: string
) {
  const logEntry: StoreAuditLog = {
    actor,
    action,
    entity,
    entityId,
    details,
    ipAddress,
    createdAt: new Date().toISOString(),
  };

  try {
    const conn = await connectToDatabase();
    if (conn) {
      await AuditLogModel.create(logEntry as unknown as Partial<IAuditLogDocument>);
      return;
    }
  } catch (err) {
    console.error("Audit log error:", err);
  }

  const logs = readJsonFile<StoreAuditLog[]>("audit-logs.json", []);
  logs.unshift(logEntry);
  if (logs.length > 500) logs.pop();
  writeJsonFile("audit-logs.json", logs);
}

export async function getAuditLogsFromStore(): Promise<StoreAuditLog[]> {
  try {
    const conn = await connectToDatabase();
    if (conn) {
      return await AuditLogModel.find({}).sort({ createdAt: -1 }).limit(100).lean();
    }
  } catch (err) {
    console.error("MongoDB get audit logs error:", err);
  }
  return readJsonFile<StoreAuditLog[]>("audit-logs.json", []);
}
