# 02. Software Process Model
## Incremental Process Model Justification & Lifecycle

---

## 1. Selected Model: The Incremental Process Model
For the development of the **Padachinho** e-commerce platform, the **Incremental Process Model** was selected as the operational Software Development Lifecycle (SDLC) framework.

In this model, requirements are prioritized into distinct functional increments. Each increment passes through its own requirements, design, implementation, and verification phases, delivering an operational, deployable subset of the overall product.

```mermaid
flowchart LR
    subgraph Inc1 [Increment 1: Core Catalog]
        A1[Req 1] --> B1[Design 1] --> C1[Code 1] --> D1[Test 1]
    end
    subgraph Inc2 [Increment 2: Cart & Engine]
        A2[Req 2] --> B2[Design 2] --> C2[Code 2] --> D2[Test 2]
    end
    subgraph Inc3 [Increment 3: Checkout & Order]
        A3[Req 3] --> B3[Design 3] --> C3[Code 3] --> D3[Test 3]
    end
    subgraph Inc4 [Increment 4: Auth & Admin]
        A4[Req 4] --> B4[Design 4] --> C4[Code 4] --> D4[Test 4]
    end
    subgraph Inc5 [Increment 5: Hardening & CI]
        A5[Req 5] --> B5[Design 5] --> C5[Code 5] --> D5[Test 5]
    end

    Inc1 --> Inc2 --> Inc3 --> Inc4 --> Inc5
```

---

## 2. Model Justification & Rejection of Alternatives

| Evaluated Model | Decision | Technical Rationale |
|---|---|---|
| **Incremental Model** | **ACCEPTED** | Enables early delivery of core storefront features while permitting complex subsystems (e.g. security advisories, dual database fallbacks, admin auditing) to be developed and tested in subsequent releases without stalling the main UI. |
| **Waterfall Model** | **REJECTED** | Too rigid. In e-commerce, requirements such as coupon policies, courier fee structures, and responsive mobile behaviors evolve during development. Waterfall prohibits testing until the final phase, creating catastrophic late-stage integration risks. |
| **Big Bang Model** | **REJECTED** | Lacks planning and formal engineering checkpoints. Highly prone to unmaintainable spaghetti code and zero traceability. |
| **Pure Scrum (Agile)** | **MODIFIED** | While Agile principles were utilized within each increment, an academic sessional requires structured milestones and defined deliverable boundaries, making structured Incremental delivery optimal. |

---

## 3. Breakdown of Increments

### Increment 1: Core Catalog & Static Product Discovery (Weeks 1–2)
- **Delivered Features:**
  - Product model and initial footwear catalog schema.
  - Homepage grid, responsive navigation bar, and footer value badges.
  - `/shop` route with category and price filters.
- **Outcome:** Working static storefront capable of rendering shoes, images, and pricing.

### Increment 2: Client Cart Management & Pricing Engine (Weeks 3–4)
- **Delivered Features:**
  - Global `CartContext` with localStorage client-side caching.
  - Size selection modal and reactive add-to-bag handlers.
  - Coupon discount calculation engine (`PADACHINHO10`, `WELCOMEBD`).
- **Outcome:** Fully interactive shopping cart with live subtotal and discount updates.

### Increment 3: Checkout, Cash on Delivery & Order Tracking (Weeks 5–6)
- **Delivered Features:**
  - Multi-district checkout form with address validation.
  - Guest order placement and unique tracking token generator.
  - Dedicated `/track-order` portal.
  - Local JSON persistence engine (`/data/orders.json`).
- **Outcome:** End-to-end customer purchasing lifecycle from product selection to confirmed order.

### Increment 4: Authentication, RBAC & Admin Dashboard (Weeks 7–8)
- **Delivered Features:**
  - HMAC-SHA256 session token cookies (`CUSTOMER_COOKIE`, `ADMIN_COOKIE`).
  - Super Admin and Manager privilege gates (`hasAdminPermission`).
  - Complete `/admin` portal: inventory management, product CRUD, and audit logging (`models/AuditLog.ts`).
- **Outcome:** Administrative management with role enforcement and auditable event tracking.

### Increment 5: Testing, Security Hardening & CI/CD (Weeks 9–10)
- **Delivered Features:**
  - Next.js security advisory upgrade (`16.4.0` -> `16.4.6`).
  - Unit test suite: 48 automated tests across Vitest (frontend) and Jest (backend).
  - Headless Selenium smoke testing script.
  - Continuous Integration via GitHub Actions (`.github/workflows/ci.yml`).
- **Outcome:** Production-ready, verified, and regression-tested codebase.
