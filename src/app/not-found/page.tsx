import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Link2Off } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Link Unavailable",
  description: "This short link could not be found or has expired.",
  robots: {
    index: false,
    follow: false,
  },
};

interface NotFoundRouteProps {
  searchParams: Promise<{
    code?: string | string[];
    reason?: string | string[];
  }>;
}

function getSingleParam(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return typeof raw === "string" ? raw.trim().slice(0, 128) : "";
}

export default async function ShortLinkNotFoundPage({
  searchParams,
}: NotFoundRouteProps) {
  const resolvedParams = await searchParams;
  const reason = getSingleParam(resolvedParams.reason).toLowerCase();
  const code = getSingleParam(resolvedParams.code);
  const isExpired = reason === "expired";

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-center text-slate-900 dark:bg-slate-950 dark:text-slate-50">
      <Link
        href="/"
        className="mb-8 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:focus-visible:outline-teal-400"
      >
        <BrandLogo />
      </Link>

      <div
        className={`mb-4 inline-flex size-12 items-center justify-center rounded-xl border ${
          isExpired
            ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
            : "border-slate-200 bg-slate-50 text-slate-600 dark:border-white/[0.08] dark:bg-slate-900 dark:text-slate-400"
        }`}
      >
        {isExpired ? (
          <Clock className="size-6" aria-hidden="true" />
        ) : (
          <Link2Off className="size-6" aria-hidden="true" />
        )}
      </div>

      <p
        className={`font-mono text-xs font-semibold uppercase tracking-wider tabular-nums ${
          isExpired
            ? "text-amber-700 dark:text-amber-300"
            : "text-teal-700 dark:text-teal-400"
        }`}
      >
        {isExpired ? "410 · Link Expired" : "404 · Link Not Found"}
      </p>

      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
        {isExpired ? "This short link has expired" : "Short link not found"}
      </h1>

      <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-400">
        {isExpired
          ? "The owner configured an expiration time for this link and it is no longer redirecting."
          : "No active short link matches this address. It may have been deleted, paused, or mistyped."}
      </p>

      {code && (
        <div className="mt-5 inline-flex max-w-full items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs tabular-nums text-slate-700 dark:border-white/[0.08] dark:bg-slate-900 dark:text-slate-300">
          <span className="truncate">
            {siteConfig.apiBaseUrl}/{code}
          </span>
        </div>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-teal-800 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:bg-teal-400 dark:text-slate-950 dark:hover:bg-teal-300 dark:focus-visible:outline-teal-400"
        >
          Back to home
        </Link>
        <Link
          href="/dashboard"
          className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-900 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:border-white/[0.08] dark:bg-slate-900 dark:text-slate-50 dark:hover:bg-slate-800 dark:focus-visible:outline-teal-400"
        >
          Open dashboard
        </Link>
      </div>
    </main>
  );
}
