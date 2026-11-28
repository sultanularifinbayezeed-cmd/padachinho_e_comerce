# Archived Frontend Architecture Plan
## Initial Conception – Padachinho Storefront

---

## 1. Initial UI Goals
- Create a snappy, responsive footwear shopping experience tailored for smartphones and desktop browsers in Bangladesh.
- Support instant size selection without forcing customers into multi-step dialogs.
- Maintain cart persistence across page reloads using browser local storage.

---

## 2. Component Hierarchy Plan
```text
RootLayout (app/layout.tsx)
 ├── AnnouncementBar (components/AnnouncementBar.tsx)
 ├── Navbar (components/Navbar.tsx)
 │    ├── Logo & Category Navigation
 │    ├── Search Bar (instant keyword filter)
 │    └── Cart Drawer & Wishlist Indicators
 ├── Page Content (app/page.tsx, app/shop/page.tsx, app/cart/page.tsx)
 │    ├── HeroBanner
 │    ├── CategoryPills
 │    └── ProductGrid
 │         └── ProductCard (components/ProductCard.tsx)
 ├── ToastNotification (components/ToastNotification.tsx)
 └── Footer (components/Footer.tsx)
```

---

## 3. State Management Decision Log
- **Option 1: Redux Toolkit:** Evaluated and rejected as overly verbose and unnecessary for an application of this scale.
- **Option 2: React Context API:** Selected for global `CartContext`, managing cart items, wishlist arrays, coupon discounts, and toast alerts with zero third-party state library dependencies.
