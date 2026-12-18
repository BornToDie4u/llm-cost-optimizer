# Automated Tests

Minimum required: 8 tests (≥ 5 on cost engine including no-double-counting, ≥ 2 on LLM output validation).

## Running Tests
```bash
npm run test
```

## Test Inventory
- `tests/unit/pricing/smoke.test.ts` — Decimal-safe USD formatting and non-negative clamping (`npm run test`).
- `tests/unit/pricing/storage.test.ts` — Browser-persisted workload draft saving, loading, and malformed-JSON recovery (`npm run test`).
