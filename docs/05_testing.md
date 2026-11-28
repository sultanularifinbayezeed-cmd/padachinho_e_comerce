# 05. Software Testing Documentation
## Test-Driven Development, Vitest, Jest & Selenium E2E

---

## 1. Testing Philosophy & Test-Driven Development (TDD)
Testing was structured according to the classic **Test Pyramid**:
1. **Unit Tests (Broad base):** Fast, isolated tests for state transitions, calculations, and UI component contracts.
2. **Integration Tests (Middle tier):** API route request/response handling, data-store fallback, and model validation.
3. **End-to-End Tests (Top apex):** Full-browser UI flow validation with headless Selenium WebDriver.

### Test Isolation with Mocks
- **Routing Isolation:** `next/navigation` (`useRouter`) is mocked with virtual push/refresh spies in `SocialLoginButtons.test.tsx`.
- **Context Isolation:** `useCart()` is isolated with mock state functions to test `ProductCard.test.tsx` and `ToastNotification.test.tsx` independently.
- **Storage Isolation:** `localStorage` is completely cleared and mocked during each `CartContext` lifecycle test.
- **Database Isolation:** Database queries fall back to in-memory JSON fixtures during Jest execution, preventing side-effects on live databases.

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
```powershell
npm test
```
*Executes both Vitest (Frontend) and Jest (Backend).*

### Individual Test Suites
```powershell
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
