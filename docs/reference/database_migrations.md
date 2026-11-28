# Database Schemas & Migrations Reference
## Mongoose ODM & Data Models Specification

---

## 1. Schema Definitions

### 1.1 Product Schema (`models/Product.ts`)
```ts
{
  id: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true },
  price: { type: Number, required: true, min: 0 },
  originalPrice: { type: Number, default: 0 },
  discountPercent: { type: Number, default: 0 },
  category: { type: String, required: true, index: true },
  sizes: [{ type: String }],
  inStock: { type: Boolean, default: true },
  status: { type: String, enum: ["active", "archived"], default: "active" },
  timestamps: true
}
```

### 1.2 Order Schema (`models/Order.ts`)
```ts
{
  orderId: { type: String, required: true, unique: true, index: true },
  guestTrackingToken: { type: String, required: true, index: true },
  customer: {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    division: { type: String, required: true },
    district: { type: String, required: true },
    address: { type: String, required: true }
  },
  items: [OrderItemSchema],
  financials: {
    subtotal: { type: Number, required: true },
    deliveryCharge: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    finalTotal: { type: Number, required: true }
  },
  status: {
    type: String,
    enum: ["Pending", "Confirmed", "Processing", "Shipped", "Delivered", "Cancelled"],
    default: "Pending"
  },
  timestamps: true
}
```

---

## 2. Database Indexing Strategy
To guarantee fast query execution:
- **`Product.id` & `Product.slug`:** Unique B-Tree indexes for `O(1)` item retrieval.
- **`Order.orderId` & `Order.guestTrackingToken`:** Compound index for secure guest order lookups.
- **`Customer.email`:** Case-insensitive unique index preventing duplicate accounts.
- **`AuditLog.createdAt`:** Descending index for rapid administrative audit filtering.

---

## 3. Data Seeding & Fallback Verification
If MongoDB Atlas is empty or unconfigured:
1. `lib/data-store.ts` automatically initializes default product catalogs from `app/data/products.ts`.
2. Master administrative account is ensured via `ensureDefaultAdminUser()`.
3. Offline data mirrors are stored under `/data/*.json` and kept synchronized with any file mutation.
