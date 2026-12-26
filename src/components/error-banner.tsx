import { AlertCircle, X } from "lucide-react";
import { ShrinkApiError } from "@/lib/api";

interface ErrorBannerProps {
  error: unknown;
  onDismiss?: () => void;
  onRetry?: () => void;
}

export function ErrorBanner({ error, onDismiss, onRetry }: ErrorBannerProps) {
  if (!error) {
    return null;
  }

  const isApiError = error instanceof ShrinkApiError;
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : "Something went wrong. Please try again.";
  const code = isApiError ? error.code : null;
  const requestId = isApiError && error.requestId ? error.requestId : null;
  const retryAfterSeconds =
    isApiError && error.retryAfterSeconds !== null
      ? error.retryAfterSeconds
      : null;

  return (
    <div
      role="alert"
      className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
    >
      <div className="flex min-w-0 items-start gap-2.5">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
        <div className="min-w-0 space-y-1">
          <p className="font-medium leading-snug">{message}</p>
          {(code || requestId || retryAfterSeconds !== null) && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] tabular-nums text-red-700/80 dark:text-red-300/80">
              {code && <span>code: {code}</span>}
              {retryAfterSeconds !== null && (
                <span>retry_after: {retryAfterSeconds}s</span>
              )}
              {requestId && <span>request_id: {requestId}</span>}
            </div>
          )}
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-1 inline-flex items-center rounded-md border border-red-300 bg-white px-2.5 py-1 text-xs font-medium text-red-700 transition hover:bg-red-100 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200 dark:hover:bg-red-900/50"
            >
              Try again
            </button>
          )}
        </div>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss error"
          className="rounded-md p-1 text-red-600 transition hover:bg-red-100 dark:text-red-300 dark:hover:bg-red-900/50"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
