"use client";

import { useCallback, useEffect, useState } from "react";
import { getShortUrlStats } from "@/data/dynamic/analytics";
import { listShortUrls, updateShortUrl } from "@/data/dynamic/urls";
import type { ShortUrlStats } from "@/schemas/analytics";
import type { AsyncState } from "@/schemas/state";
import type { ShortUrlRecord } from "@/schemas/url";

interface UrlStatsBundle {
  stats: ShortUrlStats;
  linkRecord: ShortUrlRecord | null;
}

export function useUrlStats(shortCode: string) {
  const [state, setState] = useState<AsyncState<UrlStatsBundle>>({
    status: "loading",
  });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [actionError, setActionError] = useState<unknown>(null);

  const fetchBundle = useCallback(async (): Promise<UrlStatsBundle> => {
    const [stats, listResponse] = await Promise.all([
      getShortUrlStats(shortCode),
      listShortUrls({ page: 1, limit: 100 }).catch(() => null),
    ]);
    const matchedLink =
      listResponse?.items.find((item) => item.short_code === shortCode) ?? null;
    return { stats, linkRecord: matchedLink };
  }, [shortCode]);

  useEffect(() => {
    let isCancelled = false;

    async function loadInitial() {
      try {
        const bundle = await fetchBundle();
        if (!isCancelled) {
          setState({ status: "success", data: bundle });
          setActionError(null);
        }
      } catch (error) {
        if (!isCancelled) {
          setState({ status: "error", error });
        }
      }
    }

    void loadInitial();
    return () => {
      isCancelled = true;
    };
  }, [fetchBundle]);

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    setActionError(null);
    try {
      const bundle = await fetchBundle();
      setState({ status: "success", data: bundle });
    } catch (error) {
      setState({ status: "error", error });
    } finally {
      setIsRefreshing(false);
    }
  }, [fetchBundle]);

  const toggleActive = useCallback(async () => {
    if (state.status !== "success" || !state.data.linkRecord) {
      return;
    }
    const currentLink = state.data.linkRecord;
    const nextIsActive = !currentLink.is_active;
    setActionError(null);
    setIsToggling(true);

    try {
      const updated = await updateShortUrl(shortCode, {
        is_active: nextIsActive,
      });
      setState((previous) => {
        if (previous.status !== "success" || !previous.data.linkRecord) {
          return previous;
        }
        return {
          status: "success",
          data: {
            ...previous.data,
            linkRecord: {
              ...previous.data.linkRecord,
              ...updated,
              is_active:
                typeof updated.is_active === "boolean"
                  ? updated.is_active
                  : nextIsActive,
            },
          },
        };
      });
    } catch (error) {
      setActionError(error);
    } finally {
      setIsToggling(false);
    }
  }, [shortCode, state]);

  const updateLocalLink = useCallback((updatedLink: ShortUrlRecord) => {
    setState((previous) => {
      if (previous.status !== "success") {
        return previous;
      }
      return {
        status: "success",
        data: {
          ...previous.data,
          linkRecord: updatedLink,
        },
      };
    });
  }, []);

  return {
    state,
    isRefreshing,
    isToggling,
    actionError,
    setActionError,
    refresh,
    toggleActive,
    updateLocalLink,
  };
}
