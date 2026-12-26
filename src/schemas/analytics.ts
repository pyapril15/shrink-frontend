import { z } from "zod";

export const apiErrorEnvelopeSchema = z.object({
  error: z.object({
    code: z.string().default("API_ERROR"),
    message: z.string().default("The API returned an error."),
    request_id: z.string().default(""),
  }),
});

export const dailyClickPointSchema = z.object({
  date: z.string().min(1),
  clicks: z.number().int().nonnegative().default(0),
});

export const referrerBreakdownItemSchema = z.object({
  referrer: z.string().default(""),
  clicks: z.number().int().nonnegative().default(0),
});

export const shortUrlStatsSchema = z.object({
  short_code: z.string().min(1),
  total_clicks: z.number().int().nonnegative().default(0),
  unique_visitors: z.number().int().nonnegative().default(0),
  last_clicked_at: z.string().nullable().default(null),
  daily_clicks: z.array(dailyClickPointSchema).default([]),
  top_referrers: z.array(referrerBreakdownItemSchema).default([]),
});

export const apiHealthResultSchema = z.object({
  ok: z.boolean(),
  latencyMs: z.number().int().positive().nullable(),
  checkedAt: z.string(),
});

export type ApiErrorEnvelope = z.infer<typeof apiErrorEnvelopeSchema>;
export type DailyClickPoint = z.infer<typeof dailyClickPointSchema>;
export type ReferrerBreakdownItem = z.infer<typeof referrerBreakdownItemSchema>;
export type ShortUrlStats = z.infer<typeof shortUrlStatsSchema>;
export type ApiHealthResult = z.infer<typeof apiHealthResultSchema>;
