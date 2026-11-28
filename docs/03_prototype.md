# 03. UI/UX Prototype & Architecture Design
## Padachinho Footwear Platform

---

## 1. Prototype Design Philosophy
The user interface is engineered with a **mobile-first, frictionless shopping experience** tailored for Bangladeshi mobile users. It features clean typography, generous touch targets (min 44x44px for shoe sizes), high-contrast pricing, and instant feedback via slide-in toasts.

---

## 2. Low-Fidelity & Structural Wireframes

### Homepage & Product Card Layout
```text
+-------------------------------------------------------------------------+
| [Sparkles] Seasonal Drop: Use code PADACHINHO10 for 10% off  | +880 1628 |
+-------------------------------------------------------------------------+
| [LOGO] PADACHINHO      [ Search shoes... ]       (Wishlist: 2) [Cart: 3] |
| Categories: [All] [Sneakers] [Loafers] [Formal] [Deals]                 |
+-------------------------------------------------------------------------+
| HERO BANNER: "Step Into Premium Comfort"                 [ Shop Now -> ] |
+-------------------------------------------------------------------------+
| FEATURED FOOTWEAR                                                       |
| +-----------------------+  +-----------------------+  +---------------+ |
| | [-17%]  [Best Seller] |  | [-10%]                |  | [New Arrival] | |
| |    [ Shoe Image ]     |  |    [ Shoe Image ]     |  |  [Shoe Image] | |
| | Classic Leather Sneak |  | Premium Penny Loafer  |  | Chelsea Boot  | |
| | ৳2,490  ~৳2,990~      |  | ৳3,250  ~৳3,600~      |  | ৳4,500        | |
| | Sizes: [39][40][41][42]  | Sizes: [40][41][42][43]  | Sizes: [41][42| |
| | [ + Add to Bag ]      |  | [ + Add to Bag ]      |  | [ + Add to Ba]| |
| +-----------------------+  +-----------------------+  +---------------+ |
+-------------------------------------------------------------------------+
| VALUE BADGES:                                                           |
| [Truck] Nationwide   [Shield] Cash on Delivery   [Rotate] 7-Day Exchang|
+-------------------------------------------------------------------------+
| FOOTER: Uttara, Dhaka | Hotline: +880 1628-376836 | © 2026 Padachinho   |
+-------------------------------------------------------------------------+
```

### Checkout Flow Wireframe
```text
+-------------------------------------------------------------------------+
| CHECKOUT & ORDER CONFIRMATION                                           |
+---------------------------------------+---------------------------------+
| 1. Customer & Delivery Address        | 2. Order Summary                |
| Name:    [ John Doe                 ] | Subtotal:                ৳4,980 |
| Phone:   [ 01712345678              ] | Delivery (Inside Dhaka):   ৳70  |
| District:[ Dhaka                  v ] | Coupon (PADACHINHO10):  -৳498   |
| Address: [ House 12, Road 5, Mirpur ] | ------------------------------- |
| Notes:   [ Call before delivery     ] | Total Payable:           ৳4,552 |
|                                       |                                 |
| Payment Method:                       | Items:                          |
| (*) Cash on Delivery (COD)            | - Classic Sneaker (42) x 1      |
| ( ) bKash / Nagad Direct              | - Penny Loafer (41) x 1         |
|                                       |                                 |
| [ PLACE CASH ON DELIVERY ORDER -> ]   |                                 |
+---------------------------------------+---------------------------------+
```

---

## 3. Design Tokens & Styling System

| Token Type | Value / Specification | Context of Use |
|---|---|---|
| **Primary Palette** | Slate 900 (`#0f172a`), Slate 950 (`#020617`) | Main brand headings, primary buttons, footer |
| **Accent Palette** | Teal 400/500 (`#2dd4bf` / `#14b8a6`) | Promotions, icons, value badges, active links |
| **Alert Palette** | Rose 600 (`#e11d48`), Amber 500 (`#f59e0b`) | Discount badges, stock alerts, error states |
| **Typography** | `Plus Jakarta Sans`, `Inter`, System Sans | Geometric clarity for prices, clean legibility for specs |
| **Breakpoints** | `sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`| Fluid responsive grid adaptations |
