"use client";

import Link from "next/link";
import {
  BarChart3,
  Clock,
  ExternalLink,
  Loader2,
  Pause,
  Pencil,
  Play,
  QrCode,
  Trash2,
} from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { DomainFavicon } from "@/components/domain-favicon";
import { StatusBadge } from "@/components/status-badge";
import { getShortRedirectUrl } from "@/lib/env";
import {
  formatDateTime,
  formatDisplayUrl,
  formatRelativeTime,
  isLinkExpired,
} from "@/lib/format";
import type { ShortUrlRecord } from "@/lib/types";

interface LinksTableProps {
  links: ShortUrlRecord[];
  togglingCode: string | null;
  onToggleActive: (link: ShortUrlRecord) => void;
  onShowQr: (link: ShortUrlRecord) => void;
  onEdit: (link: ShortUrlRecord) => void;
  onDelete: (link: ShortUrlRecord) => void;
}

export function LinksTable({
  links,
  togglingCode,
  onToggleActive,
  onShowQr,
  onEdit,
  onDelete,
}: LinksTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs dark:border-white/10 dark:bg-zinc-900/80">
      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200 bg-zinc-50/80 text-xs font-medium text-zinc-500 dark:border-white/10 dark:bg-zinc-900/90 dark:text-zinc-400">
              <th className="py-3 pr-4 pl-5 font-medium">Short link</th>
              <th className="px-4 py-3 font-medium">Destination</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Expiration</th>
              <th className="py-3 pr-5 pl-4 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200/80 dark:divide-white/[0.06]">
            {links.map((link) => {
              const shortUrl = getShortRedirectUrl(link.short_code);
              const isToggling = togglingCode === link.short_code;
              const expired = isLinkExpired(link.expires_at);

              return (
                <tr
                  key={link.short_code}
                  className="transition-colors hover:bg-zinc-50/80 dark:hover:bg-white/[0.025]"
                >
                  <td className="py-3.5 pr-4 pl-5 align-middle">
                    <div className="flex items-center gap-1">
                      <Link
                        href={`/dashboard/links/${encodeURIComponent(link.short_code)}`}
                        className="font-mono text-sm font-semibold tabular-nums text-zinc-900 transition hover:text-emerald-600 dark:text-zinc-100 dark:hover:text-emerald-400"
                      >
                        /{link.short_code}
                      </Link>
                      <CopyButton value={shortUrl} label="Copy short link" />
                      <a
                        href={shortUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Open ${shortUrl}`}
                        title="Open short link"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-zinc-100"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                    <p className="mt-0.5 font-mono text-[11px] tabular-nums text-zinc-400 dark:text-zinc-500">
                      Created {formatRelativeTime(link.created_at)}
                    </p>
                  </td>

                  <td className="max-w-xs px-4 py-3.5 align-middle">
                    <a
                      href={link.original_url}
                      target="_blank"
                      rel="noreferrer"
                      title={link.original_url}
                      className="flex min-w-0 items-center gap-2 text-sm text-zinc-600 transition hover:text-zinc-900 hover:underline dark:text-zinc-300 dark:hover:text-zinc-100"
                    >
                      <DomainFavicon url={link.original_url} />
                      <span className="truncate">
                        {formatDisplayUrl(link.original_url, 46)}
                      </span>
                    </a>
                  </td>

                  <td className="px-4 py-3.5 align-middle">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={link.is_active}
                        aria-label={
                          link.is_active
                            ? `Pause /${link.short_code}`
                            : `Activate /${link.short_code}`
                        }
                        disabled={isToggling}
                        onClick={() => onToggleActive(link)}
                        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 disabled:cursor-not-allowed disabled:opacity-60 ${
                          link.is_active
                            ? "bg-emerald-500"
                            : "bg-zinc-300 dark:bg-zinc-700"
                        }`}
                      >
                        {isToggling ? (
                          <Loader2 className="mx-auto h-3 w-3 animate-spin text-white" />
                        ) : (
                          <span
                            className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform ${
                              link.is_active ? "translate-x-[18px]" : "translate-x-[3px]"
                            }`}
                          />
                        )}
                      </button>
                      <StatusBadge link={link} />
                    </div>
                  </td>

                  <td className="px-4 py-3.5 align-middle font-mono text-[11.5px] tabular-nums">
                    {link.expires_at ? (
                      <div
                        className={`inline-flex items-center gap-1.5 ${
                          expired
                            ? "text-amber-700 dark:text-amber-400"
                            : "text-zinc-600 dark:text-zinc-300"
                        }`}
                        title={formatDateTime(link.expires_at)}
                      >
                        <Clock className="h-3.5 w-3.5 shrink-0" />
                        <span>{formatDateTime(link.expires_at)}</span>
                      </div>
                    ) : (
                      <span className="text-zinc-400 dark:text-zinc-500">
                        Never
                      </span>
                    )}
                  </td>

                  <td className="py-3.5 pr-5 pl-4 text-right align-middle">
                    <div className="inline-flex items-center justify-end gap-0.5">
                      <Link
                        href={`/dashboard/links/${encodeURIComponent(link.short_code)}`}
                        aria-label={`View analytics for /${link.short_code}`}
                        title="Analytics"
                        className="mr-1 inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 transition hover:border-emerald-500/40 hover:bg-zinc-50 hover:text-zinc-900 dark:border-white/10 dark:bg-zinc-800/70 dark:text-zinc-200 dark:hover:bg-zinc-800"
                      >
                        <BarChart3 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>Stats</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => onShowQr(link)}
                        aria-label={`Show QR code for /${link.short_code}`}
                        title="QR Code"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-zinc-100"
                      >
                        <QrCode className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleActive(link)}
                        disabled={isToggling}
                        aria-label={
                          link.is_active
                            ? `Pause /${link.short_code}`
                            : `Resume /${link.short_code}`
                        }
                        title={link.is_active ? "Pause link" : "Resume link"}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-60 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-zinc-100"
                      >
                        {isToggling ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : link.is_active ? (
                          <Pause className="h-3.5 w-3.5" />
                        ) : (
                          <Play className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit(link)}
                        aria-label={`Edit /${link.short_code}`}
                        title="Edit"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-zinc-100"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(link)}
                        aria-label={`Delete /${link.short_code}`}
                        title="Delete"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-red-50 hover:text-red-600 dark:text-zinc-400 dark:hover:bg-red-950/50 dark:hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile card list */}
      <ul className="divide-y divide-zinc-200/80 dark:divide-white/[0.06] md:hidden">
        {links.map((link) => {
          const shortUrl = getShortRedirectUrl(link.short_code);
          const isToggling = togglingCode === link.short_code;

          return (
            <li key={link.short_code} className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <Link
                      href={`/dashboard/links/${encodeURIComponent(link.short_code)}`}
                      className="truncate font-mono text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100"
                    >
                      /{link.short_code}
                    </Link>
                    <CopyButton value={shortUrl} label="Copy short link" />
                    <a
                      href={shortUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open ${shortUrl}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-white/10"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                  <a
                    href={link.original_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 flex min-w-0 items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400"
                  >
                    <DomainFavicon url={link.original_url} />
                    <span className="truncate">
                      {formatDisplayUrl(link.original_url, 40)}
                    </span>
                  </a>
                </div>
                <StatusBadge link={link} />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
                <span>
                  {link.expires_at
                    ? `Expires ${formatDateTime(link.expires_at)}`
                    : "No expiration"}
                </span>
                <label className="inline-flex items-center gap-2 font-sans">
                  <span>{link.is_active ? "Active" : "Paused"}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={link.is_active}
                    disabled={isToggling}
                    onClick={() => onToggleActive(link)}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                      link.is_active
                        ? "bg-emerald-500"
                        : "bg-zinc-300 dark:bg-zinc-700"
                    }`}
                  >
                    {isToggling ? (
                      <Loader2 className="mx-auto h-3 w-3 animate-spin text-white" />
                    ) : (
                      <span
                        className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform ${
                          link.is_active ? "translate-x-[18px]" : "translate-x-[3px]"
                        }`}
                      />
                    )}
                  </button>
                </label>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <Link
                  href={`/dashboard/links/${encodeURIComponent(link.short_code)}`}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 py-1.5 text-xs font-medium text-zinc-700 dark:border-white/10 dark:bg-zinc-800/80 dark:text-zinc-200"
                >
                  <BarChart3 className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Stats</span>
                </Link>
                <button
                  type="button"
                  onClick={() => onShowQr(link)}
                  aria-label={`QR code for /${link.short_code}`}
                  className="inline-flex h-8 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300"
                >
                  <QrCode className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onEdit(link)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white py-1.5 text-xs font-medium text-zinc-700 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(link)}
                  aria-label={`Delete /${link.short_code}`}
                  className="inline-flex h-8 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-500 hover:text-red-600 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
