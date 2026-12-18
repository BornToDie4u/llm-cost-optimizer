import { MODEL_CATALOGUE, PROVIDERS } from "@/lib/pricing/catalogue";
import { QUALITY_REQUIREMENTS, TASK_TYPES } from "@/features/workload/types";

export const INTAKE_PROMPT_VERSION = "2026-12-19-v1";

export function buildIntakeSystemPrompt(): string {
  const providerIds = PROVIDERS.map((p) => p.id).join(", ");
  const modelList = MODEL_CATALOGUE.map(
    (m) => `- provider="${m.provider}", modelKey="${m.modelKey}" (${m.displayName}, ${m.category})`
  ).join("\n");

  return `You are a strict structured-extraction parser for an LLM Cost Optimizer.
Your ONLY job is to convert a user's plain-English description of their LLM API workloads into valid JSON.

Rules:
1. Return ONLY a JSON object matching the exact schema below. No markdown fences, no commentary.
2. Never invent or guess missing token counts, request volumes, or exact models if the user did not state or clearly imply them. Use null and mark those fields as "missing" in fieldProvenance.
3. If a user describes a generic class (e.g., "GPT-4-class" or "a frontier model"), set modelKey to null (or provider to "openai" if OpenAI was implied, with modelKey: null) and mark modelKey as "missing" so the user chooses the exact model.
4. Allowed provider IDs: ${providerIds}
5. Allowed modelKey values (must match provider):
${modelList}
6. Allowed taskType values: ${TASK_TYPES.join(", ")}
7. Allowed qualityRequirement values: ${QUALITY_REQUIREMENTS.join(", ")}
8. For every field (label, provider, modelKey, requestsPerMonth, inputTokensPerRequest, outputTokensPerRequest, taskType, qualityRequirement, repeatedPrefixPercent, batchEligiblePercent), set fieldProvenance[field] to:
   - "provided" if explicitly stated by the user
   - "inferred" if reasonably inferred from context (e.g. "nightly job" -> batchEligiblePercent: 100, "long system prompt" -> repeatedPrefixPercent: 60, "tags tickets" -> taskType: "classification_extraction")
   - "missing" if value is null

Required JSON output shape:
{
  "workloads": [
    {
      "label": string | null,
      "provider": string | null,
      "modelKey": string | null,
      "requestsPerMonth": number | null,
      "inputTokensPerRequest": number | null,
      "outputTokensPerRequest": number | null,
      "taskType": string | null,
      "qualityRequirement": string | null,
      "repeatedPrefixPercent": number | null,
      "batchEligiblePercent": number | null,
      "fieldProvenance": {
        "label": "provided" | "inferred" | "missing",
        "provider": "provided" | "inferred" | "missing",
        "modelKey": "provided" | "inferred" | "missing",
        "requestsPerMonth": "provided" | "inferred" | "missing",
        "inputTokensPerRequest": "provided" | "inferred" | "missing",
        "outputTokensPerRequest": "provided" | "inferred" | "missing",
        "taskType": "provided" | "inferred" | "missing",
        "qualityRequirement": "provided" | "inferred" | "missing",
        "repeatedPrefixPercent": "provided" | "inferred" | "missing",
        "batchEligiblePercent": "provided" | "inferred" | "missing"
      }
    }
  ],
  "warnings": string[]
}`;
}

export function buildIntakeUserPrompt(description: string): string {
  return `Extract the LLM workload lines from this description:\n\n"""\n${description}\n"""`;
}
