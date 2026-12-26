"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  BarChart3,
  CheckCircle2,
  ExternalLink,
  Link2,
  Loader2,
  Plus,
  Sparkles,
} from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { ErrorBanner } from "@/components/error-banner";
import { createShortUrl } from "@/lib/api";
import { getApiBaseUrl, getShortRedirectUrl } from "@/lib/env";
import {
  fromDateTimeLocalValue,
  normalizeUrlInput,
  validateHttpUrl,
} from "@/lib/format";
import type { ShortUrlRecord } from "@/lib/types";

interface CreateLinkCardProps {
  onCreated: (createdLink: ShortUrlRecord) => void;
}

export function CreateLinkCard({ onCreated }: CreateLinkCardProps) {
  const [originalUrl, setOriginalUrl] = useState("");
  const [customAlias, setCustomAlias] = useState("");
  const [expiresAtInput, setExpiresAtInput] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [latestCreatedLink, setLatestCreatedLink] =
    useState<ShortUrlRecord | null>(null);

  const apiHost = (() => {
    try {
      return new URL(getApiBaseUrl()).host;
    } catch {
      return "shrinkapi.praveenyadav.in";
    }
  })();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const normalizedUrl = normalizeUrlInput(originalUrl);
    const urlError = validateHttpUrl(normalizedUrl);
    if (urlError) {
      setError(new Error(urlError));
      return;
    }

    const trimmedAlias = customAlias.trim();
    if (trimmedAlias && !/^[a-zA-Z0-9_-]{2,64}$/.test(trimmedAlias)) {
      setError(
        new Error(
          "Custom alias must be 2–64 characters using only letters, numbers, hyphens, or underscores."
        )
      );
      return;
    }

    const expiresAtIso = expiresAtInput
      ? fromDateTimeLocalValue(expiresAtInput)
      : undefined;

    if (expiresAtInput && expiresAtIso) {
      const expiresDate = new Date(expiresAtIso);
      if (expiresDate.getTime() <= Date.now()) {
        setError(new Error("Expiration date must be in the future."));
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const createdLink = await createShortUrl({
        original_url: normalizedUrl,
        custom_alias: trimmedAlias || undefined,
        expires_at: expiresAtIso ?? null,
      });
      setLatestCreatedLink(createdLink);
      setOriginalUrl("");
      setCustomAlias("");
      setExpiresAtInput("");
      onCreated(createdLink);
    } catch (caughtError) {
      setError(caughtError);
    } finally {
      setIsSubmitting(false);
    }
  }

  const latestShortUrl = latestCreatedLink
    ? getShortRedirectUrl(latestCreatedLink.short_code)
    : "";

  return (
    <section
      id="create-link-card"
      className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900">
            <Plus className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Create short link
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Paste a destination URL to generate an instant short redirect.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowAdvanced((previous) => !previous)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>{showAdvanced ? "Hide options" : "Alias & expiry"}</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <ErrorBanner error={error} onDismiss={() => setError(null)} />

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Link2 className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              id="create-url-input"
              type="text"
              inputMode="url"
              required
              aria-label="Destination URL"
              value={originalUrl}
              onChange={(event) => setOriginalUrl(event.target.value)}
              placeholder="https://example.com/a-very-long-url"
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 py-2.5 pr-3.5 pl-10 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:bg-zinc-950"
            />
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Shortening…</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                <span>Shorten URL</span>
              </>
            )}
          </button>
        </div>

        {showAdvanced && (
          <div className="grid gap-4 rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60 sm:grid-cols-2">
            <div>
              <label
                htmlFor="custom-alias"
                className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Custom alias <span className="text-zinc-400">(optional)</span>
              </label>
              <div className="flex overflow-hidden rounded-lg border border-zinc-200 bg-white focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-900">
                <span className="inline-flex items-center border-r border-zinc-200 bg-zinc-50 px-2.5 font-mono text-[11px] text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-400">
                  {apiHost}/
                </span>
                <input
                  id="custom-alias"
                  type="text"
                  value={customAlias}
                  onChange={(event) => setCustomAlias(event.target.value)}
                  placeholder="my-launch"
                  className="min-w-0 flex-1 bg-transparent px-3 py-2 font-mono text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="expires-at"
                  className="text-xs font-medium text-zinc-700 dark:text-zinc-300"
                >
                  Expiration <span className="text-zinc-400">(optional)</span>
                </label>
                {expiresAtInput && (
                  <button
                    type="button"
                    onClick={() => setExpiresAtInput("")}
                    className="text-[11px] font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                  >
                    Clear
                  </button>
                )}
              </div>
              <input
                id="expires-at"
                type="datetime-local"
                value={expiresAtInput}
                onChange={(event) => setExpiresAtInput(event.target.value)}
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>
          </div>
        )}
      </form>

      {latestCreatedLink && (
        <div className="mt-4 flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div className="min-w-0">
              <p className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
                Link created and ready to share
              </p>
              <a
                href={latestShortUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-0.5 block truncate font-mono text-sm font-semibold text-zinc-900 hover:underline dark:text-zinc-100"
              >
                {latestShortUrl}
              </a>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <CopyButton
              value={latestShortUrl}
              label="Copy link"
              copiedLabel="Copied!"
              variant="solid"
            />
            <a
              href={latestShortUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Open</span>
            </a>
            <Link
              href={`/dashboard/links/${encodeURIComponent(latestCreatedLink.short_code)}`}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span>Analytics</span>
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
