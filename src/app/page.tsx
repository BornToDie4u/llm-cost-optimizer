import Link from "next/link";
import { ArrowRight, CheckCircle2, FileText, ShieldCheck, Sliders } from "lucide-react";
import { PRICING_CATALOGUE_VERSION, PROVIDERS } from "@/lib/pricing/catalogue";

export default function HomePage() {
  return (
    <div className="bg-slate-50">
      {/* Hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="max-w-3xl">
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
              Pricing verified {PRICING_CATALOGUE_VERSION} · No login required
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              Stop overpaying for frontier models on routine LLM tasks.
            </h1>
            <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg">
              Describe your AI workloads in plain English or enter your volume.
              Get an instant, deterministic breakdown of model downgrades, prompt
              caching, batch pricing, and routing savings.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/optimizer"
                className="inline-flex items-center gap-2 rounded-md bg-emerald-700 px-5 py-3 text-sm font-semibold text-white shadow-xs hover:bg-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
              >
                Analyze my LLM costs
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="#example-report"
                className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
              >
                See example breakdown
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">
          How it works
        </h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <FileText className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            <h3 className="mt-3 text-base font-semibold text-slate-900">
              1. Describe your workloads
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Enter each endpoint or job manually, or paste a plain-English
              description and review every inferred token count before running math.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <Sliders className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            <h3 className="mt-3 text-base font-semibold text-slate-900">
              2. Deterministic lever analysis
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Our code-only engine applies model downgrade, routing, prompt
              caching, and batch pricing in sequence without double-counting.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <CheckCircle2 className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            <h3 className="mt-3 text-base font-semibold text-slate-900">
              3. Shareable report
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Inspect top-3 qualifying models per workload and share a public URL
              with your team—no account or credit card required.
            </p>
          </div>
        </div>
      </section>

      {/* Illustrative Example */}
      <section
        id="example-report"
        className="border-y border-slate-200 bg-white py-14"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">
              Example optimization report
            </h2>
            <span className="rounded bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
              Illustrative example (not a customer claim)
            </span>
          </div>
          <div className="mt-6 grid gap-4 rounded-lg border border-slate-200 bg-slate-50 p-6 sm:grid-cols-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Current monthly spend
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-slate-900">
                $2,420.00
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Support bot + nightly ticket tagging on flagship model
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Optimized monthly spend
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-emerald-700">
                $615.00
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Mid-tier downgrade + prompt caching + 24h batch tagging
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Estimated annual savings
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-slate-900">
                $21,660.00
              </p>
              <p className="mt-1 text-xs text-slate-600">
                74.6% reduction before committed-capacity discounts
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Supported Providers */}
      <section id="providers" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">
          Supported providers
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Every rate is sourced from official provider pricing documentation and
          stamped with a verification date.
        </p>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {PROVIDERS.map((p) => (
            <div
              key={p.id}
              className="rounded-md border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800"
            >
              {p.name}
            </div>
          ))}
        </div>
      </section>

      {/* Trust section */}
      <section className="border-y border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex items-start gap-3">
            <ShieldCheck
              className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                Transparent, deterministic math
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
                An LLM is used only if you choose plain-English intake—and every
                extracted field is shown for your review before calculation. All
                costs, model rankings, cache rules, and batch discounts are computed
                in deterministic code with zero double-counting.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">
          Frequently asked questions
        </h2>
        <dl className="mt-6 grid gap-6 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <dt className="text-sm font-semibold text-slate-900">
              Is my data stored?
            </dt>
            <dd className="mt-2 text-sm leading-6 text-slate-600">
              In-progress drafts stay in your browser. Reports are saved to our
              database only when you generate or save a shareable report, and public
              URLs never include your email or company name.
            </dd>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <dt className="text-sm font-semibold text-slate-900">
              How accurate is this?
            </dt>
            <dd className="mt-2 text-sm leading-6 text-slate-600">
              Token math uses official published provider rates. Savings are
              estimates based on your traffic volume, task type, and documented
              provider cache/batch eligibility—not guarantees.
            </dd>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <dt className="text-sm font-semibold text-slate-900">
              Why not stack every discount on the baseline?
            </dt>
            <dd className="mt-2 text-sm leading-6 text-slate-600">
              Applying prompt caching savings to a model you already replaced
              inflates results. We apply levers sequentially so every dollar of
              savings reconciles cleanly.
            </dd>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <dt className="text-sm font-semibold text-slate-900">
              Do I need an account?
            </dt>
            <dd className="mt-2 text-sm leading-6 text-slate-600">
              No. You can run the optimizer and view your full cost breakdown
              without signing up or entering an email.
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
