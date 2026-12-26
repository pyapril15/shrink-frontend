"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronRight,
  ExternalLink,
  Link2,
  Loader2,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface DashboardSearchContextValue {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

const DashboardSearchContext =
  createContext<DashboardSearchContextValue | null>(null);

export function useDashboardSearch(): DashboardSearchContextValue {
  const contextValue = useContext(DashboardSearchContext);
  if (!contextValue) {
    throw new Error(
      "useDashboardSearch must be used within DashboardShell."
    );
  }
  return contextValue;
}

interface DashboardShellProps {
  userEmail: string;
  children: ReactNode;
}

export function DashboardShell({ userEmail, children }: DashboardShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState("");
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const isDashboardRoot = pathname === "/dashboard";
  const analyticsMatch = pathname.match(/^\/dashboard\/links\/(.+)$/);
  const activeShortCode = analyticsMatch
    ? decodeURIComponent(analyticsMatch[1])
    : null;

  useEffect(() => {
    if (!isDashboardRoot) {
      return;
    }
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDashboardRoot]);

  const userInitial = (userEmail.trim()[0] ?? "U").toUpperCase();

  const handleSignOut = useCallback(async () => {
    setIsSigningOut(true);
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    } finally {
      router.push("/");
      router.refresh();
    }
  }, [router]);

  const handleCreateLinkNav = useCallback(() => {
    setIsMobileOpen(false);
    if (isDashboardRoot) {
      const cardElement = document.getElementById("create-link-card");
      cardElement?.scrollIntoView({ behavior: "smooth", block: "center" });
      window.setTimeout(() => {
        const urlInput = document.getElementById("create-url-input");
        if (urlInput instanceof HTMLInputElement) {
          urlInput.focus();
        }
      }, 150);
    } else {
      router.push("/dashboard?create=1");
    }
  }, [isDashboardRoot, router]);

  function renderSidebarContent(options: { compact: boolean; mobile: boolean }) {
    const { compact, mobile } = options;

    return (
      <div className="flex h-full flex-col">
        {/* Sidebar Brand Header */}
        <div
          className={`flex h-16 shrink-0 items-center border-b border-zinc-200 dark:border-zinc-800 ${
            compact ? "justify-center px-2" : "justify-between px-4"
          }`}
        >
          <Link
            href="/dashboard"
            onClick={() => setIsMobileOpen(false)}
            className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
          >
            <BrandLogo compact={compact} />
          </Link>

          {mobile ? (
            <button
              type="button"
              onClick={() => setIsMobileOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <X className="h-4 w-4" />
            </button>
          ) : !compact ? (
            <button
              type="button"
              onClick={() => setIsCollapsed(true)}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4">
          {compact && !mobile && (
            <button
              type="button"
              onClick={() => setIsCollapsed(false)}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="mb-2 flex h-9 w-full items-center justify-center rounded-lg text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          )}

          {!compact && (
            <p className="px-2.5 pb-1 text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Menu
            </p>
          )}

          <Link
            href="/dashboard"
            onClick={() => setIsMobileOpen(false)}
            title={compact ? "Links" : undefined}
            className={`flex h-9 items-center gap-2.5 rounded-lg text-sm font-medium transition ${
              compact ? "justify-center px-0" : "px-2.5"
            } ${
              isDashboardRoot || activeShortCode
                ? "bg-zinc-900 text-white shadow-xs dark:bg-zinc-100 dark:text-zinc-900"
                : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            }`}
          >
            <Link2 className="h-4 w-4 shrink-0" />
            {!compact && <span>Links</span>}
          </Link>

          <button
            type="button"
            onClick={handleCreateLinkNav}
            title={compact ? "Create link" : undefined}
            className={`flex h-9 w-full items-center gap-2.5 rounded-lg text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 ${
              compact ? "justify-center px-0" : "px-2.5"
            }`}
          >
            <Plus className="h-4 w-4 shrink-0" />
            {!compact && <span>Create link</span>}
          </button>

          {!compact && (
            <p className="px-2.5 pt-4 pb-1 text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Resources
            </p>
          )}

          <a
            href="https://shrinkapi.praveenyadav.in/readyz"
            target="_blank"
            rel="noreferrer"
            title={compact ? "API Status" : undefined}
            className={`flex h-9 items-center rounded-lg text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 ${
              compact ? "justify-center px-0" : "justify-between px-2.5"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <span className="flex h-4 w-4 shrink-0 items-center justify-center">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              {!compact && <span>API</span>}
            </span>
            {!compact && (
              <ExternalLink className="h-3.5 w-3.5 text-zinc-400" />
            )}
          </a>
        </nav>

        {/* Bottom User Block */}
        <div className="shrink-0 border-t border-zinc-200 p-3 dark:border-zinc-800">
          {compact ? (
            <div className="flex flex-col items-center gap-2">
              <div
                title={userEmail}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-900 text-xs font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900"
              >
                {userInitial}
              </div>
              <ThemeToggle />
              <button
                type="button"
                onClick={() => void handleSignOut()}
                disabled={isSigningOut}
                aria-label="Sign out"
                title="Sign out"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                {isSigningOut ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <LogOut className="h-4 w-4" />
                )}
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5 rounded-xl bg-zinc-50 px-2.5 py-2 dark:bg-zinc-800/60">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-xs font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
                  {userInitial}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-zinc-900 dark:text-zinc-100">
                    {userEmail}
                  </p>
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                    Supabase Auth
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <ThemeToggle />
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  disabled={isSigningOut}
                  className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                >
                  {isSigningOut ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <LogOut className="h-3.5 w-3.5" />
                  )}
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <DashboardSearchContext.Provider value={{ searchQuery, setSearchQuery }}>
      <div className="flex min-h-screen bg-zinc-100/70 dark:bg-zinc-950">
        {/* Desktop Collapsible Sidebar */}
        <aside
          className={`sticky top-0 hidden h-screen shrink-0 border-r border-zinc-200 bg-white transition-[width] duration-200 dark:border-zinc-800 dark:bg-zinc-900 lg:block ${
            isCollapsed ? "w-[72px]" : "w-60"
          }`}
        >
          {renderSidebarContent({ compact: isCollapsed, mobile: false })}
        </aside>

        {/* Mobile Drawer Sidebar */}
        {isMobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-zinc-950/50 backdrop-blur-xs"
              onClick={() => setIsMobileOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative z-10 flex h-full w-64 max-w-[82vw] flex-col border-r border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
              {renderSidebarContent({ compact: false, mobile: true })}
            </aside>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Slim Top Bar */}
          <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-zinc-200 bg-white/85 px-4 backdrop-blur-lg dark:border-white/10 dark:bg-zinc-900/80 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setIsMobileOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>

              <Link
                href="/dashboard"
                aria-label="Shrink dashboard home"
                className="shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:focus-visible:outline-teal-400 lg:hidden"
              >
                <BrandLogo compact />
              </Link>

              <nav
                aria-label="Breadcrumb"
                className="hidden min-w-0 items-center gap-1.5 text-sm sm:flex"
              >
                <Link
                  href="/dashboard"
                  className={`truncate font-medium transition ${
                    activeShortCode
                      ? "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                      : "text-zinc-900 dark:text-zinc-100"
                  }`}
                >
                  Links
                </Link>
                {activeShortCode && (
                  <>
                    <ChevronRight className="h-4 w-4 shrink-0 text-zinc-400" />
                    <span className="truncate font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      /{activeShortCode}
                    </span>
                  </>
                )}
              </nav>
            </div>

            <div className="flex flex-1 items-center justify-end gap-2.5 sm:flex-none">
              {isDashboardRoot && (
                <div className="relative w-full max-w-xs sm:w-72 lg:w-80">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search links or URLs…"
                    aria-label="Search links or URLs"
                    className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50/90 py-1.5 pr-14 pl-9 text-xs text-zinc-900 placeholder:text-zinc-400 transition focus:border-emerald-500/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-white/10 dark:bg-zinc-950/80 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                  />
                  {searchQuery ? (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear search"
                      className="absolute inset-y-0 right-0 flex items-center px-2.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <kbd className="pointer-events-none absolute top-1/2 right-2 hidden -translate-y-1/2 items-center rounded border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-zinc-400 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-500 sm:inline-flex">
                      ⌘K
                    </kbd>
                  )}
                </div>
              )}

              <div className="shrink-0 lg:hidden">
                <ThemeToggle />
              </div>
            </div>
          </header>

          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
            {children}
          </main>

          <footer className="border-t border-zinc-200/80 px-4 py-4 dark:border-zinc-800/80 sm:px-6">
            <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400 sm:flex-row">
              <span>Shrink · shrink.praveenyadav.in</span>
              <span className="font-mono text-[11px]">
                Redirects via shrinkapi.praveenyadav.in
              </span>
            </div>
          </footer>
        </div>
      </div>
    </DashboardSearchContext.Provider>
  );
}
