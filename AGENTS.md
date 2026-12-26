<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Shrink Frontend Agent Guidelines

### Stack & Runtime
- **Next.js 16.5.3** (App Router, Turbopack), **React**, **TypeScript** (`strict: true`), **Tailwind CSS v4**, **Framer Motion**, **Zod**, **Supabase Auth** (`@supabase/supabase-js` + `@supabase/ssr`), **`lucide-react`**, **`recharts`**, and **`qrcode.react`**.
- Request interception uses **`src/proxy.ts`** (Next.js 16 convention, not `middleware.ts`), delegating session refresh to `src/lib/supabase/proxy.ts`.

### Routing & Auth Rules
- `/` is a **Server Component** and must **never** auto-redirect authenticated users away. Show `Open Dashboard` when signed in.
- `/login` redirects authenticated users to `/dashboard`.
- `/dashboard` and `/dashboard/links/[shortCode]` are protected; unauthenticated visitors redirect to `/login`.
- `/auth/callback` handles the Supabase code exchange and redirects safely to `/dashboard` (open-redirect guarded).
- Only use public env vars: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `NEXT_PUBLIC_API_BASE_URL`. Never hardcode secrets or service role keys.

### Architecture & Single Source of Truth
- **Schemas:** `src/schemas/` (`env.ts`, `site.ts`, `url.ts`, `analytics.ts`, `state.ts`).
- **Config & Static Data:** `src/config/site.ts` and `src/data/static/` (build-time Zod-validated). Keep all copy factual — no fabricated metrics or testimonials.
- **API & Dynamic Data:** `src/lib/api.ts` attaches `Authorization: Bearer <supabase_access_token>` and parses `{ error: { code, message, request_id } }` into `ShrinkApiError`. Adapters live in `src/data/dynamic/`.
- **Hooks:** `src/hooks/` (`useCopyToClipboard`, `useApiHealth`, `useUrls`, `useUrlStats`, `useThemeToggle`).
- **Feedback:** `src/components/feedback/` (`ProgressLoader`, `Skeletons`, `StateView`).

### UI, Styling & Accessibility Rules
- Use **logical RTL-safe Tailwind utilities** (`ps-`, `pe-`, `ms-`, `me-`, `start-`, `end-`, `border-s-2`, `text-start`) on the landing page instead of physical `pl-`, `pr-`, `ml-`, `mr-`, `left-`, `right-`, `border-l-`, or `text-left`.
- Follow the landing color token system: light (`bg-white` / `bg-slate-50`, `text-slate-900`, `text-slate-600`, `border-slate-200`, `bg-teal-700`) and dark (`dark:bg-slate-950`, `dark:bg-slate-900`, `dark:text-slate-50`, `dark:text-slate-400`, `dark:border-white/[0.08]`, `dark:bg-teal-400 dark:text-slate-950`). Avoid washed-out `teal-200` buttons.
- Keep `framer-motion` animations GPU-only (`transform` and `opacity`), wrapped in `<MotionConfig reducedMotion="user">`.
- Preserve accessibility attributes: skip link, landmarks, `aria-live="polite"` on copy feedback, `aria-expanded` / `aria-controls` on mobile nav, and Arrow/Home/End keyboard navigation on code tabs.
- Brand assets live in `public/favicon/` and `public/og-image.png`. Use `/favicon/favicon-96x96.png` (4.8 KB) for in-UI `<img>` marks rather than `/favicon/favicon.svg` (6.86 MB embedded PNG).

### SEO, Crawlability & Indexability Rules
- Keep `metadataBase` in `src/app/layout.tsx`, and declare `alternates: { canonical: ... }` on **each indexable page** (`src/app/page.tsx`), never globally in `layout.tsx`.
- Do **not** use `Disallow` in `src/app/robots.ts` as a substitute for `noindex`; keep private/utility pages crawlable with `robots: { index: false, follow: false }` (`/login`, `/dashboard`, `/dashboard/links/[shortCode]`, `/not-found`) and `X-Robots-Tag: noindex, nofollow` on `/auth/callback`.
- Keep `src/app/sitemap.ts` limited to canonical HTTP 200 indexable URLs (`https://shrink.praveenyadav.in/`) with a stable `lastModified` date (never `new Date()`). See `docs/SEO.md`.

### Ecosystem & Release Docs
- Frontend `v1.0.0` (`https://shrink.praveenyadav.in`) pairs with `shrink-api` `v1.0.0` (`https://s.praveenyadav.in`, `https://github.com/pyapril15/shrink-api`). Never reintroduce legacy `shrink-edge-api` or `shrinkapi.praveenyadav.in` URLs (the `ShrinkApiError` class name is intentional).
- Reference docs: `docs/ARCHITECTURE.md`, `docs/SEO.md`, `docs/SECURITY.md`, `docs/PERFORMANCE.md`, and `docs/PROJECT_STATUS.md`.

### Verification Commands
```bash
npm run lint
npx tsc --noEmit
npm run build
```
*(On Windows PowerShell with restricted script policies, use `npm.cmd` and `npx.cmd`.)*
