"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";

interface CopyCommandBarProps {
  id: string;
  command: string;
  srContext?: string;
}

export function CopyCommandBar({
  id,
  command,
  srContext = "command",
}: CopyCommandBarProps) {
  const { hasCopied, statusMessage, copy } = useCopyToClipboard(1500);
  const label = hasCopied ? "Copied" : "Copy";

  return (
    <div
      dir="ltr"
      className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-950 py-2 ps-4 pe-2 shadow-lg shadow-slate-950/10"
    >
      <pre
        tabIndex={0}
        className="min-w-0 flex-1 overflow-x-auto py-1 text-start font-mono text-xs tabular-nums text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 sm:text-[13px]"
      >
        <code>
          <span className="text-slate-500 select-none" aria-hidden="true">
            ${" "}
          </span>
          <span id={id}>{command}</span>
        </code>
      </pre>

      <button
        type="button"
        onClick={() => void copy(command)}
        className="inline-flex min-w-[74px] shrink-0 items-center justify-center rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={label}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.14 }}
            className="inline-flex items-center gap-1.5"
          >
            {hasCopied ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="2"
                stroke="currentColor"
                className="size-4 text-teal-400"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m4.5 12.75 6 6 9-13.5"
                />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
                className="size-4"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184"
                />
              </svg>
            )}
            <span>{label}</span>
          </motion.span>
        </AnimatePresence>
        <span className="sr-only">{srContext}</span>
      </button>

      <span className="sr-only" aria-live="polite">
        {statusMessage}
      </span>
    </div>
  );
}
