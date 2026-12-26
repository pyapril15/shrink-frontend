"use client";

import Link from "next/link";
import { AlertCircle, RotateCcw } from "lucide-react";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-center text-slate-900 dark:bg-slate-950 dark:text-slate-50">
      <div className="mb-4 inline-flex size-12 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-600 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-400">
        <AlertCircle className="size-6" aria-hidden="true" />
      </div>

      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Something went wrong
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
        An unexpected error occurred while rendering this page. You can try
        again or return to the home page.
      </p>

      {error.digest && (
        <p className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-xs tabular-nums text-slate-600 dark:border-white/[0.08] dark:bg-slate-900 dark:text-slate-400">
          Error code: {error.digest}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-teal-800 active:scale-[0.98] dark:bg-teal-400 dark:text-slate-950 dark:hover:bg-teal-300"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          <span>Try again</span>
        </button>
        <Link
          href="/"
          className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-900 transition hover:bg-slate-50 dark:border-white/[0.08] dark:bg-slate-900 dark:text-slate-50 dark:hover:bg-slate-800"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}
