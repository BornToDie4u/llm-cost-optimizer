# Build Log

## Day 1 — 2026-12-18
**Hours worked:** 2
**Shipped today:** Researched and documented 19 models across 7 providers in `PRICING_SOURCES.md` and `src/lib/pricing/catalogue.ts`; configured Prisma 7 PostgreSQL schema (`prisma/schema.prisma`, `prisma.config.ts`) and generated client; built domain Zod schemas, landing page (`/`), and multi-workload manual input UI (`/optimizer`) with add/duplicate/remove and `localStorage` persistence.
**Learned:** Prisma 7 moved datasource URLs out of `schema.prisma` into `prisma.config.ts` and uses `@prisma/adapter-pg` for Postgres connections. Also verified that Groq's mainstream Llama models are Enterprise/Contact-Sales, so we included Together AI for Llama per-token pricing alongside Groq's public `gpt-oss` self-serve rates.
**Stuck on:** Nothing blocking. Need to begin 3 real customer conversations in parallel with Day 2–3 work.
**Tomorrow:** Implement `MODEL_TIERS.md`, the server-side AI plain-English intake (`/api/intake`) with Zod validation, rate limiting, and atomic `$5/day` spend guard, plus review/edit UI.

## Day 2 — 2026-12-19
**Hours worked:** 2
**Shipped today:** Documented task-specific quality tiers and benchmark sources in `MODEL_TIERS.md`; implemented per-IP rate limiting (`src/lib/security/rate-limit.ts`) and atomic `$5/day` UTC spend guard (`src/lib/security/spend-guard.ts`); built `POST /api/intake` with Zod validation, catalogue sanitization, `provided`/`inferred`/`missing` provenance, and graceful fallback; built the extracted-field Review & Confirm UI (`PlainEnglishIntake.tsx`) and added 6 unit tests in `tests/unit/intake/intake.test.ts` + `PROMPTS.md`.
**Learned:** Enforcing a `SpendLedgerStore` reservation before the LLM call and settling after prevents concurrent requests from racing past the `$5/day` cap.
**Stuck on:** Nothing blocking.
**Tomorrow:** Build the deterministic cost engine (`src/features/optimizer/*`), `POST /api/optimize`, and ≥ 5 cost-engine unit tests including no-double-counting.
