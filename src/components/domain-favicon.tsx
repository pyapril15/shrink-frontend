"use client";

import { useState } from "react";

interface DomainFaviconProps {
  url: string;
}

function extractHostname(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./i, "");
  } catch {
    return "";
  }
}

export function DomainFavicon({ url }: DomainFaviconProps) {
  const hostname = extractHostname(url);
  const [failedHostname, setFailedHostname] = useState<string | null>(null);

  const fallbackLetter = (hostname[0] ?? "•").toUpperCase();
  const shouldShowFallback = !hostname || failedHostname === hostname;

  if (shouldShowFallback) {
    return (
      <span
        aria-hidden="true"
        className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-zinc-100 font-mono text-[10px] font-semibold text-zinc-600 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-300"
      >
        {fallbackLetter}
      </span>
    );
  }

  return (
    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-md border border-zinc-200 bg-white dark:border-white/10 dark:bg-zinc-800">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=32`}
        alt=""
        width={14}
        height={14}
        loading="lazy"
        onError={() => setFailedHostname(hostname)}
        className="h-3.5 w-3.5 object-contain"
      />
    </span>
  );
}
