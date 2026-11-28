# 01. Software Requirements Specification (SRS)
## Padachinho Footwear E-Commerce Platform

---

## 1. Executive Summary & Problem Domain
In Bangladesh's digital economy, footwear retailing demands rapid mobile performance, localized delivery calculation (Inside Dhaka ৳70 vs Outside Dhaka ৳130), resilient Cash on Delivery (COD), transparent order tracking for guest shoppers, and robust operational tooling for merchants.

Padachinho bridges this requirement through a high-performance Next.js full-stack system featuring modular shopping, dynamic discount validation, and role-based administrative auditing.

---

## 2. Functional Requirements (FR)

### Module 1: Product Catalog & Search
- **FR 1.1:** System shall display all active footwear items with thumbnail, title, rating, discounted price, and stock status.
- **FR 1.2:** System shall allow real-time keyword search across product name, description, and color tags.
- **FR 1.3:** System shall support category-specific filtering (`Sneakers`, `Loafers`, `Formal`, `Boots`) and curated deal filters (`deals`, `bestseller`, `new`).

### Module 2: Cart & Pricing Engine
- **FR 2.1:** Shoppers shall add products to the cart specifying EU shoe sizes (39 to 44).
- **FR 2.2:** System shall dynamically recalculate subtotal, total items, and tier-based nationwide delivery fees.
- **FR 2.3:** System shall validate promotional coupon codes (e.g. `PADACHINHO10` for 10% discount) with auto-deduction.

### Module 3: Checkout & Order Placement
- **FR 3.1:** Shoppers shall place orders either as authenticated users or as guests without mandatory registration.
- **FR 3.2:** System shall support Cash on Delivery (COD) and mobile financial services (bKash/Nagad mock integration).
- **FR 3.3:** Upon order confirmation, the system shall generate a unique cryptographic `orderId` and `guestTrackingToken`.

### Module 4: Order Tracking & Customer Profile
- **FR 4.1:** Customers shall track their real-time dispatch state using Order ID + Guest Tracking Token or Phone Number.
- **FR 4.2:** Authenticated customers shall view their historical orders, manage delivery addresses, and manage saved wishlists.

### Module 5: Role-Based Admin Management & Auditing
- **FR 5.1:** System shall secure admin routes using HMAC-SHA256 session tokens with expiration enforcement.
- **FR 5.2:** Administrators shall perform complete CRUD operations on product inventory and approve/reject customer reviews.
- **FR 5.3:** System shall write an immutable audit log entry for every catalog edit, status alteration, and privileged login.

---

## 3. Non-Functional Requirements (NFR)

| ID | Category | Requirement Specification |
|---|---|---|
| **NFR 1** | **Performance** | Initial page load shall complete in under 2.5s over standard 4G mobile networks. |
| **NFR 2** | **Availability & Resilience** | If cloud database (MongoDB Atlas) connectivity drops, the system shall seamlessly fall back to local disk JSON persistence without crashing. |
| **NFR 3** | **Security** | Sensitive secrets must never be exposed client-side; passwords must be hashed using bcrypt (salt rounds = 10); API endpoints must enforce in-memory rate limiting. |
| **NFR 4** | **Data Integrity** | Order calculations, discount deductions, and total amount payable must be re-verified on the server before persisting. |
| **NFR 5** | **Usability** | The interface must be completely responsive across mobile (375px+), tablet, and desktop viewports. |

---

## 4. User Stories & Acceptance Criteria

### User Story 1: Product Discovery & Sizing
> **As a** footwear shopper,  
> **I want to** select my specific shoe size and view real-time discounts on the product card,  
> **So that** I can ensure proper fit before adding it to my shopping bag.

- **Acceptance Criteria (Given-When-Then):**
  - **Given** I am browsing the shoe catalog on the homepage or `/shop`,
  - **When** I click EU size `42` on a product card,
  - **Then** the active size indicator shall highlight size `42`, and clicking "Add to Bag" shall dispatch size `42` to the global CartContext.

### User Story 2: Promotional Coupon Application
> **As a** bargain-conscious buyer,  
> **I want to** apply the promo code `PADACHINHO10`,  
> **So that** I receive an instant 10% deduction on my cart subtotal.

- **Acceptance Criteria:**
  - **Given** I have items in my cart totaling ৳2,000,
  - **When** I enter `PADACHINHO10` in the coupon input field,
  - **Then** the cart shall display a discount amount of ৳200, recalculate the final payable total, and show a success confirmation toast.

### User Story 3: Guest Order Tracking
> **As a** customer who ordered without creating an account,  
> **I want to** check my order dispatch status using my order ID and phone number,  
> **So that** I know when the delivery agent will arrive at my address.

- **Acceptance Criteria:**
  - **Given** I possess an order confirmation receipt with Order ID `PAD-XXXXX`,
  - **When** I navigate to `/track-order` and submit my Order ID and contact phone number,
  - **Then** the system shall securely render the order status timeline (`Pending` -> `Confirmed` -> `Shipped` -> `Delivered`).
