import { z } from "zod";
import { MODEL_CATALOGUE, PROVIDERS } from "@/lib/pricing/catalogue";
import {
  intakeResponseSchema,
  type ExtractedWorkload,
  type IntakeResponse,
} from "./schemas";
import { buildIntakeSystemPrompt, buildIntakeUserPrompt } from "./prompts";

const rawLlmPayloadSchema = z.object({
  workloads: z.array(z.unknown()).min(1).max(10),
  warnings: z.array(z.string()).default([]),
});

export interface LlmCompletionResult {
  rawText: string;
  actualMicroUsd?: number;
}

export interface LlmIntakeClient {
  extractWorkloads(
    systemPrompt: string,
    userPrompt: string,
    timeoutMs: number
  ): Promise<LlmCompletionResult>;
}

export class OpenAiIntakeClient implements LlmIntakeClient {
  constructor(
    private readonly apiKey: string,
    private readonly model: string
  ) {}

  async extractWorkloads(
    systemPrompt: string,
    userPrompt: string,
    timeoutMs: number
  ): Promise<LlmCompletionResult> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: this.model,
          temperature: 0,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        throw new Error(`LLM provider returned HTTP ${res.status}`);
      }

      const json = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const content = json.choices?.[0]?.message?.content;
      if (!content) {
        throw new Error("Empty response from LLM provider");
      }

      return { rawText: content };
    } finally {
      clearTimeout(timer);
    }
  }
}

const VALID_PROVIDER_IDS = new Set<string>(PROVIDERS.map((p) => p.id));
const MODEL_MAP = new Map(MODEL_CATALOGUE.map((m) => [m.modelKey, m]));

const TRACKED_FIELDS = [
  "label",
  "provider",
  "modelKey",
  "requestsPerMonth",
  "inputTokensPerRequest",
  "outputTokensPerRequest",
  "taskType",
  "qualityRequirement",
  "repeatedPrefixPercent",
  "batchEligiblePercent",
] as const;

function sanitizeExtractedWorkload(
  raw: ExtractedWorkload,
  warnings: string[],
  index: number
): ExtractedWorkload {
  const provenance = { ...raw.fieldProvenance };
  let provider = raw.provider;
  let modelKey = raw.modelKey;

  if (provider && !VALID_PROVIDER_IDS.has(provider)) {
    warnings.push(
      `Workload #${index + 1}: Unknown provider "${provider}" was cleared for manual selection.`
    );
    provider = null;
    modelKey = null;
  }

  if (modelKey) {
    const matched = MODEL_MAP.get(modelKey);
    if (!matched) {
      warnings.push(
        `Workload #${index + 1}: Unknown model "${modelKey}" was cleared for manual selection.`
      );
      modelKey = null;
    } else if (provider && matched.provider !== provider) {
      warnings.push(
        `Workload #${index + 1}: Model "${modelKey}" does not belong to "${provider}" and was cleared.`
      );
      modelKey = null;
    } else if (!provider) {
      provider = matched.provider;
      provenance.provider = provenance.provider ?? "inferred";
    }
  }

  const sanitized: ExtractedWorkload = {
    ...raw,
    provider,
    modelKey,
    fieldProvenance: provenance,
  };

  for (const field of TRACKED_FIELDS) {
    const value = sanitized[field];
    if (value === null || value === undefined) {
      sanitized.fieldProvenance[field] = "missing";
    } else if (!sanitized.fieldProvenance[field]) {
      sanitized.fieldProvenance[field] = "inferred";
    }
  }

  return sanitized;
}

export function validateAndSanitizeIntakeJson(rawText: string): IntakeResponse {
  const parsedJson: unknown = JSON.parse(rawText);
  const envelope = rawLlmPayloadSchema.parse(parsedJson);

  const combinedWarnings = [...envelope.warnings];
  const candidateResponse = intakeResponseSchema.parse({
    workloads: envelope.workloads,
    warnings: combinedWarnings,
    requiresReview: true,
  });

  const sanitizedWorkloads = candidateResponse.workloads.map((wl, idx) =>
    sanitizeExtractedWorkload(wl, combinedWarnings, idx)
  );

  return {
    workloads: sanitizedWorkloads,
    warnings: Array.from(new Set(combinedWarnings)),
    requiresReview: true,
  };
}

export type IntakeServiceResult =
  | { ok: true; data: IntakeResponse; actualMicroUsd?: number }
  | {
      ok: false;
      code:
        | "ai_disabled"
        | "timeout"
        | "invalid_output"
        | "provider_error";
      message: string;
    };

export async function runPlainEnglishIntake(
  description: string,
  clientOverride?: LlmIntakeClient | null,
  timeoutMs = 12_000
): Promise<IntakeServiceResult> {
  let client = clientOverride;
  if (client === undefined) {
    const apiKey = process.env.OPENAI_API_KEY;
    const model = process.env.LLM_MODEL || "gpt-4o-mini";
    client = apiKey ? new OpenAiIntakeClient(apiKey, model) : null;
  }

  if (!client) {
    return {
      ok: false,
      code: "ai_disabled",
      message:
        "AI intake is currently turned off (no server LLM key configured). Please enter your workload manually below.",
    };
  }

  try {
    const systemPrompt = buildIntakeSystemPrompt();
    const userPrompt = buildIntakeUserPrompt(description);
    const completion = await client.extractWorkloads(
      systemPrompt,
      userPrompt,
      timeoutMs
    );

    try {
      const data = validateAndSanitizeIntakeJson(completion.rawText);
      return {
        ok: true,
        data,
        actualMicroUsd: completion.actualMicroUsd,
      };
    } catch {
      return {
        ok: false,
        code: "invalid_output",
        message:
          "The AI returned an invalid or incomplete structure. Please use the manual workload form below.",
      };
    }
  } catch (error) {
    const isAbort =
      error instanceof Error &&
      (error.name === "AbortError" || error.message.toLowerCase().includes("abort"));
    if (isAbort) {
      return {
        ok: false,
        code: "timeout",
        message:
          "AI intake timed out. Please try again or enter your workload manually below.",
      };
    }
    return {
      ok: false,
      code: "provider_error",
      message:
        "AI intake is temporarily unavailable. Please enter your workload manually below.",
    };
  }
}
