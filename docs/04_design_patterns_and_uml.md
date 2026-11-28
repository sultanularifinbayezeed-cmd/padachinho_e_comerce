# 04. Design Patterns & UML Class Diagram
## CSE 3206 Assignment – Software Architecture

---

## 1. Selected Design Patterns (Three Patterns across Three Categories)

### Pattern 1: Creational Category — Singleton Pattern
- **Component in Codebase:** `lib/mongodb.ts`
- **Problem it Solves:** In serverless and Next.js environments, every incoming HTTP API request can potentially instantiate a new database connection client. Unmanaged instantiations rapidly exhaust MongoDB's connection pool, leading to connection timeouts and memory leaks.
- **Implementation in Padachinho:** A global cached promise object (`globalWithMongoose._mongooseCache`) stores the connection instance. Consecutive requests check the cache and reuse the active connection rather than reconnecting.
- **Alternative Considered & Rejected:**
  - *Naive Instantiation (`mongoose.connect()` inside every API route):* Rejected because serverless route execution spins up hundreds of duplicate connections under concurrent traffic.

---

### Pattern 2: Structural Category — Repository / Adapter Pattern
- **Component in Codebase:** `lib/data-store.ts`
- **Problem it Solves:** Decouples higher-level e-commerce business operations (e.g. `getAllProductsFromStore`, `createOrderInStore`, `logAuditEvent`) from the physical persistence mechanism.
- **Implementation in Padachinho:** The Data Store acts as a Repository providing clean async CRUD interfaces. If MongoDB Atlas is reachable, it uses Mongoose models; if MongoDB connection fails or is unavailable offline, it seamlessly falls back to reading/writing local JSON documents (`data/*.json`). The caller (API route) is completely unaware of the underlying storage medium.
- **Alternative Considered & Rejected:**
  - *Direct Database Queries in Route Handlers:* Rejected because it tightly couples API routes to MongoDB syntax, prevents offline testing, and makes mocking during unit tests cumbersome.

---

### Pattern 3: Behavioral Category — Strategy Pattern
- **Component in Codebase:** `app/context/CartContext.tsx` and `models/Coupon.ts`
- **Problem it Solves:** Dynamic discounts (percentage discount, fixed reduction, free delivery threshold) require flexible algorithms that change based on user input without altering the core checkout flow.
- **Implementation in Padachinho:** `CartContext` delegates pricing rules to coupon strategy evaluators:
  - `percentage`: computes `(subtotal * percent) / 100` with an optional `maxDiscount` cap.
  - `fixed`: subtracts a fixed amount (e.g. ৳200).
  - `freeship`: overrides `deliveryCharge` to ৳0.
- **Alternative Considered & Rejected:**
  - *Hardcoded Conditional Cascades in UI:* Rejected because adding seasonal promotional schemes (e.g. Eid Drop, Black Friday) would require modifying UI views rather than defining coupon rules.

---

## 2. UML Class Diagram

```mermaid
classDiagram
    class MongoDBConnection {
        <<Singleton>>
        -static _mongooseCache: Object
        +connectToDatabase(): Promise~Connection~
    }

    class DataStoreRepository {
        <<Repository / Adapter>>
        +getAllProductsFromStore(filterArchived: boolean): Promise~Product[]~
        +getProductByIdFromStore(id: string): Promise~Product~
        +createOrderInStore(orderData: Object): Promise~Order~
        +logAuditEvent(actor: Object, action: string, entity: string): Promise~void~
        -readJsonFile(filename: string, default: any): any
        -writeJsonFile(filename: string, data: any): void
    }

    class AuthManager {
        <<Utility>>
        +hashPassword(plainText: string): Promise~string~
        +comparePassword(plainText: string, hash: string): Promise~boolean~
        +createCustomerToken(customer: Object): string
        +verifyCustomerToken(token: string): CustomerPayload
        +createAdminToken(admin: Object): string
        +verifyAdminToken(token: string): AdminPayload
        +hasAdminPermission(role: string, allowedRoles: string[]): boolean
    }

    class CartContextState {
        <<Strategy Client>>
        +cart: CartItem[]
        +wishlist: string[]
        +appliedCoupon: string
        +deliveryCharge: number
        +addToCart(item: CartItemInput): void
        +removeFromCart(id: string, size: string): void
        +applyCoupon(code: string): CouponResult
        +calculateFinalTotal(): number
    }

    class ProductModel {
        +id: string
        +name: string
        +price: number
        +originalPrice: number
        +category: string
        +sizes: string[]
        +inStock: boolean
    }

    class OrderModel {
        +orderId: string
        +customer: Object
        +items: OrderItem[]
        +financials: Object
        +status: string
        +payment: Object
    }

    class CouponStrategy {
        <<Behavioral Strategy>>
        +code: string
        +discountType: string
        +discountValue: number
        +calculateDiscount(subtotal: number): number
    }

    DataStoreRepository ..> MongoDBConnection : relies on
    DataStoreRepository --> ProductModel : manages
    DataStoreRepository --> OrderModel : manages
    CartContextState --> CouponStrategy : applies
    CartContextState --> ProductModel : contains items of
```
