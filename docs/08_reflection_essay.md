# 08. Learning Log & Reflection Essay (CO4, PO12)
## CSE 3206 – Software Engineering Sessional

---

## 📋 Learning Log

| Week / Date | Module / Task | Technical Decision / Tool Explored | Challenge Encountered | Resolution / Lesson Learned |
|---|---|---|---|---|
| **Week 1–2** | Requirement Analysis & Catalog | Next.js App Router & Tailwind CSS | Schema design for footwear EU sizing & discounts | Separated variant stock (`sizes: []`) from base product info |
| **Week 3–4** | Cart & Pricing Engine | React Context API & localStorage | State desynchronization on page refresh | Implemented client-side hydration check in `CartContext.tsx` |
| **Week 5–6** | Order Tracking & Storage | Local JSON Fallback vs MongoDB Atlas | Managing persistent data when Atlas cluster is unreachable | Designed Repository pattern in `lib/data-store.ts` for zero downtime |
| **Week 7–8** | Authentication & Security | HMAC-SHA256 Token Signing & bcrypt | Unsigned cookies vulnerable to role escalation | Built server-side signed payload verification in `lib/auth.ts` |
| **Week 9–10** | Testing & CI Hardening | Vitest + Jest + Selenium + CI | Next.js 16.4.0 CVE security advisory | Applied automated security patch upgrade to Next.js 16.4.6 |

---

## ✍️ Reflection Essay (CO4, PO12)
*(Word Count Requirement: 500 – 700 words)*

> [!NOTE]
> **Instructions for the Student:**
> As specified in the assignment prompt, this essay evaluates your individual technical reflection, personal decision-making, learning resource evaluation, and next-skill roadmap.
>
> Fill in the 4 structured sections below in your own voice before your viva submission:
> 
> ### 1. Technical Decisions & Architectural Rationale (~150 words)
> *Discuss why you chose Next.js full-stack, why the Incremental Model fit the project best, and how adopting design patterns (Singleton for MongoDB, Repository for dual data store) prevented technical debt.*
>
> ### 2. Key Challenges Faced & Problem-Solving (~150 words)
> *Highlight 2 real challenges from development: e.g., upgrading Next.js across security advisories without breaking the build, and resolving Jest open handles caused by background rate-limiting timers.*
>
> ### 3. Evaluation of Learning Resources (~150 words)
> *Evaluate the documentation, official guides, and tutorials you consulted (e.g., Next.js App Router docs, Vitest documentation, Mongoose official guides) — what was clear and what required hands-on trial and error.*
>
> ### 4. Plan for the Next Skill (PO12 - Lifelong Learning) (~150 words)
> *Outline your next technical goal based on the lessons learned from Padachinho (e.g., mastering Docker containerization, Redis distributed caching, or Kubernetes cluster orchestration).*
