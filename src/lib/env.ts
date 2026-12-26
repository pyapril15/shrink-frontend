import { getPublicEnv } from "@/schemas/env";

export function getApiBaseUrl(): string {
  return getPublicEnv().apiBaseUrl;
}

export function getShortRedirectUrl(shortCode: string): string {
  return `${getApiBaseUrl()}/${encodeURIComponent(shortCode)}`;
}

export function getSupabaseEnv(): {
  url: string;
  publishableKey: string;
  isConfigured: boolean;
} {
  const { supabaseUrl, supabasePublishableKey, isSupabaseConfigured } =
    getPublicEnv();

  return {
    url: supabaseUrl,
    publishableKey: supabasePublishableKey,
    isConfigured: isSupabaseConfigured,
  };
}
