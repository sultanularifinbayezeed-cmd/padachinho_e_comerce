# 07. Self-Directed Learning (New Tool / Technique)
## CSE 3206 Assignment – Beyond-Syllabus Tool Evaluation

---

## 1. Selected Tool / Technique
**Tool Selected:** **Turbopack + Vitest Next-Generation Build & Testing System** with **GitHub Actions CI/CD Pipeline**

---

## 2. Motivation & Technical Need
In traditional React and Next.js applications, **Webpack** and **Jest (with Babel/ts-jest)** are standard choices taught in academia. However, in enterprise e-commerce platforms with large component trees and image assets:
- Webpack cold compilation times frequently exceed 25–40 seconds.
- Jest frontend testing requires heavy Babel transpilation and incurs significant execution overhead in memory.

To modernize development and ensure fast, reliable local and continuous integration, we investigated and adopted **Turbopack** (Rust-based incremental bundler) paired with **Vitest** (Vite-native test runner).

---

## 3. Comparison with Alternatives

| Feature / Metric | Traditional Tooling (Webpack + Jest) | Selected Modern Tooling (Turbopack + Vitest) |
|---|---|---|
| **Compilation Engine** | JavaScript / Node.js runtime | Rust-powered low-level architecture |
| **Cold Startup Time** | ~15–30 seconds | **~1.6–2.2 seconds** (measured in Padachinho) |
| **Hot Module Replacement (HMR)** | 800ms–2500ms on large trees | **Sub-50ms** instant updates |
| **Configuration Complexity** | Complex Babel/Webpack transform configurations | Unified Vite config (`vitest.config.mts`) sharing paths |
| **ESM & TypeScript Support** | Requires Babel presets & ts-jest shims | Native TypeScript & ESM out-of-the-box |
| **Memory Consumption** | High (frequently exceeds 1.5GB on CI) | **~60% less memory utilization** |

---

## 4. Practical Implementation in Padachinho
1. **Next.js Turbopack Integration:**
   Activated in `package.json` (`next dev --turbopack` and `next build`). Configured custom image remote patterns and Tailwind Turbopack loaders in `next.config.ts`.
2. **Vitest Frontend Integration:**
   Configured in `vitest.config.mts` using `@vitejs/plugin-react` and `jsdom`. All 22 frontend tests execute in under 6 seconds.
3. **GitHub Actions Automation:**
   Added `.github/workflows/ci.yml` matrix testing across Node 20.x and 22.x, ensuring zero-regression code delivery on every push.

---

## 5. Challenges Encountered & Workarounds

### Challenge 1: Peer Dependency Mismatch with Node Types
- *Issue:* Installing `vitest@5` reported conflicting peer dependencies with `@types/node@20`.
- *Resolution:* Upgraded `@types/node` to `^24` to match the native system runtime (v24.19.0), achieving clean peer dependency resolution without using dangerous `--force` overrides.

### Challenge 2: Background Timer Leaks in Jest Backend Runner
- *Issue:* In-memory rate limiting interval in `lib/rate-limit.ts` prevented Jest from exiting cleanly after completing tests.
- *Resolution:* Applied `timer.unref?.()` to Node background intervals, allowing test runner worker processes to terminate gracefully immediately upon assertion completion.
