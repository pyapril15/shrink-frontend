import {
  ScrollSection,
  StaggerGrid,
  StaggerGridItem,
} from "@/components/landing/motion-primitives";
import { architecturePillars } from "@/data/static/architecture";

export function WhyWhatHowMetrics() {
  return (
    <section
      aria-labelledby="architecture-pillars-title"
      className="border-t border-slate-200 bg-slate-50 dark:border-white/[0.08] dark:bg-slate-900/40"
    >
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <ScrollSection className="mx-auto max-w-2xl text-center">
          <h2
            id="architecture-pillars-title"
            className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-4xl"
          >
            Why, what, how &amp; who it&apos;s for
          </h2>
          <p className="mt-4 text-lg text-pretty text-slate-600 dark:text-slate-400">
            Transparent engineering decisions behind every redirect and stat.
          </p>
        </ScrollSection>

        <StaggerGrid className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {architecturePillars.map((pillar) => (
            <StaggerGridItem
              key={pillar.key}
              className="rounded-xl border border-slate-200 bg-white p-6 transition hover:-translate-y-0.5 hover:border-slate-300 dark:border-white/[0.08] dark:bg-slate-900 dark:hover:border-white/20"
            >
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                {pillar.eyebrow}
              </p>
              <h3 className="mt-2 text-base font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                {pillar.title}
              </h3>
              <p className="mt-2 text-sm text-pretty text-slate-600 dark:text-slate-400">
                {pillar.description}
              </p>
            </StaggerGridItem>
          ))}
        </StaggerGrid>
      </div>
    </section>
  );
}
