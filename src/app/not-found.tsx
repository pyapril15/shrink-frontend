import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { siteConfig } from "@/config/site";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-center text-slate-900 dark:bg-slate-950 dark:text-slate-50">
      <Link
        href="/"
        className="mb-8 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:focus-visible:outline-teal-400"
      >
        <BrandLogo />
      </Link>

      <p className="font-mono text-sm font-semibold tabular-nums text-teal-700 dark:text-teal-400">
        404 · Not Found
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-3 max-w-md text-sm text-slate-600 dark:text-slate-400">
        This route does not exist on{" "}
        <span className="font-mono text-xs">{siteConfig.url}</span>. Short link
        redirects resolve through{" "}
        <span className="font-mono text-xs">{siteConfig.apiBaseUrl}</span>.
      </p>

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
