import { describe, expect, it } from "vitest";
import {
  WORKLOAD_STORAGE_KEY,
  loadPersistedWorkloads,
  savePersistedWorkloads,
  createDefaultWorkloadLine,
} from "@/features/workload/form/storage";

describe("workload browser persistence", () => {
  it("recovers safely with default workload when stored JSON is malformed", () => {
    const fakeStorage = {
      getItem: (key: string) =>
        key === WORKLOAD_STORAGE_KEY ? "{not-valid-json" : null,
    };

    const result = loadPersistedWorkloads(fakeStorage);
    expect(result.recoveredFromInvalid).toBe(true);
    expect(result.workloads).toHaveLength(1);
  });

  it("saves and reloads valid workload drafts", () => {
    const store = new Map<string, string>();
    const fakeStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
    };

    const line = createDefaultWorkloadLine(1);
    savePersistedWorkloads([line], fakeStorage);
    const loaded = loadPersistedWorkloads(fakeStorage);

    expect(loaded.recoveredFromInvalid).toBe(false);
    expect(loaded.workloads).toHaveLength(1);
    expect(loaded.workloads[0]?.modelKey).toBe(line.modelKey);
  });
});
