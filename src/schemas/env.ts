import { z } from "zod";

export const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional().or(z.literal("")),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().optional().or(z.literal("")),
  NEXT_PUBLIC_API_BASE_URL: z.string().url().optional().or(z.literal("")),
});

export type PublicEnv = z.infer<typeof envSchema>;

export function getPublicEnv(): {
  supabaseUrl: string;
  supabasePublishableKey: string;
  apiBaseUrl: string;
  isSupabaseConfigured: boolean;
} {
  const parsed = envSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ?? "",
    NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL?.trim() ?? "",
  });

  const supabaseUrl = parsed.success ? parsed.data.NEXT_PUBLIC_SUPABASE_URL ?? "" : "";
  const supabasePublishableKey = parsed.success
    ? parsed.data.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? ""
    : "";
  const rawApiBaseUrl = parsed.success
    ? parsed.data.NEXT_PUBLIC_API_BASE_URL ?? ""
    : "";

  return {
    supabaseUrl,
    supabasePublishableKey,
    apiBaseUrl: (rawApiBaseUrl || "https://shrinkapi.praveenyadav.in").replace(
      /\/+$/,
      ""
    ),
    isSupabaseConfigured: Boolean(supabaseUrl && supabasePublishableKey),
  };
}
