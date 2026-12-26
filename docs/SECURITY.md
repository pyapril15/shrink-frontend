# Frontend Security Headers, CSP & API Error Contract

This document covers the HTTP security headers, Content Security Policy (CSP), client-side error handling, and secret hygiene enforced in `shrink-frontend`.

## 1. HTTP Security Headers (`next.config.ts`)

Applied globally to `/(.*)`:

| Header | Value | Purpose |
| --- | --- | --- |
| `X-Content-Type-Options` | `nosniff` | Prevents MIME-type sniffing |
| `X-Frame-Options` | `DENY` | Blocks clickjacking embeds |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Limits cross-origin referrer leakage |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | Disables unused browser hardware APIs |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` | Enforces HTTPS for 2 years |
| `Content-Security-Policy` | See below | Restricts allowed script, style, image, font, and API origins |

## 2. Content Security Policy (CSP) Directives

- `default-src 'self'`
- `script-src 'self' 'unsafe-inline'` (`'unsafe-eval'` added only in development for Next.js dev tooling; `'unsafe-inline'` supports Next.js hydration and the theme-init script)
- `style-src 'self' 'unsafe-inline'` (supports Tailwind CSS and Framer Motion inline transforms)
- `img-src 'self' data: blob: https://www.google.com https://*.gstatic.com` (supports QR code PNG/SVG downloads and destination domain favicons)
- `font-src 'self' data:` (`next/font/google` self-hosts `Geist` and `JetBrains Mono`)
- `connect-src 'self' https://*.supabase.co wss://*.supabase.co https://s.praveenyadav.in` (plus `http://localhost:8000` / `http://127.0.0.1:8000` in development)
- `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, `object-src 'none'`
- `upgrade-insecure-requests` (production only)

## 3. API Error-Handling Contract (`src/lib/api.ts`)

All `/api/v1/*` requests attach `Authorization: Bearer <supabase_access_token>` and parse `{ error: { code, message, request_id } }` into `ShrinkApiError` (with `status`, `code`, `requestId`, and `retryAfterSeconds`):

| Status / Code | Client Behavior |
| --- | --- |
| `401` / `UNAUTHORIZED` | Redirects browser cleanly to `/login?next=<safePath>` (open-redirect guarded) and throws `ShrinkApiError`. |
| `409` / `reserved_alias` | Surfaces a clear conflict message asking the user to pick another alias. |
| `409` / `alias_taken` | Surfaces a clear message indicating the alias is already in use. |
| `413` / `payload_too_large` | Displays a clear payload-size error message. |
| `429` / `rate_limit_exceeded` | Parses `Retry-After` (seconds or HTTP-date), displays wait duration in the message and `retry_after` chip in `ErrorBanner`. |

## 4. Secrets, XSS & Redirect Hygiene

- Only public environment variables are used (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_API_BASE_URL`). No service role keys or secrets exist in client code or logs.
- No runtime `console.log`/`console.error` calls print tokens, headers, or credentials.
- Dynamic query parameters (such as `/not-found?code=...&reason=...`) are trimmed, length-clamped, and rendered strictly as plain React text nodes (never HTML).
- The only `dangerouslySetInnerHTML` usages are:
  - The static `themeInitScript` in `src/app/layout.tsx`
  - The `\u003c`-escaped JSON-LD graph in `src/components/landing/JsonLd.tsx`
- Both `/auth/callback` and the `401` redirect guard validate `next` paths to start with a single `/` (never `//`) to prevent open redirects.
