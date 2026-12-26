import Image from "next/image";
import { siteConfig } from "@/config/site";

interface BrandLogoProps {
  compact?: boolean;
  priority?: boolean;
}

export function BrandLogo({
  compact = false,
  priority = false,
}: BrandLogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <Image
        src={siteConfig.assets.logoIcon}
        alt={compact ? siteConfig.name : ""}
        width={28}
        height={28}
        priority={priority}
        className="h-7 w-7 shrink-0 rounded-lg object-cover ring-1 ring-slate-200/80 dark:ring-white/10"
      />
      {!compact && (
        <span className="text-[16px] font-bold tracking-tight text-slate-900 dark:text-slate-50">
          {siteConfig.wordmark}
        </span>
      )}
    </span>
  );
}
