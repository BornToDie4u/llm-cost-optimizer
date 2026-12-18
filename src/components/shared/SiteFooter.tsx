import Link from "next/link";
import { PRICING_CATALOGUE_VERSION } from "@/lib/pricing/catalogue";

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          StackMeter by Meterline. Deterministic cost estimates using official
          provider rates verified {PRICING_CATALOGUE_VERSION}.
        </p>
        <div className="flex items-center gap-4">
          <Link href="/optimizer" className="hover:text-slate-900 underline">
            Cost Optimizer
          </Link>
          <Link href="/#faq" className="hover:text-slate-900 underline">
            FAQ
          </Link>
        </div>
      </div>
    </footer>
  );
}
