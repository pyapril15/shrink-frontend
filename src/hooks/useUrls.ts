"use client";

import { useCallback, useEffect, useState } from "react";
import {
  listShortUrls,
  updateShortUrl,
} from "@/data/dynamic/urls";
import type { AsyncState } from "@/schemas/state";
import type { PaginatedUrlsResponse, ShortUrlRecord } from "@/schemas/url";

export function useUrls(pageSize = 20) {
  const [page, setPage] = useState(1);
  const [state, setState] = useState<AsyncState<PaginatedUrlsResponse>>({
    status: "loading",
  });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [actionError, setActionError] = useState<unknown>(null);
  const [togglingCode, setTogglingCode] = useState<string | null>(null);

  const refresh = useCallback(
    async (targetPage: number = page) => {
      setIsRefreshing(true);
      setActionError(null);
      try {
        const result = await listShortUrls({
          page: targetPage,
          limit: pageSize,
        });
        setState(
          result.items.length === 0
            ? { status: "empty" }
            : { status: "success", data: result }
        );
      } catch (error) {
        setState({ status: "error", error });
      } finally {
        setIsRefreshing(false);
      }
    },
    [page, pageSize]
  );

  useEffect(() => {
    let isCancelled = false;

    async function loadPage() {
      try {
        const result = await listShortUrls({ page, limit: pageSize });
        if (!isCancelled) {
          setState(
            result.items.length === 0
              ? { status: "empty" }
              : { status: "success", data: result }
          );
          setActionError(null);
        }
      } catch (error) {
        if (!isCancelled) {
          setState({ status: "error", error });
        }
      }
    }

    void loadPage();
    return () => {
      isCancelled = true;
    };
  }, [page, pageSize]);

  const toggleActive = useCallback(async (targetLink: ShortUrlRecord) => {
    setActionError(null);
    setTogglingCode(targetLink.short_code);
    const nextIsActive = !targetLink.is_active;

    try {
      const updated = await updateShortUrl(targetLink.short_code, {
        is_active: nextIsActive,
      });
      setState((previous) => {
        if (previous.status !== "success") {
          return previous;
        }
        return {
          status: "success",
          data: {
            ...previous.data,
            items: previous.data.items.map((item) =>
              item.short_code === targetLink.short_code
                ? {
                    ...item,
                    ...updated,
                    is_active:
                      typeof updated.is_active === "boolean"
                        ? updated.is_active
                        : nextIsActive,
                  }
                : item
            ),
          },
        };
      });
    } catch (error) {
      setActionError(error);
    } finally {
      setTogglingCode(null);
    }
  }, []);

  const prependLink = useCallback(
    (createdLink: ShortUrlRecord) => {
      if (page !== 1) {
        setPage(1);
        return;
      }
      setState((previous) => {
        if (previous.status !== "success") {
          return {
            status: "success",
            data: {
              items: [createdLink],
              total: 1,
              page: 1,
              limit: pageSize,
              hasNext: false,
            },
          };
        }
        const nextItems = [
          createdLink,
          ...previous.data.items.filter(
            (item) => item.short_code !== createdLink.short_code
          ),
        ];
        return {
          status: "success",
          data: {
            ...previous.data,
            items: nextItems,
            total:
              previous.data.total !== null ? previous.data.total + 1 : null,
          },
        };
      });
    },
    [page, pageSize]
  );

  const replaceLink = useCallback((updatedLink: ShortUrlRecord) => {
    setState((previous) => {
      if (previous.status !== "success") {
        return previous;
      }
      return {
        status: "success",
        data: {
          ...previous.data,
          items: previous.data.items.map((item) =>
            item.short_code === updatedLink.short_code ? updatedLink : item
          ),
        },
      };
    });
  }, []);

  const removeLink = useCallback((shortCode: string) => {
    setState((previous) => {
      if (previous.status !== "success") {
        return previous;
      }
      const nextItems = previous.data.items.filter(
        (item) => item.short_code !== shortCode
      );
      if (nextItems.length === 0) {
        return { status: "empty" };
      }
      return {
        status: "success",
        data: {
          ...previous.data,
          items: nextItems,
          total:
            previous.data.total !== null
              ? Math.max(0, previous.data.total - 1)
              : null,
        },
      };
    });
  }, []);

  return {
    state,
    page,
    setPage,
    isRefreshing,
    actionError,
    setActionError,
    togglingCode,
    refresh,
    toggleActive,
    prependLink,
    replaceLink,
    removeLink,
  };
}
