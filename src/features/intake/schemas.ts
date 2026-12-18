import { z } from "zod";
import { QUALITY_REQUIREMENTS, TASK_TYPES } from "@/features/workload/types";

export const MAX_INTAKE_DESCRIPTION_CHARS = 2000;

export const intakeRequestSchema = z.object({
  description: z
    .string()
    .trim()
    .min(10, "Please enter at least 10 characters describing your LLM workload.")
    .max(
      MAX_INTAKE_DESCRIPTION_CHARS,
      `Description must be ${MAX_INTAKE_DESCRIPTION_CHARS} characters or fewer.`
    ),
});

export const fieldProvenanceValueSchema = z.enum([
  "provided",
  "inferred",
  "missing",
]);

export const extractedWorkloadSchema = z.object({
  label: z.string().trim().max(80).nullable(),
  provider: z.string().trim().nullable(),
  modelKey: z.string().trim().nullable(),
  requestsPerMonth: z.number().int().min(0).max(10_000_000_000).nullable(),
  inputTokensPerRequest: z.number().int().min(1).max(2_000_000).nullable(),
  outputTokensPerRequest: z.number().int().min(1).max(500_000).nullable(),
  taskType: z.enum(TASK_TYPES).nullable(),
  qualityRequirement: z.enum(QUALITY_REQUIREMENTS).nullable(),
  repeatedPrefixPercent: z.number().min(0).max(100).nullable(),
  batchEligiblePercent: z.number().min(0).max(100).nullable(),
  fieldProvenance: z.record(z.string(), fieldProvenanceValueSchema),
});

export const intakeResponseSchema = z.object({
  workloads: z.array(extractedWorkloadSchema).min(1).max(10),
  warnings: z.array(z.string()),
  requiresReview: z.literal(true),
});

export type IntakeRequest = z.infer<typeof intakeRequestSchema>;
export type ExtractedWorkload = z.infer<typeof extractedWorkloadSchema>;
export type IntakeResponse = z.infer<typeof intakeResponseSchema>;
