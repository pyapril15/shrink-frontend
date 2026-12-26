# Shrink Frontend

![Shrink — URL Shortener & Analytics](public/og-image.png)

I built **Shrink** as a fast, privacy-first URL shortener and click analytics dashboard for developers who want clean short links without cookie banners, raw IP storage, or bloated marketing tools. This repository is the Next.js frontend deployed on Vercel, connected to my FastAPI + Supabase backend.

- **Live Frontend:** [https://shrink.praveenyadav.in](https://shrink.praveenyadav.in)
- **Live API:** [https://s.praveenyadav.in](https://s.praveenyadav.in) ([`/livez`](https://s.praveenyadav.in/livez) · [`/readyz`](https://s.praveenyadav.in/readyz))
- **Backend Repo:** [github.com/pyapril15/shrink-api](https://github.com/pyapril15/shrink-api)
- **Portfolio:** [https://portfolio.praveenyadav.in](https://portfolio.praveenyadav.in)
- **Author:** Praveen Yadav ([@pyapril15](https://github.com/pyapril15)) · praveen885127@gmail.com

## Features

- **Developer-focused landing page (`/`)**: Adapted from the HyperUI Tidehook layout using RTL-safe logical Tailwind utilities (`ps-`, `pe-`, `start-`, `end-`, `border-s-2`), full keyboard-accessible `Node` / `Python` / `cURL` code tabs, copyable terminal bars with `aria-live="polite"` feedback, a live `/livez` API latency status pill, a **Why / What / How / Use** architectural breakdown, REST API reference table, and native FAQ accordions. Authenticated visitors see **Open Dashboard** instead of being auto-redirected.
- **Refined light & dark themes**: Strict contrast tokens (`slate-50`/`white`/`teal-700` light, `slate-950`/`slate-900`/`teal-400` dark), `Geist` + `JetBrains Mono` (`tabular-nums`), and subtle custom thin scrollbars with zero flash on initial load.
- **Motion & accessibility**: GPU-only Framer Motion choreography (`transform` and `opacity`) wrapped in `<MotionConfig reducedMotion="user">`, shared-element `layoutId` tab underlines, `AnimatePresence` copy feedback, skip link, strict heading hierarchy, and Escape-key mobile drawer dismissal.
- **Zod-validated architecture**: Public env vars (`src/schemas/env.ts`), site config (`src/config/site.ts`), static landing/architecture/metrics content (`src/data/static/`), and API responses (`src/lib/api.ts`, `src/data/dynamic/`) are validated with Zod, paired with a shared 4-state `AsyncState<T>` discriminated union (`loading | empty | error | success`).
- **Branded loading & error states**: Global circular SVG `ProgressLoader` around the Shrink icon with percentage readout, route-level skeletons (`dashboard/loading.tsx`, `dashboard/links/[shortCode]/loading.tsx`), custom `not-found.tsx`, and client `error.tsx` boundary.
- **Protected Dashboard (`/dashboard`)**: TailAdmin-style collapsible sidebar + mobile drawer, unified `Ctrl+K` / `⌘K` search bar, KPI summary cards, instant link creation with optional custom alias and expiry, domain favicons with letter-avatar fallback, QR code modal (`PNG` + `SVG` download), status filters (`All`, `Active`, `Paused`, `Expired`), pause/resume toggles, edit modal, and delete confirmation.
- **Link Analytics (`/dashboard/links/[shortCode]`)**: Summary KPI cards (`Total clicks`, `Unique visitors`, `Last clicked`), interactive Recharts `Area` / `Bar` daily clicks chart with frosted dark/light tooltips, top referrers breakdown with percentage fill bars, and inline link controls.
- **SEO & discoverability**: Next.js `metadata` (`metadataBase`, canonical URL, Open Graph `/og-image.png`, Twitter card, web manifest, icons), `robots.ts`, `sitemap.ts`, and `SoftwareApplication` JSON-LD structured data.

## Tech Stack

- **Framework:** Next.js 16.5.3 (App Router, Turbopack) + React + TypeScript
- **Styling & Motion:** Tailwind CSS v4 + Framer Motion
- **Validation & Data:** Zod + typed fetch client (`src/lib/api.ts`)
- **Auth:** Supabase Auth (`@supabase/supabase-js`, `@supabase/ssr`) with Next.js 16 `src/proxy.ts`
- **Icons, Charts & QR:** `lucide-react`, `recharts`, `qrcode.react`

## Project Structure

```text
src/
├── proxy.ts                               # Next.js 16 session refresh & /dashboard guard
├── app/
│   ├── layout.tsx                         # Geist + JetBrains Mono, metadata, ThemeProvider
│   ├── globals.css                        # Tailwind v4 tokens, thin scrollbars, keyframes
│   ├── loading.tsx                        # Branded global ProgressLoader
│   ├── not-found.tsx                      # Branded 404 fallback page
│   ├── not-found/page.tsx                 # Content-negotiated /not-found?code=&reason=expired handler
│   ├── error.tsx                          # Client error boundary with retry + digest
│   ├── page.tsx                           # Server Component landing page
│   ├── robots.ts                          # Crawling rules pointing to sitemap.xml
│   ├── sitemap.ts                         # Canonical indexable routes only (/) with stable lastModified
│   ├── login/page.tsx                     # Email/password + Google OAuth sign-in/sign-up
│   ├── auth/callback/route.ts             # Supabase Auth code exchange
│   └── dashboard/
│       ├── layout.tsx                     # Protected layout & DashboardShell
│       ├── loading.tsx                    # Dashboard skeleton
│       ├── page.tsx                       # Links overview page
│       └── links/[shortCode]/
│           ├── loading.tsx                # Analytics skeleton
│           └── page.tsx                   # Per-link analytics page
├── config/
│   └── site.ts                            # Zod-validated URLs, author, assets, nav items
├── data/
│   ├── static/                            # Build-time Zod-validated copy & definitions
│   │   ├── landing.ts
│   │   ├── architecture.ts
│   │   └── metrics.ts
│   └── dynamic/                           # Runtime data adapters
│       ├── health.ts
│       ├── urls.ts
│       └── analytics.ts
├── schemas/
│   ├── env.ts
│   ├── site.ts
│   ├── url.ts
│   ├── analytics.ts
│   └── state.ts
├── hooks/
│   ├── useApiHealth.ts
│   ├── useCopyToClipboard.ts
│   ├── useThemeToggle.ts
│   ├── useUrls.ts
│   └── useUrlStats.ts
├── lib/
│   ├── api.ts                             # Shared fetch client (Bearer JWT + error envelope)
│   ├── env.ts                             # Delegates to schemas/env.ts
│   ├── format.ts                          # URL & date formatting helpers
│   ├── types.ts                           # Re-exports Zod-inferred types
│   ├── utils.ts                           # cn() + URL/date utilities
│   └── supabase/
│       ├── client.ts
│       ├── server.ts
│       └── proxy.ts
└── components/
    ├── feedback/                          # ProgressLoader, Skeletons, StateView
    ├── landing/                           # Modular landing sections & motion primitives
    ├── dashboard/index.ts                 # Barrel exports for dashboard modules
    ├── ui/BrandLogo.tsx                   # Barrel exports for core UI primitives
    └── *.tsx                              # Shared auth, dashboard, modal & chart components
```

## Local Setup

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Configure environment variables:**

   Copy `.env.example` to `.env.local` and fill in your public Supabase keys (never commit service role keys):

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
   NEXT_PUBLIC_API_BASE_URL=https://s.praveenyadav.in
   ```

   In your Supabase project, add `http://localhost:3000/auth/callback` and `https://shrink.praveenyadav.in/auth/callback` under **Authentication → URL Configuration → Redirect URLs**.

3. **Start the dev server:**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Quality Checks & Build

```bash
npm run lint
npx tsc --noEmit
npm run build
npm run start
```

*(On Windows PowerShell where script execution is restricted, use `npm.cmd` and `npx.cmd`.)*

## API Contract

All `/api/v1/*` requests run through `src/lib/api.ts`, attach `Authorization: Bearer <supabase_access_token>`, and parse structured errors (`{ "error": { "code", "message", "request_id" } }`):

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/livez` | Public | Liveness probe used by the live latency status pill |
| `GET` | `/readyz` | Public | Readiness probe verifying database connectivity |
| `POST` | `/api/v1/urls` | Bearer JWT | Create a short link (`original_url`, optional `custom_alias`, `expires_at`) |
| `GET` | `/api/v1/urls` | Bearer JWT | List caller URLs (paginated) |
| `PATCH` | `/api/v1/urls/{short_code}` | Bearer JWT | Update `original_url`, `is_active`, or `expires_at` (`null` clears expiry) |
| `DELETE` | `/api/v1/urls/{short_code}` | Bearer JWT | Delete a short link |
| `GET` | `/api/v1/urls/{short_code}/stats` | Bearer JWT | Fetch total clicks, unique visitors, daily clicks, and top referrers |

Short redirects resolve directly at `https://s.praveenyadav.in/{short_code}`.

## Documentation

- [System Architecture (v1.0.0)](docs/ARCHITECTURE.md) — Split-domain Pattern A setup, `src/proxy.ts` routing/auth flow, and Zod-validated module map.
- [Technical SEO, Crawlability & Indexability](docs/SEO.md) — `robots.txt` vs `noindex`, sitemap stability, canonical rules, JSON-LD, and `X-Robots-Tag`.
- [Frontend Security Headers, CSP & API Error Contract](docs/SECURITY.md) — HTTP headers, CSP directives, `401`/`409`/`413`/`429` resilience, and XSS/redirect guards.
- [Core Web Vitals & Performance](docs/PERFORMANCE.md) — LCP/INP/CLS targets, Server Component boundaries, font/image discipline, and bundle hygiene.
- [Project Status & Release Readiness](docs/PROJECT_STATUS.md) — Completed v1.0.0 features, verified checks, and optional follow-up asset polish.

## License

MIT © 2026 [Praveen Yadav (@pyapril15)](https://github.com/pyapril15) — see [LICENSE](LICENSE).
