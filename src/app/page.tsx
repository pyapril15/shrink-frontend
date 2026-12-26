import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { CopyCommandBar } from "@/components/landing/copy-command-bar";
import { HeroCodeTabs } from "@/components/landing/hero-code-tabs";
import { JsonLd } from "@/components/landing/JsonLd";
import { LiveApiStatusPill } from "@/components/landing/live-api-status-pill";
import {
  HeroCodeCardReveal,
  HeroItem,
  HeroStagger,
  LandingMotionConfig,
  ScrollSection,
  StaggerGrid,
  StaggerGridItem,
  StaggerList,
  StaggerListItem,
} from "@/components/landing/motion-primitives";
import { SiteHeader } from "@/components/landing/site-header";
import { WhyWhatHowMetrics } from "@/components/landing/WhyWhatHowMetrics";
import { siteConfig } from "@/config/site";
import {
  apiReferenceRows,
} from "@/data/static/architecture";
import {
  faqItems,
  featureCards,
  heroContent,
  howItWorksSteps,
  stackItems,
} from "@/data/static/landing";
import { factualMetrics } from "@/data/static/metrics";
import { getSupabaseEnv } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: {
    absolute: "Shrink — Developer URL Shortener & Privacy-First Analytics",
  },
  description: siteConfig.description,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: "Shrink — Developer URL Shortener & Privacy-First Analytics",
    description: siteConfig.description,
    images: [
      {
        url: siteConfig.assets.ogImage,
        width: 1570,
        height: 557,
        alt: "Shrink — URL shortener and privacy-first analytics API",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shrink — Developer URL Shortener & Privacy-First Analytics",
    description: siteConfig.description,
    creator: siteConfig.author.handle,
    images: [siteConfig.assets.ogImage],
  },
};

const heroCurlCommand = heroContent.quickCommand;

export default async function LandingPage() {
  const { isConfigured } = getSupabaseEnv();
  let isAuthenticated = false;

  if (isConfigured) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      isAuthenticated = Boolean(user);
    }
  }

  const primaryCtaHref = isAuthenticated ? "/dashboard" : "/login?mode=signup";
  const primaryCtaLabel = isAuthenticated ? "Open Dashboard" : "Get started";

  return (
    <LandingMotionConfig>
      <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-50">
        <JsonLd />

        <a
          href="#main"
          className="sr-only rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 dark:bg-teal-400 dark:text-slate-950"
        >
          Skip to content
        </a>

        <SiteHeader isAuthenticated={isAuthenticated} />

        <main id="main">
          {/* 1. Split Hero */}
          <section className="border-b border-slate-200 bg-slate-50 dark:border-white/[0.08] dark:bg-slate-950">
            <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-24">
              <HeroStagger className="min-w-0">
                <HeroItem>
                  <p className="text-sm font-semibold text-teal-700 dark:text-teal-400">
                    {heroContent.eyebrow}
                  </p>
                </HeroItem>

                <HeroItem>
                  <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-5xl">
                    {heroContent.headline}
                  </h1>
                </HeroItem>

                <HeroItem>
                  <p className="mt-4 text-lg text-pretty text-slate-600 dark:text-slate-400">
                    {heroContent.subtitle}
                  </p>
                </HeroItem>

                <HeroItem>
                  <div className="mt-8 flex flex-wrap gap-4">
                    <Link
                      href={primaryCtaHref}
                      className="rounded-lg bg-teal-700 px-6 py-3 text-sm font-medium text-white transition hover:bg-teal-800 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:bg-teal-400 dark:text-slate-950 dark:hover:bg-teal-300 dark:focus-visible:outline-teal-400"
                    >
                      {primaryCtaLabel}
                    </Link>

                    <a
                      href="#api"
                      className="rounded-lg border border-slate-200 bg-white px-6 py-3 text-sm font-medium text-slate-900 transition hover:bg-slate-50 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:border-white/[0.08] dark:bg-slate-900 dark:text-slate-50 dark:hover:bg-slate-800 dark:focus-visible:outline-teal-400"
                    >
                      Read the docs
                    </a>
                  </div>
                </HeroItem>

                <HeroItem>
                  <div className="mt-8 max-w-xl">
                    <h2 className="sr-only">Quick API request</h2>
                    <CopyCommandBar
                      id="InstallCommandHero"
                      command={heroCurlCommand}
                    />
                  </div>
                </HeroItem>
              </HeroStagger>

              <HeroCodeCardReveal>
                <HeroCodeTabs />
              </HeroCodeCardReveal>
            </div>
          </section>

          {/* 2. Stack Strip */}
          <section
            aria-labelledby="stack-strip-title"
            className="border-b border-slate-200 bg-white dark:border-white/[0.08] dark:bg-slate-950"
          >
            <ScrollSection className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
              <h2
                id="stack-strip-title"
                className="text-center text-sm font-medium tracking-tight text-slate-600 dark:text-slate-400"
              >
                Built on reliable open infrastructure
              </h2>

              <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
                {stackItems.map((item) => (
                  <li
                    key={item}
                    className="text-base font-semibold tracking-tight text-slate-500 dark:text-slate-400"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </ScrollSection>
          </section>

          {/* 3. How It Works */}
          <section
            id="how-it-works"
            aria-labelledby="how-title"
            className="scroll-mt-16 bg-white dark:bg-slate-950"
          >
            <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
              <ScrollSection className="mx-auto max-w-2xl text-center">
                <h2
                  id="how-title"
                  className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-4xl"
                >
                  How it works
                </h2>

                <p className="mt-4 text-lg text-pretty text-slate-600 dark:text-slate-400">
                  Three steps from long URL to live analytics.
                </p>
              </ScrollSection>

              <StaggerList className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
                {howItWorksSteps.map((step) => (
                  <StaggerListItem
                    key={step.number}
                    className="relative rounded-xl border border-slate-200 bg-white p-6 transition hover:-translate-y-0.5 hover:border-slate-300 dark:border-white/[0.08] dark:bg-slate-900 dark:hover:border-white/20"
                  >
                    <span
                      className="inline-flex size-8 items-center justify-center rounded-full bg-teal-700 font-mono text-sm font-semibold tabular-nums text-white dark:bg-teal-400 dark:text-slate-950"
                      aria-hidden="true"
                    >
                      {step.number}
                    </span>

                    <h3 className="mt-4 text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                      {step.title}
                    </h3>

                    <p className="mt-2 text-pretty text-slate-600 dark:text-slate-400">
                      {step.description}
                    </p>
                  </StaggerListItem>
                ))}
              </StaggerList>
            </div>
          </section>

          {/* 4. Features Grid (6 cards) */}
          <section
            id="features"
            aria-labelledby="features-title"
            className="scroll-mt-16 border-y border-slate-200 bg-slate-50 dark:border-white/[0.08] dark:bg-slate-900/40"
          >
            <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
              <ScrollSection className="mx-auto max-w-2xl text-center">
                <h2
                  id="features-title"
                  className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-4xl"
                >
                  Everything between link creation and click insights
                </h2>

                <p className="mt-4 text-lg text-pretty text-slate-600 dark:text-slate-400">
                  Clean primitives for custom aliases, expiration controls, and
                  privacy-preserving metrics.
                </p>
              </ScrollSection>

              <StaggerGrid className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {featureCards.map((feature) => (
                  <StaggerGridItem
                    key={feature.title}
                    className="rounded-xl border border-slate-200 bg-white p-6 transition hover:-translate-y-0.5 hover:border-slate-300 dark:border-white/[0.08] dark:bg-slate-900 dark:hover:border-white/20"
                  >
                    <div className="inline-flex rounded-lg border border-teal-100 bg-teal-50 p-3 text-teal-700 dark:border-teal-400/20 dark:bg-teal-400/10 dark:text-teal-400">
                      <svg
                        aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="1.5"
                        stroke="currentColor"
                        className="size-6"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d={feature.iconPath}
                        />
                      </svg>
                    </div>

                    <h3 className="mt-4 text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                      {feature.title}
                    </h3>

                    <p className="mt-2 text-pretty text-slate-600 dark:text-slate-400">
                      {feature.description}
                    </p>
                  </StaggerGridItem>
                ))}
              </StaggerGrid>
            </div>
          </section>

          {/* 5. Highlighted Code Showcase */}
          <section
            aria-labelledby="analytics-showcase-title"
            className="bg-white dark:bg-slate-950"
          >
            <ScrollSection className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-5 lg:items-center lg:px-8">
              <div className="lg:col-span-2">
                <h2
                  id="analytics-showcase-title"
                  className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-4xl"
                >
                  Fetch click analytics in 5 lines
                </h2>

                <p className="mt-4 text-lg text-pretty text-slate-600 dark:text-slate-400">
                  Query total clicks, salted-hash unique visitors, daily time
                  series, and top referrers with your Supabase Bearer token.
                </p>

                <Link
                  href={isAuthenticated ? "/dashboard" : "/login"}
                  className="mt-6 inline-block rounded-lg font-medium text-teal-700 transition hover:text-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:text-teal-400 dark:hover:text-teal-300 dark:focus-visible:outline-teal-400"
                >
                  {isAuthenticated
                    ? "Open analytics dashboard"
                    : "Explore the API reference"}
                </Link>
              </div>

              <figure
                dir="ltr"
                className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950 shadow-lg shadow-slate-950/10 lg:col-span-3"
              >
                <figcaption className="flex items-center justify-between gap-4 border-b border-slate-800 px-4 py-2.5 text-sm">
                  <span className="font-mono text-slate-100">analytics.js</span>
                  <span className="text-slate-400">
                    Lines 3&ndash;7 fetch link stats
                  </span>
                </figcaption>

                <pre
                  tabIndex={0}
                  className="overflow-x-auto py-4 text-start font-mono text-[13px]/6 tabular-nums text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-inset"
                >
                  <code className="block w-max min-w-full">
                    <span className="block px-4">
                      <span
                        className="inline-block w-8 text-slate-500 select-none"
                        aria-hidden="true"
                      >
                        1
                      </span>
                      <span className="text-pink-300">const</span> base ={" "}
                      <span className="text-emerald-300">
                        &apos;https://s.praveenyadav.in&apos;
                      </span>
                    </span>
                    <span className="block px-4">
                      <span
                        className="inline-block w-8 text-slate-500 select-none"
                        aria-hidden="true"
                      >
                        2
                      </span>
                    </span>
                    <mark className="block border-s-2 border-teal-400 bg-teal-400/10 ps-3.5 pe-4 text-slate-100">
                      <span
                        className="inline-block w-8 text-slate-400 select-none"
                        aria-hidden="true"
                      >
                        3
                      </span>
                      <span className="text-pink-300">const</span> res ={" "}
                      <span className="text-pink-300">await</span>{" "}
                      <span className="text-sky-300">fetch</span>(
                      <span className="text-emerald-300">
                        {"`${base}/api/v1/urls/portfolio/stats`"}
                      </span>
                      , {"{"}
                    </mark>
                    <mark className="block border-s-2 border-teal-400 bg-teal-400/10 ps-3.5 pe-4 text-slate-100">
                      <span
                        className="inline-block w-8 text-slate-400 select-none"
                        aria-hidden="true"
                      >
                        4
                      </span>
                      {"  "}headers: {"{"}
                    </mark>
                    <mark className="block border-s-2 border-teal-400 bg-teal-400/10 ps-3.5 pe-4 text-slate-100">
                      <span
                        className="inline-block w-8 text-slate-400 select-none"
                        aria-hidden="true"
                      >
                        5
                      </span>
                      {"    "}Authorization:{" "}
                      <span className="text-emerald-300">
                        {"`Bearer ${process.env."}
                      </span>
                      <span className="text-amber-200">SUPABASE_TOKEN</span>
                      <span className="text-emerald-300">{"}`"}</span>,
                    </mark>
                    <mark className="block border-s-2 border-teal-400 bg-teal-400/10 ps-3.5 pe-4 text-slate-100">
                      <span
                        className="inline-block w-8 text-slate-400 select-none"
                        aria-hidden="true"
                      >
                        6
                      </span>
                      {"  "}
                      {"},"}
                    </mark>
                    <mark className="block border-s-2 border-teal-400 bg-teal-400/10 ps-3.5 pe-4 text-slate-100">
                      <span
                        className="inline-block w-8 text-slate-400 select-none"
                        aria-hidden="true"
                      >
                        7
                      </span>
                      {"})"}
                    </mark>
                    <span className="block px-4">
                      <span
                        className="inline-block w-8 text-slate-500 select-none"
                        aria-hidden="true"
                      >
                        8
                      </span>
                    </span>
                    <span className="block px-4">
                      <span
                        className="inline-block w-8 text-slate-500 select-none"
                        aria-hidden="true"
                      >
                        9
                      </span>
                      <span className="text-pink-300">const</span> {"{"}{" "}
                      total_clicks, unique_visitors, top_referrers {"}"} ={" "}
                      <span className="text-pink-300">await</span> res.
                      <span className="text-sky-300">json</span>()
                    </span>
                    <span className="block px-4">
                      <span
                        className="inline-block w-8 text-slate-500 select-none"
                        aria-hidden="true"
                      >
                        10
                      </span>
                      console.<span className="text-sky-300">log</span>({"{"}{" "}
                      total_clicks, unique_visitors, top_referrers {"}"})
                    </span>
                  </code>
                </pre>
              </figure>
            </ScrollSection>
          </section>

          {/* 6. Stats Band */}
          <section
            aria-labelledby="stats-title"
            className="border-y border-slate-200 bg-slate-50 dark:border-white/[0.08] dark:bg-slate-900/40"
          >
            <ScrollSection className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
              <h2
                id="stats-title"
                className="text-center text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-4xl"
              >
                Built to be fast &amp; clean
              </h2>

              <dl className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
                {factualMetrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 text-center transition hover:-translate-y-0.5 hover:border-slate-300 dark:border-white/[0.08] dark:bg-slate-900 dark:hover:border-white/20"
                  >
                    <dt className="order-last mt-2 text-slate-600 dark:text-slate-400">
                      {metric.label}
                    </dt>
                    <dd className="font-mono text-4xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
                      {metric.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </ScrollSection>
          </section>

          {/* 6b. Why / What / How / Use Architectural Pillars */}
          <WhyWhatHowMetrics />

          {/* 7. REST API Reference Table */}
          <section
            id="api"
            aria-labelledby="api-title"
            className="scroll-mt-16 bg-white dark:bg-slate-950"
          >
            <ScrollSection className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
              <div className="mx-auto max-w-2xl text-center">
                <h2
                  id="api-title"
                  className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-4xl"
                >
                  REST API Reference
                </h2>

                <p className="mt-4 text-lg text-pretty text-slate-600 dark:text-slate-400">
                  Base URL:{" "}
                  <code
                    dir="ltr"
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-sm tabular-nums text-slate-900 dark:border-white/[0.08] dark:bg-slate-900 dark:text-teal-400"
                  >
                    {siteConfig.apiBaseUrl}
                  </code>
                </p>
              </div>

              <div className="mt-10 overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-slate-900">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-start text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:border-white/[0.08] dark:bg-slate-950/60 dark:text-slate-400">
                      <tr>
                        <th scope="col" className="py-3 ps-4 pe-3 text-start">
                          Method
                        </th>
                        <th scope="col" className="px-3 py-3 text-start">
                          Endpoint
                        </th>
                        <th scope="col" className="px-3 py-3 text-start">
                          Auth
                        </th>
                        <th scope="col" className="py-3 ps-3 pe-4 text-start">
                          Description
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-white/[0.08]">
                      {apiReferenceRows.map((row) => {
                        const methodClass =
                          row.method === "POST"
                            ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-300"
                            : row.method === "DELETE"
                              ? "bg-red-50 text-red-800 dark:bg-red-400/10 dark:text-red-300"
                              : row.method === "PATCH"
                                ? "bg-amber-50 text-amber-800 dark:bg-amber-400/10 dark:text-amber-300"
                                : "bg-teal-50 text-teal-800 dark:bg-teal-400/10 dark:text-teal-300";

                        return (
                          <tr
                            key={`${row.method}-${row.path}`}
                            className="transition hover:bg-slate-50 dark:hover:bg-slate-800/50"
                          >
                            <td className="py-3.5 ps-4 pe-3 whitespace-nowrap">
                              <span
                                className={`inline-flex w-16 justify-center rounded-lg px-2 py-0.5 font-mono text-xs font-semibold ${methodClass}`}
                              >
                                {row.method}
                              </span>
                            </td>
                            <td className="px-3 py-3.5 whitespace-nowrap">
                              <code
                                dir="ltr"
                                className="font-mono text-xs font-medium tabular-nums text-slate-900 dark:text-slate-100"
                              >
                                {row.path}
                              </code>
                            </td>
                            <td className="px-3 py-3.5 whitespace-nowrap text-xs text-slate-600 dark:text-slate-400">
                              {row.auth}
                            </td>
                            <td className="py-3.5 ps-3 pe-4 text-slate-600 dark:text-slate-300">
                              {row.description}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 dark:border-white/[0.08] dark:bg-slate-950/60 dark:text-slate-400">
                  Error envelope:{" "}
                  <code
                    dir="ltr"
                    className="font-mono text-slate-800 dark:text-slate-200"
                  >
                    {`{ "error": { "code": string, "message": string, "request_id": string } }`}
                  </code>
                </div>
              </div>
            </ScrollSection>
          </section>

          {/* 8. FAQs */}
          <section
            aria-labelledby="faqs-title"
            className="border-t border-slate-200 bg-slate-50 dark:border-white/[0.08] dark:bg-slate-900/40"
          >
            <ScrollSection className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
              <h2
                id="faqs-title"
                className="text-center text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-4xl"
              >
                Questions
              </h2>

              <div className="mt-10 space-y-4">
                {faqItems.map((faq) => (
                  <details
                    key={faq.question}
                    className="group rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 dark:border-white/[0.08] dark:bg-slate-900 dark:hover:border-white/20 [&_summary::-webkit-details-marker]:hidden"
                    open={faq.open}
                  >
                    <summary className="flex cursor-pointer items-center justify-between gap-4 font-medium text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 dark:text-slate-50 dark:focus-visible:ring-teal-400 dark:focus-visible:ring-offset-slate-900">
                      {faq.question}

                      <svg
                        aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="1.5"
                        stroke="currentColor"
                        className="size-5 shrink-0 transition-transform duration-200 ease-out group-open:-rotate-180"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="m19.5 8.25-7.5 7.5-7.5-7.5"
                        />
                      </svg>
                    </summary>

                    <p className="faq-answer mt-4 text-slate-600 dark:text-slate-400">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </ScrollSection>
          </section>

          {/* 9. Bottom Dark CTA */}
          <section
            aria-labelledby="cta-title"
            className="border-t border-slate-800 bg-slate-950"
          >
            <ScrollSection className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
              <h2
                id="cta-title"
                className="text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl"
              >
                {heroContent.ctaHeadline}
              </h2>

              <p className="mt-4 text-lg text-pretty text-slate-400">
                {heroContent.ctaSubtitle}
              </p>

              <div className="mx-auto mt-8 max-w-xl">
                <CopyCommandBar
                  id="InstallCommandCta"
                  command={heroCurlCommand}
                />
              </div>

              <Link
                href={primaryCtaHref}
                className="mt-8 inline-block rounded-lg bg-teal-400 px-6 py-3 text-sm font-medium text-slate-950 transition hover:bg-teal-300 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400"
              >
                {primaryCtaLabel}
              </Link>
            </ScrollSection>
          </section>
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-200 bg-white dark:border-white/[0.08] dark:bg-slate-950">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 gap-8 lg:grid-cols-6">
              <div className="col-span-2">
                <Link
                  href="/"
                  className="inline-flex items-center rounded-lg text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:text-teal-400 dark:focus-visible:outline-teal-400"
                >
                  <BrandLogo />
                </Link>

                <p className="mt-4 max-w-xs text-sm text-slate-600 dark:text-slate-400">
                  Fast URL shortening, custom aliases, expiration controls, and
                  salted-hash privacy analytics.
                </p>

                <div className="mt-6">
                  <LiveApiStatusPill />
                </div>
              </div>

              <nav aria-labelledby="footer-product">
                <h2
                  id="footer-product"
                  className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-50"
                >
                  Product
                </h2>

                <ul className="mt-4 space-y-3 text-sm">
                  <li>
                    <a
                      href="#features"
                      className="rounded-lg text-slate-600 transition hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:text-slate-400 dark:hover:text-slate-50 dark:focus-visible:outline-teal-400"
                    >
                      Features
                    </a>
                  </li>
                  <li>
                    <a
                      href="#how-it-works"
                      className="rounded-lg text-slate-600 transition hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:text-slate-400 dark:hover:text-slate-50 dark:focus-visible:outline-teal-400"
                    >
                      How it works
                    </a>
                  </li>
                  <li>
                    <Link
                      href="/dashboard"
                      className="rounded-lg text-slate-600 transition hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:text-slate-400 dark:hover:text-slate-50 dark:focus-visible:outline-teal-400"
                    >
                      Dashboard
                    </Link>
                  </li>
                </ul>
              </nav>

              <nav aria-labelledby="footer-developers">
                <h2
                  id="footer-developers"
                  className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-50"
                >
                  Developers
                </h2>

                <ul className="mt-4 space-y-3 text-sm">
                  <li>
                    <a
                      href="#api"
                      className="rounded-lg text-slate-600 transition hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:text-slate-400 dark:hover:text-slate-50 dark:focus-visible:outline-teal-400"
                    >
                      API reference
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://s.praveenyadav.in/readyz"
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg text-slate-600 transition hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:text-slate-400 dark:hover:text-slate-50 dark:focus-visible:outline-teal-400"
                    >
                      Readiness probe
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://github.com/pyapril15/shrink-api"
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg text-slate-600 transition hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:text-slate-400 dark:hover:text-slate-50 dark:focus-visible:outline-teal-400"
                    >
                      GitHub
                    </a>
                  </li>
                </ul>
              </nav>

              <nav aria-labelledby="footer-endpoints">
                <h2
                  id="footer-endpoints"
                  className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-50"
                >
                  Domains
                </h2>

                <ul className="mt-4 space-y-3 text-sm">
                  <li>
                    <a
                      href="https://shrink.praveenyadav.in"
                      className="rounded-lg font-mono text-xs tabular-nums text-slate-600 transition hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:text-slate-400 dark:hover:text-slate-50 dark:focus-visible:outline-teal-400"
                    >
                      shrink.praveenyadav.in
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://s.praveenyadav.in/livez"
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg font-mono text-xs tabular-nums text-slate-600 transition hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:text-slate-400 dark:hover:text-slate-50 dark:focus-visible:outline-teal-400"
                    >
                      s.praveenyadav.in
                    </a>
                  </li>
                </ul>
              </nav>

              <nav aria-labelledby="footer-author">
                <h2
                  id="footer-author"
                  className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-50"
                >
                  Author
                </h2>

                <ul className="mt-4 space-y-3 text-sm">
                  <li>
                    <a
                      href="https://github.com/pyapril15"
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg text-slate-600 transition hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:text-slate-400 dark:hover:text-slate-50 dark:focus-visible:outline-teal-400"
                    >
                      Praveen Yadav
                    </a>
                  </li>
                  <li>
                    <a
                      href={siteConfig.portfolioUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg text-slate-600 transition hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:text-slate-400 dark:hover:text-slate-50 dark:focus-visible:outline-teal-400"
                    >
                      Portfolio
                    </a>
                  </li>
                  <li>
                    <a
                      href={`mailto:${siteConfig.author.email}`}
                      className="rounded-lg text-slate-600 transition hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:text-slate-400 dark:hover:text-slate-50 dark:focus-visible:outline-teal-400"
                    >
                      Contact
                    </a>
                  </li>
                </ul>
              </nav>
            </div>

            <div className="mt-12 border-t border-slate-200 pt-8 dark:border-white/[0.08]">
              <p className="text-center text-sm text-slate-600 dark:text-slate-400">
                &copy; {new Date().getFullYear()} Shrink &middot; Praveen Yadav
                (@pyapril15). All rights reserved.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </LandingMotionConfig>
  );
}
