"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { siteConfig } from "@/config/site";

interface SiteHeaderProps {
  isAuthenticated: boolean;
}

const navLinks = siteConfig.navItems;

function ShrinkBrandMark() {
  return <BrandLogo priority />;
}

export function SiteHeader({ isAuthenticated }: SiteHeaderProps) {
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const toggleButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    function handleKeyDown(keyboardEvent: KeyboardEvent) {
      if (keyboardEvent.key === "Escape" && isMobileNavOpen) {
        setIsMobileNavOpen(false);
        toggleButtonRef.current?.focus();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isMobileNavOpen]);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-white/[0.08] dark:bg-slate-950/90">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex shrink-0 items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:focus-visible:outline-teal-400"
          >
            <ShrinkBrandMark />
          </Link>

          <div className="flex flex-1 items-center justify-end md:justify-between">
            <nav aria-label="Global" className="hidden md:block">
              <ul className="flex items-center gap-6 text-sm">
                {navLinks.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      target={link.external ? "_blank" : undefined}
                      rel={link.external ? "noreferrer" : undefined}
                      className="rounded-lg text-slate-600 transition hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:text-slate-400 dark:hover:text-slate-50 dark:focus-visible:outline-teal-400"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="flex items-center gap-3 sm:gap-4">
              <ThemeToggle />

              {isAuthenticated ? (
                <Link
                  href="/dashboard"
                  className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:bg-teal-400 dark:text-slate-950 dark:hover:bg-teal-300 dark:focus-visible:outline-teal-400"
                >
                  Open Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="hidden rounded-lg text-sm font-medium text-slate-700 transition hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:text-slate-300 dark:hover:text-slate-50 dark:focus-visible:outline-teal-400 sm:block"
                  >
                    Sign in
                  </Link>

                  <Link
                    href="/login?mode=signup"
                    className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:bg-teal-400 dark:text-slate-950 dark:hover:bg-teal-300 dark:focus-visible:outline-teal-400"
                  >
                    Get started
                  </Link>
                </>
              )}

              <button
                ref={toggleButtonRef}
                type="button"
                id="nav-toggle"
                aria-expanded={isMobileNavOpen}
                aria-controls="mobile-nav"
                onClick={() => setIsMobileNavOpen((previous) => !previous)}
                className="block rounded-lg border border-slate-200 bg-white p-2 text-slate-700 transition hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:border-white/[0.08] dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50 dark:focus-visible:outline-teal-400 md:hidden"
              >
                <span className="sr-only">Toggle menu</span>
                {isMobileNavOpen ? (
                  <svg
                    aria-hidden="true"
                    xmlns="http://www.w3.org/2000/svg"
                    className="size-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18 18 6M6 6l12 12"
                    />
                  </svg>
                ) : (
                  <svg
                    aria-hidden="true"
                    xmlns="http://www.w3.org/2000/svg"
                    className="size-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      <nav
        id="mobile-nav"
        hidden={!isMobileNavOpen}
        aria-label="Global Mobile"
        className="border-b border-slate-200 bg-white dark:border-white/[0.08] dark:bg-slate-950 md:hidden"
      >
        <ul className="space-y-1 px-4 py-4 text-sm">
          {navLinks.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                target={link.external ? "_blank" : undefined}
                rel={link.external ? "noreferrer" : undefined}
                onClick={() => setIsMobileNavOpen(false)}
                className="block rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-50 dark:focus-visible:outline-teal-400"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="border-t border-slate-200 px-4 py-4 dark:border-white/[0.08] sm:hidden">
          {isAuthenticated ? (
            <Link
              href="/dashboard"
              onClick={() => setIsMobileNavOpen(false)}
              className="block rounded-lg bg-teal-700 px-5 py-2.5 text-center text-sm font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:bg-teal-400 dark:text-slate-950 dark:focus-visible:outline-teal-400"
            >
              Open Dashboard
            </Link>
          ) : (
            <Link
              href="/login"
              onClick={() => setIsMobileNavOpen(false)}
              className="block rounded-lg border border-slate-200 bg-slate-50 px-5 py-2.5 text-center text-sm font-medium text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:border-white/[0.08] dark:bg-slate-900 dark:text-slate-50 dark:focus-visible:outline-teal-400"
            >
              Sign in
            </Link>
          )}
        </div>
      </nav>
    </>
  );
}
