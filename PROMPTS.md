# Prompts & Intake Schema (`PROMPTS.md`)

Prompt version: `2026-12-19-v1` (implemented in `src/features/intake/prompts.ts` and `src/features/intake/schemas.ts`).

The LLM is used **only** for plain-English workload extraction. Cost calculations, model rankings, and savings are 100% deterministic code.

---

## System Prompt

```text
You are a strict structured-extraction parser for an LLM Cost Optimizer.
Your ONLY job is to convert a user's plain-English description of their LLM API workloads into valid JSON.

Rules:
1. Return ONLY a JSON object matching the exact schema below. No markdown fences, no commentary.
2. Never invent or guess missing token counts, request volumes, or exact models if the user did not state or clearly imply them. Use null and mark those fields as "missing" in fieldProvenance.
3. If a user describes a generic class (e.g., "GPT-4-class" or "a frontier model"), set modelKey to null (or provider to "openai" if OpenAI was implied, with modelKey: null) and mark modelKey as "missing" so the user chooses the exact model.
4. Allowed provider IDs: openai, anthropic, google, mistral, deepseek, together, groq
5. Allowed modelKey values (must match provider): <enumerated from MODEL_CATALOGUE>
6. Allowed taskType values: chat, classification_extraction, summarisation, code_generation, rag_qa, agentic_multi_step
7. Allowed qualityRequirement values: must_stay_frontier, good_enough, cheapest_that_works
8. For every field (...), set fieldProvenance[field] to:
   - "provided" if explicitly stated by the user
   - "inferred" if reasonably inferred from context (e.g. "nightly job" -> batchEligiblePercent: 100, "long system prompt" -> repeatedPrefixPercent: 60, "tags tickets" -> taskType: "classification_extraction")
   - "missing" if value is null
```

## Output Schema (Zod)

Validated in `src/features/intake/schemas.ts` (`intakeResponseSchema`):
- `workloads`: array (1–10) of:
  - `label`: `string | null`
  - `provider`: `string | null` (validated against `PROVIDERS`)
  - `modelKey`: `string | null` (validated against `MODEL_CATALOGUE` and matched to `provider`)
  - `requestsPerMonth`: `number | null`
  - `inputTokensPerRequest`: `number | null`
  - `outputTokensPerRequest`: `number | null`
  - `taskType`: `TaskType | null`
  - `qualityRequirement`: `QualityRequirement | null`
  - `repeatedPrefixPercent`: `number | null`
  - `batchEligiblePercent`: `number | null`
  - `fieldProvenance`: `Record<string, "provided" | "inferred" | "missing">`
- `warnings`: `string[]`
- `requiresReview`: `true`

---

## Why It Was Written This Way & What Didn't Work

1. **Catalogue Grounding**: Early extraction tests without an explicit list of allowed `modelKey` values caused the model to output retired or hallucinated IDs (e.g., `"gpt-4o"` or `"claude-3-5-sonnet"`). Injecting the exact `MODEL_CATALOGUE` keys and enforcing server-side sanitization (`sanitizeExtractedWorkload`) eliminates unmapped model IDs.
2. **Preventing Hallucinated Token Counts**: Without Rule #2 and #3, LLMs tend to fill in plausible numbers (like `500` input tokens) when users only say `"40k chats/month"`. Requiring `null` + `"missing"` provenance ensures users explicitly review and supply missing numbers before cost math runs.
3. **Abuse & Cost Controls**: `POST /api/intake` enforces a `2,000`-character input limit, per-IP rate limiting (`10` requests / `10` min), a `12s` abort timeout, and an atomic `$5.00/day` UTC spend guard (`reserveDailyLlmBudget`).
