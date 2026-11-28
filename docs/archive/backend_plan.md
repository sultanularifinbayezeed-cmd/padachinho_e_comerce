# Archived Backend Architecture Plan
## Initial Conception – REST APIs & Data Storage

---

## 1. Initial Storage Requirements
- Support dual storage capabilities:
  - Primary: MongoDB Atlas database cluster for production scaling.
  - Secondary: Synchronous JSON file persistence (`/data/*.json`) to permit full local offline development without mandatory cloud connectivity.

---

## 2. API Contract Endpoints Plan

| Endpoint | Method | Purpose | Authentication |
|---|---|---|---|
| `/api/products` | GET | Retrieve footwear catalog with search & category filters | Public |
| `/api/products` | POST | Create new footwear item in inventory | Admin / Super Admin |
| `/api/orders` | POST | Create guest or customer order with COD | Public |
| `/api/orders/[id]` | GET | Fetch order tracking status by tracking token | Public / Authenticated |
| `/api/auth/login` | POST | Authenticate customer credentials | Public |
| `/api/admin/auth/login` | POST | Authenticate administrative staff | Public (Rate-limited) |

---

## 3. Session Strategy Evaluation
- Evaluated pure client-side JWT storage vs Server-Signed HMAC Cookies:
  - Storing unsigned JWTs in localStorage exposes users to Cross-Site Scripting (XSS) credential theft.
  - Selected server-signed `HttpOnly`-compatible HMAC-SHA256 cookies (`padachinho_customer_session` and `padachinho_admin_session`) for maximum security.
