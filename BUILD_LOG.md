# Build Log

## Day 1 — 2026-12-18
**Hours worked:** 2
**Shipped today:** Researched and documented 19 models across 7 providers in `PRICING_SOURCES.md` and `src/lib/pricing/catalogue.ts`; configured Prisma 7 PostgreSQL schema (`prisma/schema.prisma`, `prisma.config.ts`) and generated client; built domain Zod schemas, landing page (`/`), and multi-workload manual input UI (`/optimizer`) with add/duplicate/remove and `localStorage` persistence.
**Learned:** Prisma 7 moved datasource URLs out of `schema.prisma` into `prisma.config.ts` and uses `@prisma/adapter-pg` for Postgres connections. Also verified that Groq's mainstream Llama models are Enterprise/Contact-Sales, so we included Together AI for Llama per-token pricing alongside Groq's public `gpt-oss` self-serve rates.
**Stuck on:** Nothing blocking. Need to begin 3 real customer conversations in parallel with Day 2–3 work.
**Tomorrow:** Implement `MODEL_TIERS.md`, the server-side AI plain-English intake (`/api/intake`) with Zod validation, rate limiting, and atomic `$5/day` spend guard, plus review/edit UI.
