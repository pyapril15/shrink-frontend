"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  BarChart3,
  Clock,
  ExternalLink,
  Globe,
  Loader2,
  MousePointerClick,
  Pause,
  Pencil,
  Play,
  QrCode,
  RefreshCw,
  Trash2,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CopyButton } from "@/components/copy-button";
import { DeleteLinkDialog } from "@/components/delete-link-dialog";
import { DomainFavicon } from "@/components/domain-favicon";
import { EditLinkModal } from "@/components/edit-link-modal";
import { EmptyState } from "@/components/empty-state";
import { ErrorBanner } from "@/components/error-banner";
import { QrCodeModal } from "@/components/qr-code-modal";
import { StatusBadge } from "@/components/status-badge";
import { useTheme } from "@/components/theme-provider";
import {
  getShortUrlStats,
  listShortUrls,
  updateShortUrl,
} from "@/lib/api";
import { getShortRedirectUrl } from "@/lib/env";
import {
  formatDateTime,
  formatNumber,
  formatRelativeTime,
  formatShortDate,
  getDisplayReferrer,
} from "@/lib/format";
import type { ShortUrlRecord, ShortUrlStats } from "@/lib/types";

interface LinkAnalyticsClientProps {
  shortCode: string;
}

type ChartMode = "area" | "bar";

interface CustomTooltipPayloadItem {
  value?: number;
  payload?: { label?: string; date?: string };
}

function FrostedChartTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
}) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }
  const entry = payload[0];
  const label = entry.payload?.label ?? entry.payload?.date ?? "";
  const clicks = Number(entry.value ?? 0);

  return (
    <div className="rounded-xl border border-zinc-200/80 bg-white/90 px-3 py-2 shadow-lg backdrop-blur-md dark:border-white/15 dark:bg-zinc-900/90">
      <p className="font-mono text-[10.5px] text-zinc-500 dark:text-zinc-400">
        {label}
      </p>
      <p className="mt-0.5 flex items-baseline gap-1.5 font-mono text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
        <span>{formatNumber(clicks)}</span>
        <span className="font-sans text-[11px] font-normal text-zinc-500 dark:text-zinc-400">
          {clicks === 1 ? "click" : "clicks"}
        </span>
      </p>
    </div>
  );
}

const emptySubscribe = () => () => {};
const getClientMountedSnapshot = () => true;
const getServerMountedSnapshot = () => false;

export function LinkAnalyticsClient({ shortCode }: LinkAnalyticsClientProps) {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const isMounted = useSyncExternalStore(
    emptySubscribe,
    getClientMountedSnapshot,
    getServerMountedSnapshot
  );
  const [stats, setStats] = useState<ShortUrlStats | null>(null);
  const [linkRecord, setLinkRecord] = useState<ShortUrlRecord | null>(null);
  const [chartMode, setChartMode] = useState<ChartMode>("area");
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [isQrOpen, setIsQrOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const shortUrl = getShortRedirectUrl(shortCode);

  const refreshAnalytics = useCallback(async () => {
    setIsRefreshing(true);
    setError(null);

    try {
      const [statsResponse, listResponse] = await Promise.all([
        getShortUrlStats(shortCode),
        listShortUrls({ page: 1, limit: 100 }).catch(() => null),
      ]);
      setStats(statsResponse);
      if (listResponse) {
        const matchedLink = listResponse.items.find(
          (item) => item.short_code === shortCode
        );
        if (matchedLink) {
          setLinkRecord(matchedLink);
        }
      }
    } catch (caughtError) {
      setError(caughtError);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [shortCode]);

  useEffect(() => {
    let isCancelled = false;

    async function loadInitialAnalytics() {
      try {
        const [statsResponse, listResponse] = await Promise.all([
          getShortUrlStats(shortCode),
          listShortUrls({ page: 1, limit: 100 }).catch(() => null),
        ]);
        if (!isCancelled) {
          setStats(statsResponse);
          setError(null);
          if (listResponse) {
            const matchedLink = listResponse.items.find(
              (item) => item.short_code === shortCode
            );
            if (matchedLink) {
              setLinkRecord(matchedLink);
            }
          }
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

    void loadInitialAnalytics();
    return () => {
      isCancelled = true;
    };
  }, [shortCode]);

  const chartData = useMemo(() => {
    if (!stats) {
      return [];
    }
    return stats.daily_clicks.map((point) => ({
      date: point.date,
      label: formatShortDate(point.date),
      clicks: point.clicks,
    }));
  }, [stats]);

  const totalReferrerClicks = useMemo(() => {
    if (!stats) {
      return 0;
    }
    return stats.top_referrers.reduce((sum, item) => sum + item.clicks, 0);
  }, [stats]);

  async function handleToggleActive() {
    if (!linkRecord) {
      return;
    }
    setError(null);
    setIsToggling(true);
    const nextIsActive = !linkRecord.is_active;

    try {
      const updated = await updateShortUrl(shortCode, {
        is_active: nextIsActive,
      });
      setLinkRecord({
        ...linkRecord,
        ...updated,
        is_active:
          typeof updated.is_active === "boolean"
            ? updated.is_active
            : nextIsActive,
      });
    } catch (caughtError) {
      setError(caughtError);
    } finally {
      setIsToggling(false);
    }
  }

  const axisColor = isDark ? "#71717a" : "#a1a1aa";
  const gridColor = isDark ? "rgba(255,255,255,0.06)" : "#e4e4e7";
  const chartAccent = isDark ? "#34d399" : "#10b981";

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to links</span>
        </Link>

        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-zinc-900/80 sm:flex-row sm:items-center sm:p-6">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-mono text-xl font-semibold tracking-tight tabular-nums text-zinc-900 dark:text-zinc-100">
                /{shortCode}
              </h1>
              {linkRecord && <StatusBadge link={linkRecord} />}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={shortUrl}
                target="_blank"
                rel="noreferrer"
                className="truncate font-mono text-xs text-emerald-600 hover:underline dark:text-emerald-400"
              >
                {shortUrl}
              </a>
              <CopyButton value={shortUrl} label="Copy link" variant="pill" />
              <a
                href={shortUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <ExternalLink className="h-3 w-3" />
                <span>Open</span>
              </a>
            </div>
            {linkRecord && (
              <div className="flex min-w-0 items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <DomainFavicon url={linkRecord.original_url} />
                <a
                  href={linkRecord.original_url}
                  target="_blank"
                  rel="noreferrer"
                  className="truncate text-zinc-700 hover:underline dark:text-zinc-300"
                >
                  {linkRecord.original_url}
                </a>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void refreshAnalytics()}
              disabled={isLoading || isRefreshing}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-60 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => setIsQrOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <QrCode className="h-3.5 w-3.5" />
              <span>QR</span>
            </button>
            {linkRecord && (
              <>
                <button
                  type="button"
                  onClick={() => void handleToggleActive()}
                  disabled={isToggling}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-60 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  {isToggling ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : linkRecord.is_active ? (
                    <Pause className="h-3.5 w-3.5" />
                  ) : (
                    <Play className="h-3.5 w-3.5" />
                  )}
                  <span>{linkRecord.is_active ? "Pause" : "Resume"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditOpen(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setIsDeleteOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 text-xs font-medium text-red-700 transition hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-950/70"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          </div>
        </div>
      </div>

      <ErrorBanner
        error={error}
        onDismiss={() => setError(null)}
        onRetry={() => void refreshAnalytics()}
      />

      {isLoading ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-28 animate-pulse rounded-2xl border border-zinc-200 bg-white p-5 dark:border-white/10 dark:bg-zinc-900/80"
              />
            ))}
          </div>
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="h-80 animate-pulse rounded-2xl border border-zinc-200 bg-white dark:border-white/10 dark:bg-zinc-900/80 lg:col-span-8" />
            <div className="h-80 animate-pulse rounded-2xl border border-zinc-200 bg-white dark:border-white/10 dark:bg-zinc-900/80 lg:col-span-4" />
          </div>
        </div>
      ) : stats ? (
        <>
          {/* 3 KPI Summary Cards */}
          <section className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs transition hover:border-emerald-500/35 dark:border-white/10 dark:bg-zinc-900/80">
              <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
                <span>Total clicks</span>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                  <MousePointerClick className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-mono text-3xl font-semibold tracking-tight tabular-nums text-zinc-900 dark:text-zinc-100">
                {formatNumber(stats.total_clicks)}
              </p>
              <p className="mt-1.5 inline-flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                <span>All recorded redirects</span>
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs transition hover:border-emerald-500/35 dark:border-white/10 dark:bg-zinc-900/80">
              <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
                <span>Unique visitors</span>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400">
                  <Users className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-mono text-3xl font-semibold tracking-tight tabular-nums text-zinc-900 dark:text-zinc-100">
                {formatNumber(stats.unique_visitors)}
              </p>
              <p className="mt-1.5 inline-flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                <Activity className="h-3.5 w-3.5 text-teal-500" />
                <span>Salted SHA-256 distinct hashes</span>
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs transition hover:border-emerald-500/35 dark:border-white/10 dark:bg-zinc-900/80">
              <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
                <span>Last clicked</span>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100 text-zinc-600 dark:bg-white/10 dark:text-zinc-300">
                  <Clock className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                {formatRelativeTime(stats.last_clicked_at)}
              </p>
              <p className="mt-1.5 font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
                {stats.last_clicked_at
                  ? formatDateTime(stats.last_clicked_at)
                  : "Waiting for first click"}
              </p>
            </div>
          </section>

          {/* Two-column Chart & Referrers Grid */}
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Left (wider): Daily Clicks Area / Bar Chart */}
            <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-zinc-900/80 sm:p-6 lg:col-span-8">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    Daily clicks
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Click volume over time for{" "}
                    <span className="font-mono">/{shortCode}</span>
                  </p>
                </div>
                <div className="inline-flex rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 dark:border-white/10 dark:bg-zinc-950/70">
                  <button
                    type="button"
                    onClick={() => setChartMode("area")}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                      chartMode === "area"
                        ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100"
                        : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                    }`}
                  >
                    Area
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartMode("bar")}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                      chartMode === "bar"
                        ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100"
                        : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                    }`}
                  >
                    Bar
                  </button>
                </div>
              </div>

              {chartData.length === 0 ? (
                <EmptyState
                  icon={BarChart3}
                  title="No daily click data yet"
                  description="Share this short link to start seeing daily traffic trends here."
                />
              ) : (
                <div className="h-72 w-full min-w-0">
                  {isMounted && (
                    <ResponsiveContainer width="100%" height="100%">
                      {chartMode === "area" ? (
                        <AreaChart
                          data={chartData}
                          margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                        >
                          <defs>
                            <linearGradient
                              id="dailyClicksFill"
                              x1="0"
                              y1="0"
                              x2="0"
                              y2="1"
                            >
                              <stop
                                offset="5%"
                                stopColor={chartAccent}
                                stopOpacity={isDark ? 0.34 : 0.24}
                              />
                              <stop
                                offset="95%"
                                stopColor={chartAccent}
                                stopOpacity={0}
                              />
                            </linearGradient>
                          </defs>
                          <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                            stroke={gridColor}
                          />
                          <XAxis
                            dataKey="label"
                            tick={{ fill: axisColor, fontSize: 11 }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <YAxis
                            allowDecimals={false}
                            tick={{ fill: axisColor, fontSize: 11 }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <Tooltip content={<FrostedChartTooltip />} />
                          <Area
                            type="monotone"
                            dataKey="clicks"
                            stroke={chartAccent}
                            strokeWidth={2.25}
                            fillOpacity={1}
                            fill="url(#dailyClicksFill)"
                            activeDot={{ r: 5, fill: chartAccent, strokeWidth: 0 }}
                          />
                        </AreaChart>
                      ) : (
                        <BarChart
                          data={chartData}
                          margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                            stroke={gridColor}
                          />
                          <XAxis
                            dataKey="label"
                            tick={{ fill: axisColor, fontSize: 11 }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <YAxis
                            allowDecimals={false}
                            tick={{ fill: axisColor, fontSize: 11 }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <Tooltip
                            cursor={{
                              fill: isDark
                                ? "rgba(255,255,255,0.04)"
                                : "rgba(0,0,0,0.03)",
                            }}
                            content={<FrostedChartTooltip />}
                          />
                          <Bar
                            dataKey="clicks"
                            fill={chartAccent}
                            radius={[6, 6, 0, 0]}
                            maxBarSize={42}
                          />
                        </BarChart>
                      )}
                    </ResponsiveContainer>
                  )}
                </div>
              )}
            </section>

            {/* Right: Top Referrers List */}
            <section className="flex flex-col rounded-2xl border border-zinc-200 bg-white shadow-xs dark:border-white/10 dark:bg-zinc-900/80 lg:col-span-4">
              <div className="border-b border-zinc-200 px-5 py-4 dark:border-white/10">
                <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Top referrers
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Sources sending clicks
                </p>
              </div>

              {stats.top_referrers.length === 0 ? (
                <div className="flex flex-1 items-center p-5">
                  <div className="w-full">
                    <EmptyState
                      icon={Globe}
                      title="No referrers yet"
                      description="Referrer sources appear once visitors click your link."
                    />
                  </div>
                </div>
              ) : (
                <div className="flex-1 p-4">
                  <ul className="space-y-3.5">
                    {stats.top_referrers.map((item, index) => {
                      const sharePercent =
                        totalReferrerClicks > 0
                          ? Math.round((item.clicks / totalReferrerClicks) * 100)
                          : 0;
                      const referrerLabel = getDisplayReferrer(item.referrer);

                      return (
                        <li
                          key={`${item.referrer || "direct"}-${index}`}
                          className="space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span
                              title={referrerLabel}
                              className="truncate font-medium text-zinc-800 dark:text-zinc-200"
                            >
                              {referrerLabel}
                            </span>
                            <span className="shrink-0 font-mono tabular-nums text-zinc-600 dark:text-zinc-300">
                              {formatNumber(item.clicks)}{" "}
                              <span className="text-zinc-400 dark:text-zinc-500">
                                ({sharePercent}%)
                              </span>
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-white/10">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-[width] duration-300"
                              style={{ width: `${sharePercent}%` }}
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </section>
          </div>
        </>
      ) : null}

      <QrCodeModal
        link={
          isQrOpen
            ? {
                short_code: shortCode,
                original_url: linkRecord?.original_url ?? shortUrl,
              }
            : null
        }
        onClose={() => setIsQrOpen(false)}
      />

      <EditLinkModal
        link={isEditOpen ? linkRecord : null}
        onClose={() => setIsEditOpen(false)}
        onUpdated={(updated) => setLinkRecord(updated)}
      />

      <DeleteLinkDialog
        link={
          isDeleteOpen
            ? (linkRecord ?? {
                short_code: shortCode,
                original_url: "",
                is_active: true,
                expires_at: null,
                created_at: new Date().toISOString(),
              })
            : null
        }
        onClose={() => setIsDeleteOpen(false)}
        onDeleted={() => router.push("/dashboard")}
      />
    </div>
  );
}
