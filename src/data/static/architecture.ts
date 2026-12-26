import { z } from "zod";
import {
  apiEndpointSchema,
  pillarItemSchema,
  type ApiEndpointItem,
  type PillarItem,
} from "@/schemas/site";

export const architecturePillars: PillarItem[] = z
  .array(pillarItemSchema)
  .parse([
    {
      key: "why",
      eyebrow: "Why",
      title: "Own your link infrastructure",
      description:
        "Most shorteners trade privacy for tracking scripts or lock basic alias controls behind high tiers. Shrink keeps redirects lean, auditable, and cookie-free.",
    },
    {
      key: "what",
      eyebrow: "What",
      title: "Split-domain app & edge API",
      description:
        "The Next.js dashboard lives on shrink.praveenyadav.in while the FastAPI redirect and REST API runs on s.praveenyadav.in, isolated by Supabase Row Level Security (RLS).",
    },
    {
      key: "how",
      eyebrow: "How",
      title: "Privacy-first click ingestion",
      description:
        "Each redirect hashes visitor IP context with a daily salt via SHA-256 in memory before aggregating daily clicks and referrer hostnames.",
    },
    {
      key: "use",
      eyebrow: "Use",
      title: "Built for developers & teams",
      description:
        "Shorten docs links, campaign URLs, portfolio redirects, or CI-generated preview links directly from scripts, curl, or the browser.",
    },
  ]);

export const apiReferenceRows: ApiEndpointItem[] = z
  .array(apiEndpointSchema)
  .parse([
    {
      method: "GET",
      path: "/livez",
      auth: "Public",
      description: "Liveness probe returning service status.",
    },
    {
      method: "GET",
      path: "/readyz",
      auth: "Public",
      description: "Readiness probe verifying database connectivity.",
    },
    {
      method: "POST",
      path: "/api/v1/urls",
      auth: "Bearer JWT",
      description:
        "Create a short link with optional custom_alias and expires_at.",
    },
    {
      method: "GET",
      path: "/api/v1/urls",
      auth: "Bearer JWT",
      description: "List caller URLs with pagination parameters.",
    },
    {
      method: "PATCH",
      path: "/api/v1/urls/{short_code}",
      auth: "Bearer JWT",
      description:
        "Update original_url, is_active, or expires_at (null to clear).",
    },
    {
      method: "DELETE",
      path: "/api/v1/urls/{short_code}",
      auth: "Bearer JWT",
      description: "Permanently delete a short link owned by the caller.",
    },
    {
      method: "GET",
      path: "/api/v1/urls/{short_code}/stats",
      auth: "Bearer JWT",
      description:
        "Return total clicks, unique visitors, daily clicks, and top referrers.",
    },
  ]);
