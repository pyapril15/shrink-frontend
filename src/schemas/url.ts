import { z } from "zod";

export const shortUrlRecordSchema = z.object({
  id: z.string().optional(),
  short_code: z.string().min(1),
  original_url: z.string().min(1),
  is_active: z.boolean().default(true),
  expires_at: z.string().nullable().default(null),
  created_at: z.string().default(() => new Date().toISOString()),
  updated_at: z.string().optional(),
  short_url: z.string().optional(),
  click_count: z.number().optional(),
  total_clicks: z.number().optional(),
});

export const createShortUrlPayloadSchema = z.object({
  original_url: z.string().url("Please enter a valid http:// or https:// URL."),
  custom_alias: z
    .string()
    .regex(
      /^[a-zA-Z0-9_-]{2,64}$/,
      "Custom alias must be 2–64 characters using only letters, numbers, hyphens, or underscores."
    )
    .optional(),
  expires_at: z.string().datetime().nullable().optional(),
});

export const updateShortUrlPayloadSchema = z.object({
  original_url: z
    .string()
    .url("Please enter a valid http:// or https:// URL.")
    .optional(),
  is_active: z.boolean().optional(),
  expires_at: z.string().datetime().nullable().optional(),
});

export const paginatedUrlsResponseSchema = z.object({
  items: z.array(shortUrlRecordSchema),
  total: z.number().nullable(),
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  hasNext: z.boolean(),
});

export type ShortUrlRecord = z.infer<typeof shortUrlRecordSchema>;
export type CreateShortUrlPayload = z.infer<typeof createShortUrlPayloadSchema>;
export type UpdateShortUrlPayload = z.infer<typeof updateShortUrlPayloadSchema>;
export type PaginatedUrlsResponse = z.infer<typeof paginatedUrlsResponseSchema>;
