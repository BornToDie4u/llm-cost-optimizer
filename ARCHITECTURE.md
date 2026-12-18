# Architecture

> Status: Initial skeleton created on Day 1. Will be completed as modules are implemented.

## System Diagram

```mermaid
flowchart LR
  User --> UI["Next.js App Router UI"]
  UI -->|"POST /api/intake"| Intake["AI Intake (Rate Limit + $5/day Spend Guard)"]
  Intake -->|"Validated JSON"| UI
  UI -->|"POST /api/optimize"| Engine["Deterministic Cost Engine"]
  UI -->|"POST /api/reports & /api/leads"| DB[("PostgreSQL / Prisma")]
  UI -->|"GET /report/[publicId]"| PublicReport["Public-Safe Report + OG Image"]
```

## Planned Sections
- Data flow from plain-English input to final report
- Stack rationale (Next.js App Router, TypeScript, Tailwind, Prisma, PostgreSQL, Vitest)
- LLM cost and latency controls
- Scaling to 10,000 reports/day
- Cost-engine lever order & no-double-counting rules
- Privacy boundary between private leads and public reports
