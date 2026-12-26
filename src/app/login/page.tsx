import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AuthPanel } from "@/components/auth-panel";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { getSupabaseEnv } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Sign in",
  description:
    "Sign in or create a Shrink account to manage short links and privacy-first analytics.",
  robots: {
    index: false,
    follow: false,
  },
};

interface LoginPageProps {
  searchParams: Promise<{ error?: string; next?: string; mode?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { isConfigured } = getSupabaseEnv();
  const resolvedSearchParams = await searchParams;

  if (isConfigured) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        redirect("/dashboard");
      }
    }
  }

  const initialMode =
    resolvedSearchParams.mode === "signup" ? "signup" : "signin";
  const initialError =
    resolvedSearchParams.error === "auth_callback_failed"
      ? "We could not complete your sign-in link. Please try signing in again."
      : null;

  return (
    <div className="surface-grid flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-zinc-200/80 bg-zinc-50/80 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/80">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
          >
            <BrandLogo />
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to home</span>
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12 sm:px-6">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            {initialMode === "signup"
              ? "Create your Shrink account"
              : "Sign in to Shrink"}
          </h1>
          <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
            Manage short links and analytics for{" "}
            <span className="font-mono text-xs text-zinc-700 dark:text-zinc-300">
              shrink.praveenyadav.in
            </span>
          </p>
        </div>

        <AuthPanel
          supabaseConfigured={isConfigured}
          initialMode={initialMode}
          initialError={initialError}
          nextPath={resolvedSearchParams.next ?? "/dashboard"}
        />

        <p className="mt-6 text-center text-xs text-zinc-500 dark:text-zinc-400">
          Protected with Supabase Auth &amp; Row Level Security.
        </p>
      </main>
    </div>
  );
}
