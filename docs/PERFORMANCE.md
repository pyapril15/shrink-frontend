# Core Web Vitals & Performance

Last updated: `2026-12-26`

This document records the performance targets, rendering boundaries, asset discipline, and layout-stability rules for `shrink-frontend` (`https://shrink.praveenyadav.in`).

## Core Web Vitals Targets (75th Percentile)

| Metric | Target | Primary Protections in `shrink-frontend` |
| --- | --- | --- |
| **LCP** (Largest Contentful Paint) | `<= 2.5s` | Server-rendered hero HTML, immediate `opacity: 1` on above-the-fold hero elements, `next/font` swap loading, `priority` limited to the above-the-fold navbar logo |
| **INP** (Interaction to Next Paint) | `<= 200ms` | Minimal `'use client'` islands on `/`, GPU-only Framer Motion (`transform` and `opacity`), no heavy chart/QR/auth bundles on `/` |
| **CLS** (Cumulative Layout Shift) | `<= 0.1` | Explicit image dimensions, reserved space on `LiveApiStatusPill` and `HeroCodeTabs`, fixed-height dashboard & analytics skeletons |

## Server Component & Client Island Boundaries (`/`)

`src/app/page.tsx` is a **Server Component** so primary copy, headings, API reference rows, FAQs, and JSON-LD arrive in the initial HTML without waiting on client-side API pings or hydration spinners.

- **Server Components:** `src/app/page.tsx`, `src/components/landing/JsonLd.tsx`, `src/components/landing/WhyWhatHowMetrics.tsx`, `src/components/brand-logo.tsx`.
- **Isolated `'use client'` Islands:**
  - `src/components/landing/site-header.tsx` (mobile drawer state, Escape handling, theme toggle)
  - `src/components/landing/copy-command-bar.tsx` (clipboard copy + `aria-live="polite"`)
  - `src/components/landing/hero-code-tabs.tsx` (tab state + keyboard navigation + `layoutId` underline)
  - `src/components/landing/live-api-status-pill.tsx` (non-blocking `/livez` latency check on mount)
  - `src/components/landing/motion-primitives.tsx` (`<MotionConfig reducedMotion="user">` + GPU-only choreography)
  - `src/components/theme-toggle.tsx` (dark/light toggle)

### Above-the-Fold Paint Rules

- `HeroItem` and `HeroCodeCardReveal` in `src/components/landing/motion-primitives.tsx` start at `opacity: 1` with subtle GPU-only `transform` motion (`y` / `scale`). Never hide the `<h1>`, hero subtitle, or primary CTAs behind `opacity: 0` or client-only gates.
- Below-the-fold sections (`ScrollSection`, `StaggerList`, `StaggerGrid`) use `whileInView` with `viewport={{ once: true, amount: 0.15 }}` so they never delay LCP and animate only once.

## Fonts, Images & Layout Stability

- **Fonts (`src/app/layout.tsx`):** `Geist` (`--font-geist-sans`) and `JetBrains_Mono` (`--font-jetbrains-mono`) are variable Google fonts loaded via `next/font/google` with `subsets: ["latin"]` and explicit `display: "swap"`.
- **Images (`src/components/brand-logo.tsx`):**
  - Uses `next/image` with explicit `width={28}` and `height={28}`.
  - `priority` defaults to `false` and is passed only on the above-the-fold navbar logo (`SiteHeader`), keeping footer and secondary logos from competing for preload bandwidth.
  - Uses `/favicon/favicon-96x96.png` (`4.8 KB`) for all in-UI marks rather than `/favicon/favicon.svg` (`6.86 MB` embedded base64 PNG). Replacing `favicon.svg` with a true vector SVG remains an optional follow-up polish item.
- **Reserved Space (Zero CLS):**
  - `src/components/landing/live-api-status-pill.tsx` reserves `min-h-[30px] min-w-[268px] max-w-full` so switching from `"All systems operational"` to `"All systems operational · {ms}ms"` after `/livez` resolves does not shift surrounding layout or jitter the dot.
  - `src/components/landing/hero-code-tabs.tsx` reserves `min-h-[376px]` across `Node`, `Python`, and `cURL` panels so switching tabs causes zero vertical shift.
  - `src/components/feedback/Skeletons.tsx` matches dashboard KPI cards (`h-24`), create card (`h-32`), link rows, and analytics chart/referrer cards (`h-80`) while route segments or data load.

## Bundle Hygiene

- The landing route (`/`) imports **zero** `recharts`, `qrcode.react`, or `@supabase/supabase-js` client modules.
- `lucide-react` on `/` is limited to tree-shaken `Sun` and `Moon` inside `src/components/theme-toggle.tsx`; all other icons on `/` are tiny inline SVGs.
- Heavy data-visualization (`recharts`) and QR export (`qrcode.react`) dependencies are scoped strictly to `/dashboard` and `/dashboard/links/[shortCode]`.
- Keep all code changes verified with:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

*(Note: Next.js 16 Turbopack `next build` reports route compilation and rendering mode rather than a legacy `First Load JS` column. Measure real-world LCP/INP/CLS in Chrome DevTools Lighthouse or PageSpeed Insights against `https://shrink.praveenyadav.in` after deployment.)*
