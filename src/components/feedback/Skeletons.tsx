export { EmptyState } from "@/components/empty-state";
export { ErrorBanner as ErrorState } from "@/components/error-banner";

export function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="space-y-2">
        <div className="h-7 w-40 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
        <div className="h-4 w-72 max-w-full animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800/70" />
      </div>

      <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-slate-900"
          />
        ))}
      </div>

      <div className="h-32 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-slate-900" />

      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-slate-900">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="flex items-center justify-between gap-4">
            <div className="flex-1 space-y-2">
              <div className="h-4 w-32 animate-pulse rounded-md bg-slate-200 dark:bg-slate-800" />
              <div className="h-3 w-64 max-w-full animate-pulse rounded-md bg-slate-100 dark:bg-slate-800/70" />
            </div>
            <div className="h-6 w-20 animate-pulse rounded-full bg-slate-100 dark:bg-slate-800" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AnalyticsSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading analytics">
      <div className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-slate-900" />
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-slate-900"
          />
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-slate-900 lg:col-span-8" />
        <div className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-slate-900 lg:col-span-4" />
      </div>
    </div>
  );
}
