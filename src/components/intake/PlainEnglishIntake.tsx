"use client";

import { useState } from "react";
import { AlertTriangle, Check, Sparkles } from "lucide-react";
import type { ExtractedWorkload, IntakeResponse } from "@/features/intake/schemas";
import {
  QUALITY_REQUIREMENTS,
  QUALITY_REQUIREMENT_LABELS,
  TASK_TYPES,
  TASK_TYPE_LABELS,
  type FieldProvenance,
  type WorkloadLineInput,
} from "@/features/workload/types";
import {
  MODEL_CATALOGUE,
  PROVIDERS,
  getModelsByProvider,
} from "@/lib/pricing/catalogue";
import type { ProviderId } from "@/lib/pricing/types";

const EXAMPLE_PROMPT =
  "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.";

function ProvenanceBadge({ status }: { status?: FieldProvenance }) {
  const value = status ?? "missing";
  const styles: Record<FieldProvenance, string> = {
    provided: "bg-emerald-50 text-emerald-800 border-emerald-200",
    inferred: "bg-amber-50 text-amber-800 border-amber-200",
    missing: "bg-rose-50 text-rose-800 border-rose-200",
  };

  return (
    <span
      className={`ml-1.5 inline-block rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${styles[value]}`}
    >
      {value}
    </span>
  );
}

interface PlainEnglishIntakeProps {
  onApplyWorkloads: (lines: WorkloadLineInput[]) => void;
}

export function PlainEnglishIntake({ onApplyWorkloads }: PlainEnglishIntakeProps) {
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reviewData, setReviewData] = useState<IntakeResponse | null>(null);
  const [appliedNotice, setAppliedNotice] = useState(false);

  async function handleExtract() {
    setErrorMsg(null);
    setAppliedNotice(false);

    if (description.trim().length < 10) {
      setErrorMsg("Please enter at least 10 characters describing your workload.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });

      const payload = (await res.json()) as IntakeResponse & {
        message?: string;
      };

      if (!res.ok) {
        setErrorMsg(
          payload.message ??
            "AI intake could not process your request. Please enter your workload manually below."
        );
        setReviewData(null);
        return;
      }

      setReviewData(payload);
    } catch {
      setErrorMsg(
        "Network error reaching AI intake. Manual workload entry below remains fully available."
      );
      setReviewData(null);
    } finally {
      setLoading(false);
    }
  }

  function updateDraft(index: number, patch: Partial<ExtractedWorkload>) {
    setReviewData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        workloads: prev.workloads.map((item, i) =>
          i === index ? { ...item, ...patch } : item
        ),
      };
    });
  }

  function handleApplyToForm() {
    if (!reviewData) return;

    const converted: WorkloadLineInput[] = reviewData.workloads.map((w, idx) => {
      const provider = (w.provider as ProviderId) || "openai";
      const providerModels = getModelsByProvider(provider);
      const fallbackModel =
        providerModels[0]?.modelKey ?? MODEL_CATALOGUE[0]!.modelKey;

      return {
        id:
          typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : `wl-intake-${Date.now()}-${idx}`,
        label: w.label?.trim() || `Extracted Workload #${idx + 1}`,
        provider,
        modelKey: w.modelKey ?? fallbackModel,
        requestsPerMonth: w.requestsPerMonth ?? 10_000,
        inputTokensPerRequest: w.inputTokensPerRequest ?? 1_000,
        outputTokensPerRequest: w.outputTokensPerRequest ?? 300,
        taskType: w.taskType ?? "chat",
        qualityRequirement: w.qualityRequirement ?? "good_enough",
        repeatedPrefixPercent: w.repeatedPrefixPercent ?? 0,
        batchEligiblePercent: w.batchEligiblePercent ?? 0,
        fieldProvenance: w.fieldProvenance,
      };
    });

    onApplyWorkloads(converted);
    setAppliedNotice(true);
  }

  return (
    <section
      aria-labelledby="plain-english-heading"
      className="mb-8 rounded-lg border border-slate-200 bg-white p-5 shadow-2xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="plain-english-heading"
            className="flex items-center gap-2 text-base font-semibold text-slate-900"
          >
            <Sparkles className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            Describe your workload in plain English (optional)
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            AI extracts structured fields for your review before any cost math
            runs. You can always skip this and use the manual form below.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setDescription(EXAMPLE_PROMPT)}
          className="rounded border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
        >
          Try example
        </button>
      </div>

      <div className="mt-3">
        <label htmlFor="intake-description" className="sr-only">
          Plain-English workload description
        </label>
        <textarea
          id="intake-description"
          rows={3}
          maxLength={2000}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={EXAMPLE_PROMPT}
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-slate-500">
            {description.length} / 2000 characters
          </span>
          <button
            type="button"
            onClick={handleExtract}
            disabled={loading}
            className="rounded-md bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            {loading ? "Extracting..." : "Extract workloads"}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-md border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {reviewData && (
        <div className="mt-5 space-y-4 rounded-md border border-emerald-200 bg-emerald-50/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Review extracted fields before calculating
              </h3>
              <p className="text-xs text-slate-600">
                Check <span className="font-semibold text-amber-800">inferred</span>{" "}
                values and complete any{" "}
                <span className="font-semibold text-rose-800">missing</span> fields.
              </p>
            </div>
            <button
              type="button"
              onClick={handleApplyToForm}
              className="inline-flex items-center gap-1.5 rounded-md bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Confirm &amp; load into form
            </button>
          </div>

          {reviewData.warnings.length > 0 && (
            <ul className="list-disc space-y-1 pl-5 text-xs text-amber-900">
              {reviewData.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          )}

          {reviewData.workloads.map((w, i) => {
            const models = w.provider
              ? getModelsByProvider(w.provider as ProviderId)
              : MODEL_CATALOGUE;

            return (
              <div
                key={i}
                className="grid gap-3 rounded-md border border-slate-200 bg-white p-3 sm:grid-cols-2 lg:grid-cols-3"
              >
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Name <ProvenanceBadge status={w.fieldProvenance.label} />
                  </label>
                  <input
                    type="text"
                    value={w.label ?? ""}
                    onChange={(e) => updateDraft(i, { label: e.target.value })}
                    className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Provider <ProvenanceBadge status={w.fieldProvenance.provider} />
                  </label>
                  <select
                    value={w.provider ?? ""}
                    onChange={(e) =>
                      updateDraft(i, {
                        provider: e.target.value || null,
                        modelKey: null,
                      })
                    }
                    className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    <option value="">Select provider...</option>
                    {PROVIDERS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Model <ProvenanceBadge status={w.fieldProvenance.modelKey} />
                  </label>
                  <select
                    value={w.modelKey ?? ""}
                    onChange={(e) =>
                      updateDraft(i, { modelKey: e.target.value || null })
                    }
                    className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    <option value="">Select model...</option>
                    {models.map((m) => (
                      <option key={m.modelKey} value={m.modelKey}>
                        {m.displayName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Requests/mo{" "}
                    <ProvenanceBadge status={w.fieldProvenance.requestsPerMonth} />
                  </label>
                  <input
                    type="number"
                    value={w.requestsPerMonth ?? ""}
                    placeholder="Missing"
                    onChange={(e) =>
                      updateDraft(i, {
                        requestsPerMonth:
                          e.target.value === "" ? null : Number(e.target.value),
                      })
                    }
                    className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Input tokens{" "}
                    <ProvenanceBadge
                      status={w.fieldProvenance.inputTokensPerRequest}
                    />
                  </label>
                  <input
                    type="number"
                    value={w.inputTokensPerRequest ?? ""}
                    placeholder="Missing"
                    onChange={(e) =>
                      updateDraft(i, {
                        inputTokensPerRequest:
                          e.target.value === "" ? null : Number(e.target.value),
                      })
                    }
                    className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Output tokens{" "}
                    <ProvenanceBadge
                      status={w.fieldProvenance.outputTokensPerRequest}
                    />
                  </label>
                  <input
                    type="number"
                    value={w.outputTokensPerRequest ?? ""}
                    placeholder="Missing"
                    onChange={(e) =>
                      updateDraft(i, {
                        outputTokensPerRequest:
                          e.target.value === "" ? null : Number(e.target.value),
                      })
                    }
                    className="mt-1 w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Task type <ProvenanceBadge status={w.fieldProvenance.taskType} />
                  </label>
                  <select
                    value={w.taskType ?? "chat"}
                    onChange={(e) =>
                      updateDraft(i, {
                        taskType: e.target.value as ExtractedWorkload["taskType"],
                      })
                    }
                    className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    {TASK_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {TASK_TYPE_LABELS[t]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Quality{" "}
                    <ProvenanceBadge status={w.fieldProvenance.qualityRequirement} />
                  </label>
                  <select
                    value={w.qualityRequirement ?? "good_enough"}
                    onChange={(e) =>
                      updateDraft(i, {
                        qualityRequirement: e.target
                          .value as ExtractedWorkload["qualityRequirement"],
                      })
                    }
                    className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    {QUALITY_REQUIREMENTS.map((q) => (
                      <option key={q} value={q}>
                        {QUALITY_REQUIREMENT_LABELS[q]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Prefix %{" "}
                      <ProvenanceBadge
                        status={w.fieldProvenance.repeatedPrefixPercent}
                      />
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={w.repeatedPrefixPercent ?? 0}
                      onChange={(e) =>
                        updateDraft(i, {
                          repeatedPrefixPercent: Number(e.target.value),
                        })
                      }
                      className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Batch %{" "}
                      <ProvenanceBadge
                        status={w.fieldProvenance.batchEligiblePercent}
                      />
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={w.batchEligiblePercent ?? 0}
                      onChange={(e) =>
                        updateDraft(i, {
                          batchEligiblePercent: Number(e.target.value),
                        })
                      }
                      className="mt-1 w-full rounded border border-slate-300 px-2 py-1.5 font-mono text-xs"
                    />
                  </div>
                </div>
              </div>
            );
          })}

          {appliedNotice && (
            <p className="text-xs font-medium text-emerald-800">
              Loaded into the workload form below. Review all fields and click
              &ldquo;Calculate savings&rdquo; when ready.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
