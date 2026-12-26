"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { siteConfig } from "@/config/site";

interface ProgressLoaderProps {
  label?: string;
}

export function ProgressLoader({ label = "Loading Shrink…" }: ProgressLoaderProps) {
  const [percent, setPercent] = useState(14);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setPercent((previous) => {
        if (previous >= 92) {
          return 92;
        }
        const remaining = 95 - previous;
        return Math.min(92, Math.round(previous + Math.max(2, remaining * 0.18)));
      });
    }, 120);

    return () => window.clearInterval(intervalId);
  }, []);

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percent / 100) * circumference;

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-slate-900 dark:bg-slate-950 dark:text-slate-50"
    >
      <div className="relative flex size-28 items-center justify-center">
        <svg
          className="size-full -rotate-90"
          viewBox="0 0 100 100"
          aria-hidden="true"
        >
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            className="text-slate-200 dark:text-white/10"
          />
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="text-teal-700 transition-[stroke-dashoffset] duration-150 ease-out dark:text-teal-400"
          />
        </svg>

        <div className="absolute inset-0 flex items-center justify-center">
          <Image
            src={siteConfig.assets.logoIcon}
            alt={siteConfig.name}
            width={40}
            height={40}
            priority
            className="size-10 rounded-xl object-cover ring-1 ring-slate-200/80 dark:ring-white/10"
          />
        </div>
      </div>

      <p className="mt-5 font-mono text-sm font-semibold tabular-nums text-teal-700 dark:text-teal-400">
        {percent}%
      </p>
      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{label}</p>
    </div>
  );
}
