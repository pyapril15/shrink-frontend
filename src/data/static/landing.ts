import { z } from "zod";
import {
  faqItemSchema,
  featureItemSchema,
  stepItemSchema,
  type FaqItem,
  type FeatureItem,
  type StepItem,
} from "@/schemas/site";

export const heroContent = {
  eyebrow: "URL Shortener & Analytics API",
  headline: "Short links that arrive. Every time.",
  subtitle:
    "Create custom aliases, enforce expiration rules, and track salted-hash click analytics with zero tracking cookies.",
  quickCommand: "curl -X POST https://s.praveenyadav.in/api/v1/urls",
  ctaHeadline: "Shorten your first link in seconds",
  ctaSubtitle:
    "Sign in with Supabase Auth, call the REST API or open the dashboard, and track clicks with zero tracking cookies.",
};

export const stackItems: readonly string[] = z
  .array(z.string().min(1))
  .parse([
    "FastAPI",
    "Python 3.13",
    "Supabase RLS",
    "Next.js",
    "Cloudflare",
    "Render",
    "Vercel",
  ]);

export const howItWorksSteps: StepItem[] = z.array(stepItemSchema).parse([
  {
    number: "1",
    title: "Authenticate",
    description:
      "Sign in with Supabase Auth to receive a short-lived Bearer JWT (JSON Web Token) scoped strictly to your account.",
  },
  {
    number: "2",
    title: "Create a short link",
    description:
      "Call POST /api/v1/urls or use the dashboard on shrink.praveenyadav.in to assign a custom alias and optional expiry.",
  },
  {
    number: "3",
    title: "Redirect & inspect",
    description:
      "s.praveenyadav.in/{short_code} resolves directly to your destination and logs aggregate click events for /stats.",
  },
]);

export const featureCards: FeatureItem[] = z.array(featureItemSchema).parse([
  {
    title: "Custom aliases",
    description:
      "Readable slugs with instant collision checks and a CSPRNG (cryptographically secure) Base-62 fallback when omitted.",
    iconPath:
      "M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244",
  },
  {
    title: "Auto-expiration",
    description:
      "Set expiration timestamps or pause and resume any link immediately via PATCH.",
    iconPath: "M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  },
  {
    title: "Salted SHA-256 analytics",
    description:
      "Unique visitor counts without storing raw IP addresses or relying on tracking cookies.",
    iconPath:
      "M7.864 4.243A7.5 7.5 0 0 1 19.5 10.5c0 2.92-.556 5.709-1.568 8.268M5.742 6.364A7.465 7.465 0 0 0 4.5 10.5a7.464 7.464 0 0 1-1.15 3.993m1.989 3.559A11.209 11.209 0 0 0 8.25 10.5a3.75 3.75 0 1 1 7.5 0c0 .527-.021 1.049-.064 1.565M12 10.5a14.94 14.94 0 0 1-3.6 9.75m6.633-4.596a18.666 18.666 0 0 1-2.485 5.33",
  },
  {
    title: "Row Level Security",
    description:
      "Strict per-user isolation enforced directly by Supabase Postgres RLS policies.",
    iconPath:
      "M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z",
  },
  {
    title: "Structured error envelopes",
    description:
      "Every error returns { code, message, request_id } for predictable handling and fast debugging.",
    iconPath:
      "M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z",
  },
  {
    title: "Full REST API",
    description:
      "Manage links and fetch aggregated stats from any language, script, or CI workflow.",
    iconPath:
      "M17.25 6.75 22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3-4.5 16.5",
  },
]);

export const faqItems: FaqItem[] = z.array(faqItemSchema).parse([
  {
    question: "How are unique visitors counted without storing IPs?",
    answer:
      "Incoming redirect requests derive a daily salted SHA-256 hash in memory before discarding the client IP. Only aggregate counts, daily buckets, and referrer hostnames are stored.",
    open: true,
  },
  {
    question: "How does authentication work for the REST API?",
    answer:
      "Sign in through Supabase Auth and send your access token in the Authorization: Bearer <token> header on every /api/v1/* request. Postgres Row Level Security isolates each user's records.",
  },
  {
    question: "What happens when a link expires or is paused?",
    answer:
      "Links can be paused instantly via PATCH with is_active: false, or given an ISO-8601 expires_at timestamp. You can resume or clear the expiry at any time by sending expires_at: null.",
  },
  {
    question: "What format do API errors return?",
    answer:
      'All error responses follow the structured envelope { "error": { "code": string, "message": string, "request_id": string } } so clients and support logs share the same trace identifier.',
  },
]);
