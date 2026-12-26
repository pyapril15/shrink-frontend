import { getApiBaseUrl } from "@/lib/env";
import {
  apiHealthResultSchema,
  type ApiHealthResult,
} from "@/schemas/analytics";

export async function checkApiHealth(options?: {
  probe?: "livez" | "readyz";
  signal?: AbortSignal;
}): Promise<ApiHealthResult> {
  const probe = options?.probe ?? "livez";
  const startTime = performance.now();

  try {
    const response = await fetch(`${getApiBaseUrl()}/${probe}`, {
      method: "GET",
      cache: "no-store",
      signal: options?.signal,
    });
    const elapsedMs = Math.max(1, Math.round(performance.now() - startTime));

    return apiHealthResultSchema.parse({
      ok: response.ok,
      latencyMs: response.ok ? elapsedMs : null,
      checkedAt: new Date().toISOString(),
    });
  } catch {
    return apiHealthResultSchema.parse({
      ok: false,
      latencyMs: null,
      checkedAt: new Date().toISOString(),
    });
  }
}
