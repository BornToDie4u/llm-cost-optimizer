import { WorkloadForm } from "@/components/workload/WorkloadForm";

export default function OptimizerPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          LLM Cost Optimizer
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Add your production LLM workloads below. Your draft is saved
          automatically in this browser.
        </p>
      </div>

      {/* Plain-English intake section (wired in Day 2) */}
      <section
        aria-labelledby="plain-english-heading"
        className="mb-8 rounded-lg border border-dashed border-slate-300 bg-white p-5"
      >
        <h2
          id="plain-english-heading"
          className="text-sm font-semibold text-slate-900"
        >
          Plain-English Intake (AI-assisted — coming in Day 2)
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          Soon you can describe your stack in plain English (e.g., &ldquo;40k
          support chats/mo on a frontier model + 200k nightly ticket tags&rdquo;)
          and review extracted fields before calculation. Manual entry below
          always works independently.
        </p>
      </section>

      <WorkloadForm />
    </div>
  );
}
