import type { ShortUrlRecord } from "@/schemas/url";

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function formatDisplayUrl(rawUrl: string, maxLength = 56): string {
  try {
    const parsedUrl = new URL(rawUrl);
    const compactPath = `${parsedUrl.hostname}${parsedUrl.pathname}${parsedUrl.search}`;
    const trimmedPath =
      compactPath.endsWith("/") && parsedUrl.pathname === "/" && !parsedUrl.search
        ? parsedUrl.hostname
        : compactPath;
    if (trimmedPath.length <= maxLength) {
      return trimmedPath;
    }
    return `${trimmedPath.slice(0, maxLength - 1)}…`;
  } catch {
    if (rawUrl.length <= maxLength) {
      return rawUrl;
    }
    return `${rawUrl.slice(0, maxLength - 1)}…`;
  }
}

export function formatDateTime(isoTimestamp: string | null | undefined): string {
  if (!isoTimestamp) {
    return "Never";
  }
  const parsedDate = new Date(isoTimestamp);
  if (Number.isNaN(parsedDate.getTime())) {
    return "Invalid date";
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(parsedDate);
}

export function formatShortDate(dateValue: string): string {
  const normalizedDate = /^\d{4}-\d{2}-\d{2}$/.test(dateValue)
    ? new Date(`${dateValue}T00:00:00Z`)
    : new Date(dateValue);
  if (Number.isNaN(normalizedDate.getTime())) {
    return dateValue;
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: /^\d{4}-\d{2}-\d{2}$/.test(dateValue) ? "UTC" : undefined,
  }).format(normalizedDate);
}

export function formatRelativeTime(isoTimestamp: string | null | undefined): string {
  if (!isoTimestamp) {
    return "Never";
  }
  const parsedDate = new Date(isoTimestamp);
  if (Number.isNaN(parsedDate.getTime())) {
    return "Unknown";
  }
  const diffSeconds = Math.round((parsedDate.getTime() - Date.now()) / 1000);
  const absSeconds = Math.abs(diffSeconds);
  const relativeFormatter = new Intl.RelativeTimeFormat("en-US", {
    numeric: "auto",
  });

  if (absSeconds < 60) {
    return relativeFormatter.format(diffSeconds, "second");
  }
  const diffMinutes = Math.round(diffSeconds / 60);
  if (Math.abs(diffMinutes) < 60) {
    return relativeFormatter.format(diffMinutes, "minute");
  }
  const diffHours = Math.round(diffMinutes / 60);
  if (Math.abs(diffHours) < 24) {
    return relativeFormatter.format(diffHours, "hour");
  }
  const diffDays = Math.round(diffHours / 24);
  if (Math.abs(diffDays) < 30) {
    return relativeFormatter.format(diffDays, "day");
  }
  return formatDateTime(isoTimestamp);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

export function isLinkExpired(expiresAt: string | null | undefined): boolean {
  if (!expiresAt) {
    return false;
  }
  const parsedDate = new Date(expiresAt);
  if (Number.isNaN(parsedDate.getTime())) {
    return false;
  }
  return parsedDate.getTime() <= Date.now();
}

export function getLinkStatus(
  link: Pick<ShortUrlRecord, "is_active" | "expires_at">
): "active" | "paused" | "expired" {
  if (isLinkExpired(link.expires_at)) {
    return "expired";
  }
  return link.is_active ? "active" : "paused";
}

export function toDateTimeLocalValue(isoTimestamp: string | null | undefined): string {
  if (!isoTimestamp) {
    return "";
  }
  const parsedDate = new Date(isoTimestamp);
  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }
  const year = parsedDate.getFullYear();
  const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
  const day = String(parsedDate.getDate()).padStart(2, "0");
  const hours = String(parsedDate.getHours()).padStart(2, "0");
  const minutes = String(parsedDate.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export function fromDateTimeLocalValue(localValue: string): string | null {
  const trimmedValue = localValue.trim();
  if (!trimmedValue) {
    return null;
  }
  const parsedDate = new Date(trimmedValue);
  if (Number.isNaN(parsedDate.getTime())) {
    return null;
  }
  return parsedDate.toISOString();
}

export function normalizeUrlInput(rawUrl: string): string {
  const trimmedUrl = rawUrl.trim();
  if (!trimmedUrl) {
    return "";
  }
  if (/^https?:\/\//i.test(trimmedUrl)) {
    return trimmedUrl;
  }
  return `https://${trimmedUrl}`;
}

export function validateHttpUrl(rawUrl: string): string | null {
  if (!rawUrl) {
    return "Please enter a destination URL.";
  }
  try {
    const parsedUrl = new URL(rawUrl);
    if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
      return "URL must start with http:// or https://.";
    }
    if (!parsedUrl.hostname || !parsedUrl.hostname.includes(".")) {
      return "Please enter a valid domain name.";
    }
    return null;
  } catch {
    return "Please enter a valid URL.";
  }
}

export function getDisplayReferrer(referrer: string | null | undefined): string {
  const trimmedReferrer = referrer?.trim() ?? "";
  if (!trimmedReferrer || trimmedReferrer.toLowerCase() === "direct") {
    return "Direct / Unknown";
  }
  return trimmedReferrer;
}
