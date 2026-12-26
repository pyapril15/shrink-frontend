"use client";

import { useEffect, useState } from "react";
import { checkApiHealth } from "@/data/dynamic/health";

export function useApiHealth(timeoutMs = 4500) {
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [isOperational, setIsOperational] = useState<boolean | null>(null);

  useEffect(() => {
    let isCancelled = false;
    const abortController = new AbortController();
    const timeoutId = window.setTimeout(
      () => abortController.abort(),
      timeoutMs
    );

    async function runCheck() {
      const result = await checkApiHealth({
        probe: "livez",
        signal: abortController.signal,
      });
      if (!isCancelled) {
        setIsOperational(result.ok);
        setLatencyMs(result.latencyMs);
      }
      window.clearTimeout(timeoutId);
    }

    void runCheck();
    return () => {
      isCancelled = true;
      window.clearTimeout(timeoutId);
      abortController.abort();
    };
  }, [timeoutMs]);

  return { latencyMs, isOperational };
}
