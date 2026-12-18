"use client";

import { useEffect, useState } from "react";
import { Copy, Plus, Trash2, AlertCircle, CheckCircle2 } from "lucide-react";
import {
  QUALITY_REQUIREMENTS,
  QUALITY_REQUIREMENT_LABELS,
  TASK_TYPES,
  TASK_TYPE_LABELS,
  type WorkloadLineInput,
} from "@/features/workload/types";
import { workloadFormSchema } from "@/features/workload/schemas";
import {
  createDefaultWorkloadLine,
  loadPersistedWorkloads,
  savePersistedWorkloads,
} from "@/features/workload/form/storage";
import {
  MODEL_CATALOGUE,
  PROVIDERS,
  getModelsByProvider,
} from "@/lib/pricing/catalogue";
import type { ProviderId } from "@/lib/pricing/types";

type FieldErrors = Record<string, string>;

export function WorkloadForm() {
  const [workloads, setWorkloads] = useState<WorkloadLineInput[]>(() => [
    createDefaultWorkloadLine(1),
  ]);
  const [hydrated, setHydrated] = useState(false);
  const [recoveredNotice, setRecoveredNotice] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitStatus, setSubmitStatus] = useState<string | null>(null);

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

  function updateLine(
    index: number,
    patch: Partial<WorkloadLineInput>
  ) {
    setWorkloads((prev) =>
      prev.map((line, i) => (i === index ? { ...line, ...patch } : line))
    );
    setSubmitStatus(null);
  }

  function handleProviderChange(index: number, provider: ProviderId) {
    const models = getModelsByProvider(provider);
    const firstModelKey = models[0]?.modelKey ?? "";
    updateLine(index, { provider, modelKey: firstModelKey });
  }

  function addLine() {
    setWorkloads((prev) => [
      ...prev,
      createDefaultWorkloadLine(prev.length + 1, true),
    ]);
    setSubmitStatus(null);
  }

  function duplicateLine(index: number) {
    setWorkloads((prev) => {
      const source = prev[index];
      if (!source) return prev;
      const copy: WorkloadLineInput = {
        ...source,
        id:
          typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : `wl-${Date.now()}-copy`,
        label: `${source.label} (Copy)`,
      };
      const next = [...prev];
      next.splice(index + 1, 0, copy);
      return next;
    });
    setSubmitStatus(null);
  }

  function removeLine(index: number) {
    if (workloads.length <= 1) return;
    setWorkloads((prev) => prev.filter((_, i) => i !== index));
    setErrors({});
    setSubmitStatus(null);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = workloadFormSchema.safeParse({ workloads });
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".");
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      setSubmitStatus(null);
      return;
    }

    setErrors({});
    setSubmitStatus(
      `Validated ${parsed.data.workloads.length} workload line(s). Deterministic cost calculation will be connected in Day 3.`
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {recoveredNotice && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Saved browser draft was invalid or outdated, so we reset to a clean
            default workload.
          </span>
        </div>
      )}

      {workloads.map((line, index) => {
        const providerModels = getModelsByProvider(line.provider as ProviderId);
        const activeModels =
          providerModels.length > 0 ? providerModels : MODEL_CATALOGUE;

        const err = (field: keyof WorkloadLineInput) =>
          errors[`workloads.${index}.${field}`];

        return (
          <fieldset
            key={line.id}
            className="rounded-lg border border-slate-200 bg-white p-5 shadow-2xs"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <legend className="text-sm font-semibold text-slate-900">
                Workload #{index + 1}
              </legend>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => duplicateLine(index)}
                  className="inline-flex items-center gap-1.5 rounded border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Duplicate
                </button>
                <button
                  type="button"
                  onClick={() => removeLine(index)}
                  disabled={workloads.length <= 1}
                  className="inline-flex items-center gap-1.5 rounded border border-slate-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Remove
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {/* Label */}
              <div>
                <label
                  htmlFor={`wl-${index}-label`}
                  className="block text-xs font-medium text-slate-700"
                >
                  Workload name <span className="text-red-600">*</span>
                </label>
                <input
                  id={`wl-${index}-label`}
                  type="text"
                  value={line.label}
                  onChange={(e) => updateLine(index, { label: e.target.value })}
                  aria-invalid={Boolean(err("label"))}
                  aria-describedby={err("label") ? `wl-${index}-label-err` : undefined}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                  placeholder="e.g., Support Bot"
                />
                {err("label") && (
                  <p id={`wl-${index}-label-err`} className="mt-1 text-xs text-red-600">
                    {err("label")}
                  </p>
                )}
              </div>

              {/* Provider */}
              <div>
                <label
                  htmlFor={`wl-${index}-provider`}
                  className="block text-xs font-medium text-slate-700"
                >
                  Current provider <span className="text-red-600">*</span>
                </label>
                <select
                  id={`wl-${index}-provider`}
                  value={line.provider}
                  onChange={(e) =>
                    handleProviderChange(index, e.target.value as ProviderId)
                  }
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                >
                  {PROVIDERS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Model */}
              <div>
                <label
                  htmlFor={`wl-${index}-model`}
                  className="block text-xs font-medium text-slate-700"
                >
                  Current model <span className="text-red-600">*</span>
                </label>
                <select
                  id={`wl-${index}-model`}
                  value={line.modelKey}
                  onChange={(e) => updateLine(index, { modelKey: e.target.value })}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                >
                  {activeModels.map((m) => (
                    <option key={m.modelKey} value={m.modelKey}>
                      {m.displayName} (${m.inputPricePerMillion}/$
                      {m.outputPricePerMillion})
                    </option>
                  ))}
                </select>
              </div>

              {/* Requests per month */}
              <div>
                <label
                  htmlFor={`wl-${index}-requests`}
                  className="block text-xs font-medium text-slate-700"
                >
                  Requests per month <span className="text-red-600">*</span>
                </label>
                <input
                  id={`wl-${index}-requests`}
                  type="number"
                  min={0}
                  value={line.requestsPerMonth}
                  onChange={(e) =>
                    updateLine(index, {
                      requestsPerMonth: Number(e.target.value),
                    })
                  }
                  aria-invalid={Boolean(err("requestsPerMonth"))}
                  aria-describedby={
                    err("requestsPerMonth")
                      ? `wl-${index}-requests-err`
                      : undefined
                  }
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                />
                {err("requestsPerMonth") && (
                  <p
                    id={`wl-${index}-requests-err`}
                    className="mt-1 text-xs text-red-600"
                  >
                    {err("requestsPerMonth")}
                  </p>
                )}
              </div>

              {/* Input tokens */}
              <div>
                <label
                  htmlFor={`wl-${index}-input`}
                  className="block text-xs font-medium text-slate-700"
                >
                  Avg input tokens / request{" "}
                  <span className="text-red-600">*</span>
                </label>
                <input
                  id={`wl-${index}-input`}
                  type="number"
                  min={1}
                  value={line.inputTokensPerRequest}
                  onChange={(e) =>
                    updateLine(index, {
                      inputTokensPerRequest: Number(e.target.value),
                    })
                  }
                  aria-invalid={Boolean(err("inputTokensPerRequest"))}
                  aria-describedby={
                    err("inputTokensPerRequest")
                      ? `wl-${index}-input-err`
                      : `wl-${index}-input-help`
                  }
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                />
                <p id={`wl-${index}-input-help`} className="mt-1 text-xs text-slate-500">
                  ~750 words ≈ 1,000 tokens
                </p>
                {err("inputTokensPerRequest") && (
                  <p id={`wl-${index}-input-err`} className="mt-1 text-xs text-red-600">
                    {err("inputTokensPerRequest")}
                  </p>
                )}
              </div>

              {/* Output tokens */}
              <div>
                <label
                  htmlFor={`wl-${index}-output`}
                  className="block text-xs font-medium text-slate-700"
                >
                  Avg output tokens / request{" "}
                  <span className="text-red-600">*</span>
                </label>
                <input
                  id={`wl-${index}-output`}
                  type="number"
                  min={1}
                  value={line.outputTokensPerRequest}
                  onChange={(e) =>
                    updateLine(index, {
                      outputTokensPerRequest: Number(e.target.value),
                    })
                  }
                  aria-invalid={Boolean(err("outputTokensPerRequest"))}
                  aria-describedby={
                    err("outputTokensPerRequest")
                      ? `wl-${index}-output-err`
                      : undefined
                  }
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                />
                {err("outputTokensPerRequest") && (
                  <p
                    id={`wl-${index}-output-err`}
                    className="mt-1 text-xs text-red-600"
                  >
                    {err("outputTokensPerRequest")}
                  </p>
                )}
              </div>

              {/* Task type */}
              <div>
                <label
                  htmlFor={`wl-${index}-task`}
                  className="block text-xs font-medium text-slate-700"
                >
                  Task type <span className="text-red-600">*</span>
                </label>
                <select
                  id={`wl-${index}-task`}
                  value={line.taskType}
                  onChange={(e) =>
                    updateLine(index, {
                      taskType: e.target.value as WorkloadLineInput["taskType"],
                    })
                  }
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                >
                  {TASK_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {TASK_TYPE_LABELS[t]}
                    </option>
                  ))}
                </select>
              </div>

              {/* Quality requirement */}
              <div>
                <label
                  htmlFor={`wl-${index}-quality`}
                  className="block text-xs font-medium text-slate-700"
                >
                  Quality requirement <span className="text-red-600">*</span>
                </label>
                <select
                  id={`wl-${index}-quality`}
                  value={line.qualityRequirement}
                  onChange={(e) =>
                    updateLine(index, {
                      qualityRequirement: e.target
                        .value as WorkloadLineInput["qualityRequirement"],
                    })
                  }
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                >
                  {QUALITY_REQUIREMENTS.map((q) => (
                    <option key={q} value={q}>
                      {QUALITY_REQUIREMENT_LABELS[q]}
                    </option>
                  ))}
                </select>
              </div>

              {/* Repeated prefix % */}
              <div>
                <label
                  htmlFor={`wl-${index}-prefix`}
                  className="block text-xs font-medium text-slate-700"
                >
                  Repeated prefix % (caching)
                </label>
                <input
                  id={`wl-${index}-prefix`}
                  type="number"
                  min={0}
                  max={100}
                  value={line.repeatedPrefixPercent}
                  onChange={(e) =>
                    updateLine(index, {
                      repeatedPrefixPercent: Number(e.target.value),
                    })
                  }
                  aria-invalid={Boolean(err("repeatedPrefixPercent"))}
                  aria-describedby={
                    err("repeatedPrefixPercent")
                      ? `wl-${index}-prefix-err`
                      : `wl-${index}-prefix-help`
                  }
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                />
                <p id={`wl-${index}-prefix-help`} className="mt-1 text-xs text-slate-500">
                  System prompt / shared context share
                </p>
                {err("repeatedPrefixPercent") && (
                  <p
                    id={`wl-${index}-prefix-err`}
                    className="mt-1 text-xs text-red-600"
                  >
                    {err("repeatedPrefixPercent")}
                  </p>
                )}
              </div>

              {/* Batch eligible % */}
              <div>
                <label
                  htmlFor={`wl-${index}-batch`}
                  className="block text-xs font-medium text-slate-700"
                >
                  Batch-eligible % (24h window)
                </label>
                <input
                  id={`wl-${index}-batch`}
                  type="number"
                  min={0}
                  max={100}
                  value={line.batchEligiblePercent}
                  onChange={(e) =>
                    updateLine(index, {
                      batchEligiblePercent: Number(e.target.value),
                    })
                  }
                  aria-invalid={Boolean(err("batchEligiblePercent"))}
                  aria-describedby={
                    err("batchEligiblePercent")
                      ? `wl-${index}-batch-err`
                      : `wl-${index}-batch-help`
                  }
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                />
                <p id={`wl-${index}-batch-help`} className="mt-1 text-xs text-slate-500">
                  Async jobs that can wait up to 24h
                </p>
                {err("batchEligiblePercent") && (
                  <p id={`wl-${index}-batch-err`} className="mt-1 text-xs text-red-600">
                    {err("batchEligiblePercent")}
                  </p>
                )}
              </div>
            </div>
          </fieldset>
        );
      })}

      {submitStatus && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{submitStatus}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={addLine}
          className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add workload line
        </button>

        <button
          type="submit"
          className="rounded-md bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
        >
          Calculate savings
        </button>
      </div>
    </form>
  );
}
