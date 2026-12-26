"use client";

import { siteConfig } from "@/config/site";
import { useApiHealth } from "@/hooks/useApiHealth";

export function LiveApiStatusPill() {
  const { latencyMs } = useApiHealth();

  return (
    <a
      href={`${siteConfig.apiBaseUrl}/readyz`}
      target="_blank"
      rel="noreferrer"
      className="inline-flex min-h-[30px] min-w-[268px] max-w-full items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-sm text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:border-white/[0.08] dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:focus-visible:outline-teal-400"
    >
      <span className="relative flex size-2" aria-hidden="true">
        {latencyMs !== null && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        )}
        <span className="relative inline-flex size-2 rounded-full bg-emerald-500 dark:bg-emerald-400" />
      </span>
      <span className="font-mono text-xs tabular-nums">
        {latencyMs !== null
          ? `All systems operational · ${latencyMs}ms`
          : "All systems operational"}
      </span>
    </a>
  );
}
