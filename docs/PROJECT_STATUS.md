# Shrink Frontend — Project Status (v1.0.0)

Last updated: `2026-12-26`
Release state: **Pre-launch verified (`shrink-frontend` v1.0.0 + `shrink-api` v1.0.0)**

## Environments & Links

- **Frontend:** `https://shrink.praveenyadav.in` (Vercel, Next.js 16.5.3 App Router, `v1.0.0`)
- **API & Short Redirects:** `https://s.praveenyadav.in` (`shrink-api` `v1.0.0`)
- **Backend Repo:** `https://github.com/pyapril15/shrink-api`
- **Portfolio:** `https://portfolio.praveenyadav.in`

## Completed Features

- **Architecture & Validation:** Modular `src/schemas/` (Zod), `src/config/site.ts`, `src/data/static/`, `src/data/dynamic/`, `src/hooks/`, `src/lib/api.ts` (Bearer JWT, `Retry-After` handling for `429`, `413`, `409`), and 4-state `AsyncState<T>` (`docs/ARCHITECTURE.md`).
- **Landing & Design System:** HyperUI Tidehook layout with RTL-safe logical Tailwind utilities (`ps-`, `pe-`, `start-`, `end-`, `border-s-2`), strict light/dark contrast tokens, `Geist` + `JetBrains Mono`, thin custom scrollbars, Framer Motion (`reducedMotion="user"`), live `/livez` latency status pill, interactive `Node` / `Python` / `cURL` code tabs, and FAQ accordions.
- **Auth & Dashboard:** Supabase Auth (`/login`, `/auth/callback` with `X-Robots-Tag: noindex, nofollow`), Next.js 16 `src/proxy.ts` route protection, collapsible sidebar + mobile drawer, unified `⌘K` / `Ctrl+K` search, domain favicons, QR code modal (`PNG` + `SVG`), CRUD link management, and Recharts `Area` / `Bar` analytics.
- **Error & Fallback Handling:** Branded global `ProgressLoader`, route skeletons, `not-found.tsx`, `error.tsx`, and `/not-found` handler for `shrink-api` `404` / `410 expired` content-negotiated redirects.
- **Security & Resilience:** Global HTTP security headers + dev/prod-safe CSP in `next.config.ts`, `401` redirect to `/login`, `409`/`413`/`429` (`Retry-After`) handling, zero console secret leaks, `\u003c`-escaped JSON-LD, plain-text query param rendering, and open-redirect guards (`docs/SECURITY.md`).
- **Core Web Vitals & Performance:** Server-first `/` with isolated `'use client'` islands, `opacity: 1` initial paint for above-the-fold hero elements, explicit `display: "swap"` on `Geist` + `JetBrains_Mono`, `priority` restricted to the navbar `BrandLogo`, reserved layout dimensions on `LiveApiStatusPill` (`min-w-[268px]`) and `HeroCodeTabs` (`min-h-[376px]`), and zero `recharts`/`qrcode.react`/`@supabase` client imports on `/` (`docs/PERFORMANCE.md`).
- **SEO, Social Previews & Structured Data:**
  - Technical SEO: `robots.ts` (no `Disallow` blocking `noindex`), `sitemap.ts` (canonical `/` with stable `lastModified`), root `metadataBase`, per-route canonicals and `noindex, nofollow` directives (`docs/SEO.md`).
  - Metadata & Semantics: `title.template: "%s | Shrink"`, unique per-route descriptions, Open Graph / Twitter cards, single `<h1>` per page, semantic landmarks, and accessible `alt` / `aria-*` labels.
  - Structured Data & AI Hygiene: Factual `@graph` JSON-LD (`Person`, `WebSite`, `SoftwareApplication`) with safe `\u003c` escaping, zero fabricated `offers`/`ratings`, plain-language first-use definitions, and concise `public/llms.txt` (non-ranking convenience file).
- **Pre-Launch Audit:** Zero stale references to `shrink-edge-api` or `shrinkapi.praveenyadav.in`, clean production build, and live local `next start` verification of `/`, `/login`, `/robots.txt`, `/sitemap.xml`, `/not-found?code=test`, `/not-found?reason=expired&code=test`, and `/auth/callback` headers.

## Optional Follow-Up Asset Polish

- `public/favicon/favicon.svg` is `6.86 MB` (base64 PNG wrapped in SVG); in-UI brand marks use `/favicon/favicon-96x96.png` (`4.8 KB`). Replacing `favicon.svg` with a lightweight vector SVG is recommended when convenient.
- `public/og-image.png` is `1570×557` (2.82:1); metadata matches those exact dimensions. Exporting a `1200×630` (1.91:1) version is recommended later for optimal framing across social platforms.
