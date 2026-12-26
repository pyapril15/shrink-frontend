# Shrink Architecture (v1.0.0)

Last updated: `2026-12-26`

Shrink uses a **split-domain architecture (Pattern A)** separating the Next.js frontend dashboard from the FastAPI redirect and analytics API.

## Ecosystem Overview

| Component | Production Domain | Repository / Version | Responsibility |
| --- | --- | --- | --- |
| **Frontend** | `https://shrink.praveenyadav.in` | `shrink-frontend` `v1.0.0` (Vercel) | Landing page, Supabase Auth UI, link management dashboard, click analytics, branded `/not-found` handler |
| **API & Redirects** | `https://s.praveenyadav.in` | [`shrink-api` `v1.0.0`](https://github.com/pyapril15/shrink-api) | Fast `/{short_code}` redirects, `/livez` & `/readyz` probes, authenticated `/api/v1/*` REST API, salted SHA-256 click ingestion |
| **Auth & Database** | Supabase project | Managed Postgres + RLS | Email/password & OAuth authentication, JWT issuance, Row Level Security isolating links and stats per user |

```mermaid
flowchart LR
    Browser["Browser / API Client"]
    FE["shrink.praveenyadav.in\n(Next.js 16.5.3 on Vercel)"]
    API["s.praveenyadav.in\n(shrink-api v1.0.0)"]
    DB["Supabase\n(Auth + Postgres RLS)"]

    Browser -->|"Landing, /login, /dashboard"| FE
    Browser -->|"GET /{short_code}"| API
    Browser -->|"404 / 410 HTML redirect\n/not-found?code=&reason="| FE
    FE -->|"Session refresh (src/proxy.ts)"| DB
    FE -->|"Bearer JWT /api/v1/*"| API
    API -->|"Verify JWT & RLS queries"| DB
```

## Request Routing & Auth Flow (`src/proxy.ts`)

Next.js 16 intercepts requests via `src/proxy.ts` (delegating to `src/lib/supabase/proxy.ts`):

- **`/`** — Server Component landing page. Never auto-redirects signed-in users; displays **Open Dashboard** when authenticated.
- **`/login`** — Email/password and Google OAuth entry page. Authenticated visitors redirect to `/dashboard`.
- **`/auth/callback`** — Exchanges the Supabase Auth code, validates `next` against open redirects (single leading `/` only), redirects to `/dashboard`, and sends `X-Robots-Tag: noindex, nofollow`.
- **`/dashboard` & `/dashboard/links/[shortCode]`** — Protected routes. Unauthenticated visitors redirect to `/login?next=<safePath>`.
- **`/not-found`** — Public fallback route for `shrink-api` v1.0.0 browser redirects (`Accept: text/html`) on missing (`404`, `/not-found?code=...`) and expired (`410`, `/not-found?reason=expired&code=...`) links. Parameters are trimmed, length-clamped, and rendered strictly as plain text.

## Layered Module Map (`src/`)

- **`src/schemas/`** — Zod schemas for env vars (`env.ts`), site config and static content (`site.ts`), URL records (`url.ts`), stats/error envelopes (`analytics.ts`), and the shared 4-state `AsyncState<T>` discriminated union (`state.ts`).
- **`src/config/site.ts`** — Single source of truth for canonical URLs, API base URL (`https://s.praveenyadav.in`), repo URL (`https://github.com/pyapril15/shrink-api`), author info, brand assets, and navigation links.
- **`src/data/static/`** — Build-time Zod-validated landing copy, architecture pillars, API reference rows, and factual metrics.
- **`src/data/dynamic/`** — Runtime adapters for `/livez` health probes (`health.ts`), link CRUD (`urls.ts`), and analytics (`analytics.ts`).
- **`src/lib/api.ts`** — Shared fetch client attaching `Authorization: Bearer <supabase_access_token>`, parsing `{ error: { code, message, request_id } }` into `ShrinkApiError`, handling `Retry-After` on `429`, `409` alias conflicts, `413` payload limits, and open-redirect-guarded `401` redirects to `/login`.
- **`src/hooks/`** — `useApiHealth`, `useCopyToClipboard`, `useThemeToggle`, `useUrls`, and `useUrlStats`.
- **`src/components/feedback/`** — Global circular `ProgressLoader`, route skeletons (`Skeletons.tsx`), and shared state views (`StateView.tsx`).
- **`src/components/landing/`** — Server-first landing modules with isolated `'use client'` islands and GPU-only Framer Motion primitives.

## Related Documentation

- [Technical SEO, Crawlability & Indexability](SEO.md)
- [Frontend Security Headers, CSP & API Error Contract](SECURITY.md)
- [Core Web Vitals & Performance](PERFORMANCE.md)
- [Project Status & Pre-Launch Checklist](PROJECT_STATUS.md)
