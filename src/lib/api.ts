import { getApiBaseUrl, getShortRedirectUrl } from "@/lib/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  apiErrorEnvelopeSchema,
  shortUrlStatsSchema,
  type ShortUrlStats,
} from "@/schemas/analytics";
import {
  shortUrlRecordSchema,
  type CreateShortUrlPayload,
  type PaginatedUrlsResponse,
  type ShortUrlRecord,
  type UpdateShortUrlPayload,
} from "@/schemas/url";

export class ShrinkApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly requestId: string;
  readonly retryAfterSeconds: number | null;

  constructor(params: {
    message: string;
    status: number;
    code?: string;
    requestId?: string;
    retryAfterSeconds?: number | null;
  }) {
    super(params.message);
    this.name = "ShrinkApiError";
    this.status = params.status;
    this.code = params.code ?? "API_ERROR";
    this.requestId = params.requestId ?? "";
    this.retryAfterSeconds = params.retryAfterSeconds ?? null;
  }
}

function parseRetryAfterHeader(headerValue: string | null): number | null {
  if (!headerValue) {
    return null;
  }
  const trimmed = headerValue.trim();
  const parsedSeconds = Number(trimmed);
  if (Number.isFinite(parsedSeconds) && parsedSeconds > 0) {
    return Math.ceil(parsedSeconds);
  }
  const parsedDate = Date.parse(trimmed);
  if (!Number.isNaN(parsedDate)) {
    const deltaSeconds = Math.ceil((parsedDate - Date.now()) / 1000);
    return deltaSeconds > 0 ? deltaSeconds : null;
  }
  return null;
}

function formatKnownApiErrorMessage(params: {
  status: number;
  code: string;
  message?: string;
  retryAfterSeconds: number | null;
}): string {
  const { status, code, message, retryAfterSeconds } = params;
  const normalizedCode = code.toLowerCase();

  if (status === 429 || normalizedCode === "rate_limit_exceeded") {
    if (retryAfterSeconds !== null) {
      return `Too many requests. Please wait ${retryAfterSeconds} second${retryAfterSeconds === 1 ? "" : "s"} and try again.`;
    }
    return (
      message || "Too many requests. Please wait a moment and try again."
    );
  }

  if (status === 413 || normalizedCode === "payload_too_large") {
    return message || "The request payload is too large.";
  }

  if (normalizedCode === "reserved_alias") {
    return (
      message ||
      "That custom alias is reserved by Shrink. Please choose another alias."
    );
  }

  if (normalizedCode === "alias_taken") {
    return (
      message ||
      "That custom alias is already in use. Please choose another alias."
    );
  }

  if (message) {
    return message;
  }

  if (status === 401) {
    return "Your session is no longer valid. Please sign in again.";
  }
  if (status === 404) {
    return "The requested short link could not be found.";
  }
  if (status === 409) {
    return "This alias conflicts with an existing or reserved short code.";
  }

  return `Request failed with status ${status}.`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function redirectToLoginOnUnauthorized(): void {
  if (typeof window === "undefined") {
    return;
  }
  const currentPath = window.location.pathname;
  if (currentPath.startsWith("/login")) {
    return;
  }
  const safeNextPath =
    currentPath.startsWith("/") && !currentPath.startsWith("//")
      ? currentPath
      : "/dashboard";
  const loginUrl = new URL("/login", window.location.origin);
  loginUrl.searchParams.set("next", safeNextPath);
  window.location.assign(loginUrl.toString());
}

async function getAccessToken(): Promise<string> {
  const supabase = createSupabaseBrowserClient();
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error) {
    redirectToLoginOnUnauthorized();
    throw new ShrinkApiError({
      message: "Unable to verify your authentication session. Please sign in again.",
      status: 401,
      code: "AUTH_SESSION_ERROR",
    });
  }

  if (!session?.access_token) {
    redirectToLoginOnUnauthorized();
    throw new ShrinkApiError({
      message: "Your session has expired. Please sign in again.",
      status: 401,
      code: "UNAUTHORIZED",
    });
  }

  return session.access_token;
}

export async function requestJson<TResponse>(
  path: string,
  options: RequestInit = {}
): Promise<TResponse> {
  const accessToken = await getAccessToken();
  const headers = new Headers(options.headers);
  headers.set("Authorization", `Bearer ${accessToken}`);
  headers.set("Accept", "application/json");

  if (options.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const endpointUrl = `${getApiBaseUrl()}${path}`;
  let response: Response;

  try {
    response = await fetch(endpointUrl, {
      ...options,
      headers,
      cache: "no-store",
    });
  } catch (networkError) {
    throw new ShrinkApiError({
      message:
        networkError instanceof Error && networkError.message
          ? `Network error while contacting API: ${networkError.message}`
          : "Unable to reach the Shrink API. Check your connection and try again.",
      status: 0,
      code: "NETWORK_ERROR",
    });
  }

  if (response.status === 204) {
    return undefined as TResponse;
  }

  const rawText = await response.text();
  let parsedBody: unknown = null;

  if (rawText) {
    try {
      parsedBody = JSON.parse(rawText);
    } catch {
      parsedBody = null;
    }
  }

  if (!response.ok) {
    if (response.status === 401) {
      redirectToLoginOnUnauthorized();
    }

    const retryAfterSeconds = parseRetryAfterHeader(
      response.headers.get("retry-after")
    );
    const parsedError = apiErrorEnvelopeSchema.safeParse(parsedBody);

    if (parsedError.success) {
      const code = parsedError.data.error.code || `HTTP_${response.status}`;
      throw new ShrinkApiError({
        message: formatKnownApiErrorMessage({
          status: response.status,
          code,
          message: parsedError.data.error.message,
          retryAfterSeconds,
        }),
        status: response.status,
        code,
        requestId: parsedError.data.error.request_id,
        retryAfterSeconds,
      });
    }

    const code = `HTTP_${response.status}`;
    throw new ShrinkApiError({
      message: formatKnownApiErrorMessage({
        status: response.status,
        code,
        retryAfterSeconds,
      }),
      status: response.status,
      code,
      requestId: response.headers.get("x-request-id") ?? "",
      retryAfterSeconds,
    });
  }

  return parsedBody as TResponse;
}

export function normalizeShortUrlRecord(rawValue: unknown): ShortUrlRecord {
  const record = isRecord(rawValue) ? rawValue : {};
  const shortCode = typeof record.short_code === "string" ? record.short_code : "";
  const clickCount =
    typeof record.click_count === "number"
      ? record.click_count
      : typeof record.total_clicks === "number"
        ? record.total_clicks
        : undefined;

  const candidate = {
    id: typeof record.id === "string" ? record.id : undefined,
    short_code: shortCode,
    original_url:
      typeof record.original_url === "string" ? record.original_url : "",
    is_active: typeof record.is_active === "boolean" ? record.is_active : true,
    expires_at: typeof record.expires_at === "string" ? record.expires_at : null,
    created_at:
      typeof record.created_at === "string"
        ? record.created_at
        : new Date().toISOString(),
    updated_at:
      typeof record.updated_at === "string" ? record.updated_at : undefined,
    short_url:
      typeof record.short_url === "string" && record.short_url.trim()
        ? record.short_url
        : shortCode
          ? getShortRedirectUrl(shortCode)
          : undefined,
    click_count: clickCount,
    total_clicks:
      typeof record.total_clicks === "number" ? record.total_clicks : clickCount,
  };

  const validated = shortUrlRecordSchema.safeParse(candidate);
  return validated.success ? validated.data : (candidate as ShortUrlRecord);
}

function extractRecord(rawResponse: unknown): ShortUrlRecord {
  if (isRecord(rawResponse) && isRecord(rawResponse.data)) {
    return normalizeShortUrlRecord(rawResponse.data);
  }
  return normalizeShortUrlRecord(rawResponse);
}

export async function listShortUrls(params?: {
  page?: number;
  limit?: number;
}): Promise<PaginatedUrlsResponse> {
  const page = params?.page ?? 1;
  const limit = params?.limit ?? 20;
  const searchParams = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  const rawResponse = await requestJson<unknown>(
    `/api/v1/urls?${searchParams.toString()}`
  );

  if (Array.isArray(rawResponse)) {
    const items = rawResponse.map(normalizeShortUrlRecord);
    return {
      items,
      total: null,
      page,
      limit,
      hasNext: items.length === limit,
    };
  }

  if (isRecord(rawResponse)) {
    const listCandidate = Array.isArray(rawResponse.items)
      ? rawResponse.items
      : Array.isArray(rawResponse.urls)
        ? rawResponse.urls
        : Array.isArray(rawResponse.data)
          ? rawResponse.data
          : [];
    const items = listCandidate.map(normalizeShortUrlRecord);
    const total =
      typeof rawResponse.total === "number"
        ? rawResponse.total
        : isRecord(rawResponse.pagination) &&
            typeof rawResponse.pagination.total === "number"
          ? rawResponse.pagination.total
          : null;
    const responsePage =
      typeof rawResponse.page === "number" ? rawResponse.page : page;
    const responseLimit =
      typeof rawResponse.limit === "number" ? rawResponse.limit : limit;
    const totalPages =
      typeof rawResponse.total_pages === "number"
        ? rawResponse.total_pages
        : total !== null && responseLimit > 0
          ? Math.ceil(total / responseLimit)
          : null;
    const hasNext =
      typeof rawResponse.has_next === "boolean"
        ? rawResponse.has_next
        : totalPages !== null
          ? responsePage < totalPages
          : items.length === responseLimit;

    return {
      items,
      total,
      page: responsePage,
      limit: responseLimit,
      hasNext,
    };
  }

  return {
    items: [],
    total: 0,
    page,
    limit,
    hasNext: false,
  };
}

export async function createShortUrl(
  payload: CreateShortUrlPayload
): Promise<ShortUrlRecord> {
  const requestBody: CreateShortUrlPayload = {
    original_url: payload.original_url,
  };
  if (payload.custom_alias && payload.custom_alias.trim()) {
    requestBody.custom_alias = payload.custom_alias.trim();
  }
  if (payload.expires_at !== undefined) {
    requestBody.expires_at = payload.expires_at;
  }

  const rawResponse = await requestJson<unknown>("/api/v1/urls", {
    method: "POST",
    body: JSON.stringify(requestBody),
  });

  return extractRecord(rawResponse);
}

export async function updateShortUrl(
  shortCode: string,
  payload: UpdateShortUrlPayload
): Promise<ShortUrlRecord> {
  const rawResponse = await requestJson<unknown>(
    `/api/v1/urls/${encodeURIComponent(shortCode)}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );

  return extractRecord(rawResponse);
}

export async function deleteShortUrl(shortCode: string): Promise<void> {
  await requestJson<void>(`/api/v1/urls/${encodeURIComponent(shortCode)}`, {
    method: "DELETE",
  });
}

export async function getShortUrlStats(
  shortCode: string
): Promise<ShortUrlStats> {
  const rawResponse = await requestJson<unknown>(
    `/api/v1/urls/${encodeURIComponent(shortCode)}/stats`
  );
  const record = isRecord(rawResponse) ? rawResponse : {};

  const parsed = shortUrlStatsSchema.safeParse({
    short_code:
      typeof record.short_code === "string" ? record.short_code : shortCode,
    total_clicks:
      typeof record.total_clicks === "number" ? record.total_clicks : 0,
    unique_visitors:
      typeof record.unique_visitors === "number" ? record.unique_visitors : 0,
    last_clicked_at:
      typeof record.last_clicked_at === "string"
        ? record.last_clicked_at
        : null,
    daily_clicks: Array.isArray(record.daily_clicks)
      ? record.daily_clicks.filter(
          (item): item is { date: string; clicks: number } =>
            isRecord(item) && typeof item.date === "string"
        )
      : [],
    top_referrers: Array.isArray(record.top_referrers)
      ? record.top_referrers.filter(
          (item): item is { referrer: string; clicks: number } =>
            isRecord(item)
        )
      : [],
  });

  if (parsed.success) {
    return parsed.data;
  }

  return {
    short_code: shortCode,
    total_clicks: 0,
    unique_visitors: 0,
    last_clicked_at: null,
    daily_clicks: [],
    top_referrers: [],
  };
}
