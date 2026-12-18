# Automated Tests

Minimum required: 8 tests (≥ 5 on cost engine including no-double-counting, ≥ 2 on LLM output validation).

## Running Tests
```bash
npm run test
```

## Test Inventory
- `tests/unit/pricing/smoke.test.ts` (2 tests) — Decimal-safe USD formatting and non-negative clamping.
- `tests/unit/pricing/storage.test.ts` (2 tests) — Browser-persisted workload draft saving, loading, and malformed-JSON recovery.
- `tests/unit/intake/intake.test.ts` (6 tests) — Valid AI intake acceptance & provenance, unknown `modelKey` rejection, malformed JSON fallback, timeout abort fallback, AI-disabled fallback, and atomic `$5/day` spend guard concurrency/cap enforcement.
