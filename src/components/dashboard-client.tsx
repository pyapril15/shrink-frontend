"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Link2,
  PauseCircle,
  RefreshCw,
  Search,
} from "lucide-react";
import { CreateLinkCard } from "@/components/create-link-card";
import { useDashboardSearch } from "@/components/dashboard-shell";
import { DeleteLinkDialog } from "@/components/delete-link-dialog";
import { EditLinkModal } from "@/components/edit-link-modal";
import { EmptyState } from "@/components/empty-state";
import { ErrorBanner } from "@/components/error-banner";
import { LinksTable } from "@/components/links-table";
import { QrCodeModal } from "@/components/qr-code-modal";
import { listShortUrls, updateShortUrl } from "@/lib/api";
import { formatNumber, getLinkStatus } from "@/lib/format";
import type { ShortUrlRecord } from "@/lib/types";

type StatusFilter = "all" | "active" | "paused" | "expired";

const PAGE_SIZE = 20;

export function DashboardClient() {
  const searchParams = useSearchParams();
  const { searchQuery, setSearchQuery } = useDashboardSearch();

  const [links, setLinks] = useState<ShortUrlRecord[]>([]);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [togglingCode, setTogglingCode] = useState<string | null>(null);
  const [qrLink, setQrLink] = useState<ShortUrlRecord | null>(null);
  const [editingLink, setEditingLink] = useState<ShortUrlRecord | null>(null);
  const [deletingLink, setDeletingLink] = useState<ShortUrlRecord | null>(null);

  useEffect(() => {
    if (searchParams.get("create") === "1") {
      const urlInput = document.getElementById("create-url-input");
      if (urlInput instanceof HTMLInputElement) {
        urlInput.focus();
      }
    }
  }, [searchParams]);

  const refreshLinks = useCallback(async (targetPage: number) => {
    setIsRefreshing(true);
    setError(null);

    try {
      const result = await listShortUrls({
        page: targetPage,
        limit: PAGE_SIZE,
      });
      setLinks(result.items);
      setTotalCount(result.total);
      setHasNextPage(result.hasNext);
    } catch (caughtError) {
      setError(caughtError);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let isCancelled = false;

    async function loadInitialPage() {
      try {
        const result = await listShortUrls({
          page,
          limit: PAGE_SIZE,
        });
        if (!isCancelled) {
          setLinks(result.items);
          setTotalCount(result.total);
          setHasNextPage(result.hasNext);
          setError(null);
        }
      } catch (caughtError) {
        if (!isCancelled) {
          setError(caughtError);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadInitialPage();
    return () => {
      isCancelled = true;
    };
  }, [page]);

  const filteredLinks = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return links.filter((link) => {
      const matchesStatus =
        statusFilter === "all" || getLinkStatus(link) === statusFilter;
      if (!matchesStatus) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      return (
        link.short_code.toLowerCase().includes(normalizedQuery) ||
        link.original_url.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [links, searchQuery, statusFilter]);

  const summaryMetrics = useMemo(() => {
    let activeCount = 0;
    let pausedCount = 0;
    let withExpiryCount = 0;
    for (const link of links) {
      const status = getLinkStatus(link);
      if (status === "active") activeCount += 1;
      else if (status === "paused") pausedCount += 1;
      if (link.expires_at) withExpiryCount += 1;
    }
    return { activeCount, pausedCount, withExpiryCount };
  }, [links]);

  async function handleToggleActive(targetLink: ShortUrlRecord) {
    setError(null);
    setTogglingCode(targetLink.short_code);
    const nextIsActive = !targetLink.is_active;

    try {
      const updated = await updateShortUrl(targetLink.short_code, {
        is_active: nextIsActive,
      });
      setLinks((previous) =>
        previous.map((item) =>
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
        )
      );
    } catch (caughtError) {
      setError(caughtError);
    } finally {
      setTogglingCode(null);
    }
  }

  function handleCreated(createdLink: ShortUrlRecord) {
    if (page === 1) {
      setLinks((previous) => [
        createdLink,
        ...previous.filter(
          (item) => item.short_code !== createdLink.short_code
        ),
      ]);
      setTotalCount((previous) => (previous !== null ? previous + 1 : null));
    } else {
      setPage(1);
    }
  }

  function handleUpdated(updatedLink: ShortUrlRecord) {
    setLinks((previous) =>
      previous.map((item) =>
        item.short_code === updatedLink.short_code ? updatedLink : item
      )
    );
  }

  function handleDeleted(shortCode: string) {
    setLinks((previous) =>
      previous.filter((item) => item.short_code !== shortCode)
    );
    setTotalCount((previous) =>
      previous !== null ? Math.max(0, previous - 1) : null
    );
  }

  const filterTabs: { id: StatusFilter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "active", label: "Active" },
    { id: "paused", label: "Paused" },
    { id: "expired", label: "Expired" },
  ];

  const kpiCards = [
    {
      label: "Total links",
      value: totalCount ?? links.length,
      icon: Link2,
      iconClass:
        "bg-zinc-100 text-zinc-700 dark:bg-white/10 dark:text-zinc-200",
    },
    {
      label: "Active links",
      value: summaryMetrics.activeCount,
      icon: CheckCircle2,
      iconClass:
        "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
    },
    {
      label: "Paused links",
      value: summaryMetrics.pausedCount,
      icon: PauseCircle,
      iconClass:
        "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300",
    },
    {
      label: "With expiry",
      value: summaryMetrics.withExpiryCount,
      icon: CalendarClock,
      iconClass:
        "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          Links overview
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Create, filter, and monitor your shortened URLs. Use{" "}
          <kbd className="rounded border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-[11px] text-zinc-600 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300">
            ⌘K
          </kbd>{" "}
          to search anytime.
        </p>
      </div>

      {/* 4 Compact KPI Summary Cards */}
      <section className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs transition hover:border-zinc-300 dark:border-white/10 dark:bg-zinc-900/80 dark:hover:border-white/20 sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {card.label}
                </span>
                <span
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${card.iconClass}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-mono text-2xl font-semibold tracking-tight tabular-nums text-zinc-900 dark:text-zinc-100">
                {isLoading ? "—" : formatNumber(card.value)}
              </p>
            </div>
          );
        })}
      </section>

      {/* Create Short Link Card */}
      <CreateLinkCard onCreated={handleCreated} />

      {/* Links Toolbar (Unified search lives in top bar) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white px-3.5 py-3 shadow-xs dark:border-white/10 dark:bg-zinc-900/80 sm:px-4">
          <div className="inline-flex rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 dark:border-white/10 dark:bg-zinc-950/70">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                  statusFilter === tab.id
                    ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400 sm:inline">
              {filteredLinks.length} shown
            </span>
            <button
              type="button"
              onClick={() => void refreshLinks(page)}
              disabled={isLoading || isRefreshing}
              aria-label="Refresh links"
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-600 transition hover:bg-zinc-50 hover:text-zinc-900 disabled:opacity-60 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        <ErrorBanner
          error={error}
          onDismiss={() => setError(null)}
          onRetry={() => void refreshLinks(page)}
        />

        {isLoading ? (
          <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-zinc-900/80">
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between gap-4"
                >
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-32 animate-pulse rounded-md bg-zinc-200 dark:bg-zinc-800" />
                    <div className="h-3 w-64 max-w-full animate-pulse rounded-md bg-zinc-100 dark:bg-zinc-800/70" />
                  </div>
                  <div className="h-6 w-20 animate-pulse rounded-full bg-zinc-100 dark:bg-zinc-800" />
                </div>
              ))}
            </div>
          </div>
        ) : links.length === 0 ? (
          <EmptyState
            icon={Link2}
            title="No short links yet"
            description="Paste any URL in the form above to create your first shortened link and start tracking clicks."
          />
        ) : filteredLinks.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No matching links"
            description="No links on this page match your current search query or status filter."
            action={
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("all");
                }}
                className="rounded-lg border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                Reset filters
              </button>
            }
          />
        ) : (
          <LinksTable
            links={filteredLinks}
            togglingCode={togglingCode}
            onToggleActive={(link) => void handleToggleActive(link)}
            onShowQr={(link) => setQrLink(link)}
            onEdit={(link) => setEditingLink(link)}
            onDelete={(link) => setDeletingLink(link)}
          />
        )}

        {!isLoading && (page > 1 || hasNextPage) && (
          <div className="flex items-center justify-between pt-1 font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            <span>
              Page{" "}
              <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                {page}
              </span>
              {totalCount !== null && (
                <>
                  {" "}
                  of{" "}
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                    {Math.max(1, Math.ceil(totalCount / PAGE_SIZE))}
                  </span>
                </>
              )}
            </span>
            <div className="flex items-center gap-2 font-sans">
              <button
                type="button"
                onClick={() => setPage((previous) => Math.max(1, previous - 1))}
                disabled={page <= 1 || isRefreshing}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                onClick={() => setPage((previous) => previous + 1)}
                disabled={!hasNextPage || isRefreshing}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </section>

      <QrCodeModal link={qrLink} onClose={() => setQrLink(null)} />

      <EditLinkModal
        link={editingLink}
        onClose={() => setEditingLink(null)}
        onUpdated={handleUpdated}
      />

      <DeleteLinkDialog
        link={deletingLink}
        onClose={() => setDeletingLink(null)}
        onDeleted={handleDeleted}
      />
    </div>
  );
}
