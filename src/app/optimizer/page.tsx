import { OptimizerWorkspace } from "@/components/workload/OptimizerWorkspace";

export default function OptimizerPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          LLM Cost Optimizer
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Describe your workloads in plain English or enter them manually below.
          Your draft is saved automatically in this browser.
        </p>
      </div>

      <OptimizerWorkspace />
    </div>
  );
}
