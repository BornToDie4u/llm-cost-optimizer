import { persistedWorkloadStateSchema } from "@/features/workload/schemas";
import type { WorkloadLineInput } from "@/features/workload/types";

export const WORKLOAD_STORAGE_KEY = "stackmeter_workload_draft_v1";

export function createDefaultWorkloadLine(
  index = 1,
  useRandomId = false
): WorkloadLineInput {
  const id =
    useRandomId &&
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `wl-default-${index}`;

  return {
    id,
    label: index === 1 ? "Support Chat Bot" : `Workload ${index}`,
    provider: "openai",
    modelKey: "gpt-6.3-astra",
    requestsPerMonth: 40_000,
    inputTokensPerRequest: 1_500,
    outputTokensPerRequest: 400,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixPercent: 40,
    batchEligiblePercent: 0,
  };
}

export function loadPersistedWorkloads(
  storage: Pick<Storage, "getItem"> | null | undefined = typeof window !== "undefined"
    ? window.localStorage
    : null
): { workloads: WorkloadLineInput[]; recoveredFromInvalid: boolean } {
  if (!storage) {
    return { workloads: [createDefaultWorkloadLine(1)], recoveredFromInvalid: false };
  }

  try {
    const raw = storage.getItem(WORKLOAD_STORAGE_KEY);
    if (!raw) {
      return { workloads: [createDefaultWorkloadLine(1)], recoveredFromInvalid: false };
    }
    const parsedJson: unknown = JSON.parse(raw);
    const validated = persistedWorkloadStateSchema.safeParse(parsedJson);
    if (!validated.success || validated.data.workloads.length === 0) {
      return { workloads: [createDefaultWorkloadLine(1)], recoveredFromInvalid: true };
    }
    return {
      workloads: validated.data.workloads,
      recoveredFromInvalid: false,
    };
  } catch {
    return { workloads: [createDefaultWorkloadLine(1)], recoveredFromInvalid: true };
  }
}

export function savePersistedWorkloads(
  workloads: WorkloadLineInput[],
  storage: Pick<Storage, "setItem"> | null | undefined = typeof window !== "undefined"
    ? window.localStorage
    : null
): void {
  if (!storage) return;
  try {
    storage.setItem(
      WORKLOAD_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        workloads,
      })
    );
  } catch {
    // Ignore storage quota or private-browsing write errors
  }
}
