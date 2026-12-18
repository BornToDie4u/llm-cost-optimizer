import { z } from "zod";
import { QUALITY_REQUIREMENTS, TASK_TYPES } from "./types";

export const workloadLineSchema = z.object({
  id: z.string().min(1),
  label: z
    .string()
    .trim()
    .min(1, "Give this workload a short name (e.g., Support Bot).")
    .max(80, "Workload name must be 80 characters or fewer."),
  provider: z.string().min(1, "Select a provider."),
  modelKey: z.string().min(1, "Select a model."),
  requestsPerMonth: z.coerce
    .number({ message: "Enter a valid number of requests." })
    .int("Requests per month must be a whole number.")
    .min(0, "Requests per month cannot be negative.")
    .max(10_000_000_000, "Requests per month is unrealistically high."),
  inputTokensPerRequest: z.coerce
    .number({ message: "Enter average input tokens." })
    .int("Input tokens must be a whole number.")
    .min(1, "Input tokens must be at least 1.")
    .max(2_000_000, "Input tokens exceed maximum supported context."),
  outputTokensPerRequest: z.coerce
    .number({ message: "Enter average output tokens." })
    .int("Output tokens must be a whole number.")
    .min(1, "Output tokens must be at least 1.")
    .max(500_000, "Output tokens exceed maximum supported output."),
  taskType: z.enum(TASK_TYPES, { message: "Select a task type." }),
  qualityRequirement: z.enum(QUALITY_REQUIREMENTS, {
    message: "Select a quality requirement.",
  }),
  repeatedPrefixPercent: z.coerce
    .number({ message: "Enter a percentage from 0 to 100." })
    .min(0, "Percentage cannot be negative.")
    .max(100, "Percentage cannot exceed 100%."),
  batchEligiblePercent: z.coerce
    .number({ message: "Enter a percentage from 0 to 100." })
    .min(0, "Percentage cannot be negative.")
    .max(100, "Percentage cannot exceed 100%."),
});

export const workloadFormSchema = z.object({
  workloads: z
    .array(workloadLineSchema)
    .min(1, "Add at least one workload line.")
    .max(20, "Maximum 20 workload lines per report."),
});

export const persistedWorkloadStateSchema = z.object({
  version: z.literal(1),
  workloads: z.array(
    z.object({
      id: z.string().min(1),
      label: z.string(),
      provider: z.string(),
      modelKey: z.string(),
      requestsPerMonth: z.number(),
      inputTokensPerRequest: z.number(),
      outputTokensPerRequest: z.number(),
      taskType: z.enum(TASK_TYPES),
      qualityRequirement: z.enum(QUALITY_REQUIREMENTS),
      repeatedPrefixPercent: z.number(),
      batchEligiblePercent: z.number(),
    })
  ),
});

export type ValidatedWorkloadForm = z.infer<typeof workloadFormSchema>;
