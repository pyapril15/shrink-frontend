"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Loader2, X } from "lucide-react";
import { ErrorBanner } from "@/components/error-banner";
import { updateShortUrl } from "@/lib/api";
import {
  fromDateTimeLocalValue,
  normalizeUrlInput,
  toDateTimeLocalValue,
  validateHttpUrl,
} from "@/lib/format";
import type { ShortUrlRecord, UpdateShortUrlPayload } from "@/lib/types";

interface EditLinkModalProps {
  link: ShortUrlRecord | null;
  onClose: () => void;
  onUpdated: (updatedLink: ShortUrlRecord) => void;
}

export function EditLinkModal({
  link,
  onClose,
  onUpdated,
}: EditLinkModalProps) {
  if (!link) {
    return null;
  }

  return (
    <EditLinkModalContent
      key={`${link.short_code}-${link.updated_at ?? link.created_at}`}
      link={link}
      onClose={onClose}
      onUpdated={onUpdated}
    />
  );
}

function EditLinkModalContent({
  link,
  onClose,
  onUpdated,
}: {
  link: ShortUrlRecord;
  onClose: () => void;
  onUpdated: (updatedLink: ShortUrlRecord) => void;
}) {
  const [originalUrl, setOriginalUrl] = useState(link.original_url);
  const [isActive, setIsActive] = useState(link.is_active);
  const [expiresAtInput, setExpiresAtInput] = useState(
    toDateTimeLocalValue(link.expires_at)
  );
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isSaving) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSaving, onClose]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const normalizedUrl = normalizeUrlInput(originalUrl);
    const validationMessage = validateHttpUrl(normalizedUrl);
    if (validationMessage) {
      setError(new Error(validationMessage));
      return;
    }

    const nextExpiresAt = fromDateTimeLocalValue(expiresAtInput);
    const payload: UpdateShortUrlPayload = {
      original_url: normalizedUrl,
      is_active: isActive,
      expires_at: nextExpiresAt,
    };

    setIsSaving(true);
    try {
      const updatedLink = await updateShortUrl(link.short_code, payload);
      onUpdated({
        ...link,
        ...updatedLink,
        original_url: updatedLink.original_url || normalizedUrl,
        is_active:
          typeof updatedLink.is_active === "boolean"
            ? updatedLink.is_active
            : isActive,
        expires_at:
          updatedLink.expires_at !== undefined
            ? updatedLink.expires_at
            : nextExpiresAt,
      });
      onClose();
    } catch (caughtError) {
      setError(caughtError);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-link-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget && !isSaving) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <h2
              id="edit-link-modal-title"
              className="text-base font-semibold text-zinc-900 dark:text-zinc-100"
            >
              Edit short link
            </h2>
            <p className="mt-0.5 font-mono text-xs text-zinc-500 dark:text-zinc-400">
              /{link.short_code}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close edit dialog"
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <ErrorBanner error={error} onDismiss={() => setError(null)} />

          <div>
            <label
              htmlFor="edit-original-url"
              className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Destination URL
            </label>
            <input
              id="edit-original-url"
              type="text"
              inputMode="url"
              required
              value={originalUrl}
              onChange={(event) => setOriginalUrl(event.target.value)}
              placeholder="https://example.com/target"
              className="w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="edit-expires-at"
                className="text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Expiration date &amp; time
              </label>
              {expiresAtInput && (
                <button
                  type="button"
                  onClick={() => setExpiresAtInput("")}
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                >
                  Clear expiration
                </button>
              )}
            </div>
            <input
              id="edit-expires-at"
              type="datetime-local"
              value={expiresAtInput}
              onChange={(event) => setExpiresAtInput(event.target.value)}
              className="w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              Leave blank to keep this link active indefinitely.
            </p>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950/60">
            <div>
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                Link active
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Pause to temporarily stop redirects without deleting.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isActive}
              aria-label="Toggle link active state"
              onClick={() => setIsActive((previous) => !previous)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${
                isActive ? "bg-emerald-500" : "bg-zinc-300 dark:bg-zinc-700"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                  isActive ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{isSaving ? "Saving…" : "Save changes"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
