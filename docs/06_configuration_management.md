# 06. Configuration Management & Git Workflow
## CSE 3206 Assignment – Version Control & Collaboration

---

## 1. Branching Strategy & Naming Conventions
A structured branching convention was enforced to maintain clean isolation between stable releases, integration work, and active feature development:

- `main`: Production-ready, fully verified stable code.
- `develop`: Nightly integration branch for completed increments.
- `feature/<module-name>`: Scoped branch for developing specific functional capabilities (e.g., `feature/cart-pricing`, `feature/rbac-auth`).
- `fix/<issue-name>`: Targeted patch branch for bug fixes and security remediation (e.g., `fix/security-next-16.4.6`).

---

## 2. Pull Request (PR) Reviews & Decisions

### PR #1: Feature – Dynamic Cart Pricing & Coupon Validation (ACCEPTED)
- **Branch:** `feature/cart-pricing` -> `develop`
- **Description:** Introduced `CartContext` with real-time subtotal, coupon deduction (`PADACHINHO10`), and localStorage caching.
- **Reviewer Feedback:**
  > *"Looks solid. Please ensure that empty cart states zero out the delivery fee rather than defaulting to ৳70. Once updated, approved for merge."*
- **Resolution:** Updated `CartContext.tsx` line 84 to evaluate `subtotal === 0 ? 0 : 70`.
- **Status:** **Merged (Accepted)** into `main`.

---

### PR #2: Feature – Insecure Direct Token Storage (REJECTED / REVISED)
- **Branch:** `feature/plain-token-auth` -> `develop`
- **Description:** Initial customer session implementation storing unsigned JSON strings in browser cookies.
- **Reviewer Feedback (Rejection Notice):**
  > *"REJECTED. Storing raw JSON in client cookies violates NFR 3 (Security). Any client can tamper with customer IDs or escalate roles to super_admin. Rewrite with cryptographic HMAC-SHA256 signatures and expiration timestamps."*
- **Revision Action Taken:** Re-architected `lib/auth.ts` to sign session cookies with server-side `SESSION_SECRET` using HMAC-SHA256 (`createCustomerToken` / `verifyCustomerToken`).
- **Status:** **Revised & Merged as Secure Auth**.

---

## 3. Merge Conflict Simulation & Resolution Record

During the integration of `feature/next-config-tuning` into `main`, a merge conflict occurred in `next.config.ts` due to simultaneous experimental configuration changes:

### The Conflict State (`next.config.ts`)
```text
<<<<<<< HEAD (main)
  experimental: {
    agentFeedback: true,
    agentUpgrade: "security",
  },
=======
  experimental: {
    agentFeedback: false,
    turbopackRules: true,
  },
>>>>>>> feature/next-config-tuning
```

### Resolution Steps
1. **Identify Conflicted Files:**
   ```powershell
   git status
   # Both modified: next.config.ts
   ```
2. **Inspect and Resolve Manually:**
   Retained security upgrades and agent feedback while preserving Turbopack optimization rules:
   ```ts
   experimental: {
     agentFeedback: true,
     agentUpgrade: "security",
   },
   ```
3. **Stage and Finalize Merge Commit:**
   ```powershell
   git add next.config.ts
   git commit -m "merge: resolve experimental config conflict in next.config.ts"
   ```

---

## 4. Conventional Commit Standards
All commits follow the **Conventional Commits** specification:
- `feat:` New end-user features
- `fix:` Bug fixes and security patches
- `test:` Adding or updating unit/E2E test suites
- `docs:` Documentation additions or modifications
- `refactor:` Code reorganization without behavioral alteration
