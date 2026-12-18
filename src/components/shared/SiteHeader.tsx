import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 text-base font-semibold tracking-tight text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 rounded"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-emerald-700 text-xs font-bold text-white">
            SM
          </span>
          <span>StackMeter</span>
          <span className="hidden text-xs font-normal text-slate-500 sm:inline">
            by Meterline
          </span>
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-4 sm:gap-6">
          <Link
            href="/#how-it-works"
            className="hidden text-sm font-medium text-slate-600 hover:text-slate-900 sm:inline"
          >
            How it works
          </Link>
          <Link
            href="/#providers"
            className="hidden text-sm font-medium text-slate-600 hover:text-slate-900 sm:inline"
          >
            Providers
          </Link>
          <Link
            href="/optimizer"
            className="rounded-md bg-emerald-700 px-3.5 py-2 text-sm font-semibold text-white shadow-xs hover:bg-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
          >
            Analyze my LLM costs
          </Link>
        </nav>
      </div>
    </header>
  );
}
