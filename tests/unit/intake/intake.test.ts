import { describe, expect, it } from "vitest";
import {
  runPlainEnglishIntake,
  validateAndSanitizeIntakeJson,
  type LlmIntakeClient,
} from "@/features/intake/service";
import {
  InMemorySpendLedgerStore,
  reserveDailyLlmBudget,
} from "@/lib/security/spend-guard";

describe("AI intake validation and fallback", () => {
  it("accepts a valid structured response and preserves provenance", async () => {
    const mockClient: LlmIntakeClient = {
      async extractWorkloads() {
        return {
          rawText: JSON.stringify({
            workloads: [
              {
                label: "Support Bot",
                provider: "openai",
                modelKey: "gpt-6.3-astra",
                requestsPerMonth: 40000,
                inputTokensPerRequest: null,
                outputTokensPerRequest: null,
                taskType: "chat",
                qualityRequirement: "good_enough",
                repeatedPrefixPercent: 60,
                batchEligiblePercent: 0,
                fieldProvenance: {
                  label: "provided",
                  provider: "inferred",
                  modelKey: "inferred",
                  requestsPerMonth: "provided",
                  inputTokensPerRequest: "missing",
                  outputTokensPerRequest: "missing",
                  taskType: "inferred",
                  qualityRequirement: "inferred",
                  repeatedPrefixPercent: "inferred",
                  batchEligiblePercent: "inferred",
                },
              },
            ],
            warnings: [],
          }),
        };
      },
    };

    const res = await runPlainEnglishIntake("40k support chats/mo", mockClient);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.requiresReview).toBe(true);
      expect(res.data.workloads[0]?.modelKey).toBe("gpt-6.3-astra");
      expect(res.data.workloads[0]?.inputTokensPerRequest).toBeNull();
      expect(res.data.workloads[0]?.fieldProvenance.inputTokensPerRequest).toBe(
        "missing"
      );
    }
  });

  it("rejects unknown modelKey and marks it missing with a warning", () => {
    const result = validateAndSanitizeIntakeJson(
      JSON.stringify({
        workloads: [
          {
            label: "Tagging",
            provider: "openai",
            modelKey: "gpt-99-invented",
            requestsPerMonth: 200000,
            inputTokensPerRequest: 500,
            outputTokensPerRequest: 50,
            taskType: "classification_extraction",
            qualityRequirement: "cheapest_that_works",
            repeatedPrefixPercent: 0,
            batchEligiblePercent: 100,
            fieldProvenance: {
              modelKey: "provided",
            },
          },
        ],
        warnings: [],
      })
    );

    expect(result.workloads[0]?.modelKey).toBeNull();
    expect(result.workloads[0]?.fieldProvenance.modelKey).toBe("missing");
    expect(result.warnings.some((w) => w.includes("gpt-99-invented"))).toBe(
      true
    );
  });

  it("returns invalid_output fallback when LLM returns malformed JSON", async () => {
    const mockClient: LlmIntakeClient = {
      async extractWorkloads() {
        return { rawText: "Here is your JSON: {broken" };
      },
    };

    const res = await runPlainEnglishIntake("40k chats", mockClient);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.code).toBe("invalid_output");
    }
  });

  it("returns timeout fallback when LLM call aborts", async () => {
    const mockClient: LlmIntakeClient = {
      async extractWorkloads() {
        const err = new Error("The operation was aborted");
        err.name = "AbortError";
        throw err;
      },
    };

    const res = await runPlainEnglishIntake("40k chats", mockClient);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.code).toBe("timeout");
    }
  });

  it("returns ai_disabled when no client/API key is configured", async () => {
    const res = await runPlainEnglishIntake("40k chats", null);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.code).toBe("ai_disabled");
    }
  });
});

describe("atomic daily LLM spend guard", () => {
  it("rejects calls once the $5/day cap is exhausted and prevents concurrent overrun", async () => {
    const store = new InMemorySpendLedgerStore();
    // Cap is $5.00 = 5,000,000 micro-USD. Attempt 6 concurrent reservations of $1.00 each.
    const results = await Promise.all(
      Array.from({ length: 6 }, () => reserveDailyLlmBudget(1_000_000, store))
    );

    const allowedCount = results.filter((r) => r.allowed).length;
    const rejected = results.filter((r) => !r.allowed);

    expect(allowedCount).toBe(5);
    expect(rejected).toHaveLength(1);
    expect(rejected[0]?.reason).toBe("cap_exceeded");
  });
});
