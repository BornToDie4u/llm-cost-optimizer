"use client";

import { useEffect, useState } from "react";
import { PlainEnglishIntake } from "@/components/intake/PlainEnglishIntake";
import { WorkloadForm } from "@/components/workload/WorkloadForm";
import {
  createDefaultWorkloadLine,
  loadPersistedWorkloads,
  savePersistedWorkloads,
} from "@/features/workload/form/storage";
import type { WorkloadLineInput } from "@/features/workload/types";

export function OptimizerWorkspace() {
  const [workloads, setWorkloads] = useState<WorkloadLineInput[]>(() => [
    createDefaultWorkloadLine(1),
  ]);
  const [hydrated, setHydrated] = useState(false);
  const [recoveredNotice, setRecoveredNotice] = useState(false);

  useEffect(() => {
    const loaded = loadPersistedWorkloads();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setWorkloads(loaded.workloads);
    setRecoveredNotice(loaded.recoveredFromInvalid);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    savePersistedWorkloads(workloads);
  }, [workloads, hydrated]);

  return (
    <>
      <PlainEnglishIntake
        onApplyWorkloads={(extracted) => {
          setWorkloads(extracted);
          setRecoveredNotice(false);
        }}
      />
      <WorkloadForm
        workloads={workloads}
        onWorkloadsChange={setWorkloads}
        recoveredNotice={recoveredNotice}
      />
    </>
  );
}
