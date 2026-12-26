import { z } from "zod";
import { metricItemSchema, type MetricItem } from "@/schemas/site";

// Strictly factual architectural properties — no fabricated traffic or uptime claims.
export const factualMetrics: MetricItem[] = z.array(metricItemSchema).parse([
  {
    value: "5",
    label: "Protected /api/v1/* endpoints",
    detail: "Authenticated CRUD and stats routes behind Bearer JWT validation.",
  },
  {
    value: "0",
    label: "Tracking cookies stored",
    detail: "Visitor uniqueness uses in-memory daily salted SHA-256 hashing.",
  },
  {
    value: "RLS",
    label: "Postgres row-level isolation",
    detail: "Every database query is scoped to the authenticated user ID.",
  },
]);
