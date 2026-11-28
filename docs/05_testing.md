# 05. Software Testing Documentation

## Test-Last Development (TLD), Vitest, Jest & Selenium E2E

---

## 1. Testing Philosophy & Test-Last Development (TLD)

Testing was structured according to the classic **Test Pyramid**, following a **Test-Last Development (TLD)** approach — also known as Test-After Development. In TLD, production code is implemented first (following the `Req → Design → Code` incremental phases), and test suites are authored afterwards to verify correctness, lock in expected behavior, and prevent regressions.

> `Requirements → Design → Code → Test → Review → Release`

### 1.1 TLD Workflow Applied in This Project

For core operational modules—specifically **Coupon Discount Strategies**, **Rate Limiting Boundaries**, and **HMAC Session Token Verification**—the TLD cycle was:

1. **Implement:** Authored production logic in `lib/rate-limit.ts`, `lib/auth.ts`, and `CartContext.tsx` to meet the functional requirements.
2. **Write Tests:** Constructed test cases covering expected behavior and edge cases (e.g., empty cart with ৳0 delivery fee, token tampering, rate-limit exhaustion).
3. **Run & Verify:** Executed suites to confirm all assertions pass against the already‑written production code.

### 1.2 Specification & Regression Testing (UI & E2E Layers)

For React view components (`ProductCard`, `AnnouncementBar`, `Footer`, `ToastNotification`), tests were constructed as **Behavioral Specification Suites** via React Testing Library (JSDOM) to prevent regression, verify accessibility roles, and validate user event dispatches.

### 1.3 Test Isolation with Mocks

- **Routing Isolation:** `next/navigation` (`useRouter`) is mocked with virtual push/refresh spies in `SocialLoginButtons.test.tsx`.
- **Context Isolation:** `useCart()` is isolated with mock state functions to test `ProductCard.test.tsx` and `ToastNotification.test.tsx` independently.
- **Storage Isolation:** `localStorage` is completely cleared and mocked during each `CartContext` lifecycle test.
- **Database Isolation:** Database queries fall back to in‑memory JSON fixtures during Jest execution, preventing side‑effects on live databases.

---

## 2. Test Suites Summary Matrix

| Framework | Target Domain | Test File | Tests Count | Status |
|---|---|---|---|---|
| **Vitest** | Frontend State | `test/frontend/CartContext.test.tsx` | 6 | **PASS** |
| **Vitest** | Frontend UI | `test/frontend/ProductCard.test.tsx` | 3 | **PASS** |
| **Vitest** | Frontend UI | `test/frontend/ToastNotification.test.tsx` | 3 | **PASS** |
| **Vitest** | Frontend UI | `test/frontend/AnnouncementBar.test.tsx` | 4 | **PASS** |
| **Vitest** | Frontend UI | `test/frontend/Footer.test.tsx` | 3 | **PASS** |
| **Vitest** | Frontend UI | `test/frontend/SocialLoginButtons.test.tsx` | 3 | **PASS** |
| **Jest** | Backend Auth | `test/backend/auth.test.ts` | 9 | **PASS** |
| **Jest** | Backend Rate Limit | `test/backend/rate-limit.test.ts` | 3 | **PASS** |
| **Jest** | Backend Data Store | `test/backend/data-store.test.ts` | 4 | **PASS** |
| **Jest** | Backend API | `test/backend/api-products.test.ts` | 3 | **PASS** |
| **Jest** | Backend Models | `test/backend/models.test.ts` | 5 | **PASS** |
| **Selenium** | Full Browser E2E | `test/e2e/selenium-smoke.js` | 4 Scenarios | **PASS** |
| **TOTAL** | **Full System** | **12 Test Suites** | **48 Unit + E2E** | **100% PASS** |

---

## 3. Running Test Suites

### Complete Test Execution
```
npm test
```
*Executes both Vitest (Frontend) and Jest (Backend).* 

### Individual Test Suites
```
# Run Frontend Tests only (Vitest)
npm run test:frontend

# Run Backend Tests only (Jest)
npm run test:backend

# Run Test Coverage Report
npm run test:coverage

# Run Selenium End-to-End Smoke Test
npm run test:selenium
```

---

## 4. Selenium E2E Automation Scenario
The automated Selenium suite (`test/e2e/selenium-smoke.js`) validates:
1. **Headless Chrome Initialization:** Boots browser in `--headless=new` sandbox.
2. **Homepage Navigation:** Connects to `http://localhost:3000` and validates DOM stability.
3. **Promotional Banner Presence:** Detects promo code `PADACHINHO10` in store announcements.
4. **Link Navigation:** Simulates clicking `/shop` and verifies URL path transition.
5. **Footer Branding:** Asserts trust badges and national shipping guarantees.
