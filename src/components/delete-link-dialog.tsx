"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Loader2, X } from "lucide-react";
import { ErrorBanner } from "@/components/error-banner";
import { deleteShortUrl } from "@/lib/api";
import type { ShortUrlRecord } from "@/lib/types";

interface DeleteLinkDialogProps {
  link: ShortUrlRecord | null;
  onClose: () => void;
  onDeleted: (shortCode: string) => void;
}

export function DeleteLinkDialog({
  link,
  onClose,
  onDeleted,
}: DeleteLinkDialogProps) {
  if (!link) {
    return null;
  }

  return (
    <DeleteLinkDialogContent
      key={link.short_code}
      link={link}
      onClose={onClose}
      onDeleted={onDeleted}
    />
  );
}

function DeleteLinkDialogContent({
  link,
  onClose,
  onDeleted,
}: {
  link: ShortUrlRecord;
  onClose: () => void;
  onDeleted: (shortCode: string) => void;
}) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isDeleting) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDeleting, onClose]);

  async function handleConfirmDelete() {
    setError(null);
    setIsDeleting(true);
    try {
      await deleteShortUrl(link.short_code);
      onDeleted(link.short_code);
      onClose();
    } catch (caughtError) {
      setError(caughtError);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-link-dialog-title"
      onClick={(event) => {
        if (event.target === event.currentTarget && !isDeleting) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="delete-link-dialog-title"
                className="text-base font-semibold text-zinc-900 dark:text-zinc-100"
              >
                Delete short link?
              </h2>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                Permanently remove{" "}
                <span className="font-mono font-medium text-zinc-800 dark:text-zinc-200">
                  /{link.short_code}
                </span>
                . Existing redirects to this link will stop working immediately.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            aria-label="Close delete dialog"
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-4">
          <ErrorBanner error={error} onDismiss={() => setError(null)} />
        </div>

        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirmDelete}
            disabled={isDeleting}
            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-60"
          >
            {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{isDeleting ? "Deleting…" : "Delete link"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
