import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

// Stable release date — update intentionally when public landing content changes.
const LANDING_LAST_MODIFIED = new Date("2026-12-26T00:00:00.000Z");

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${siteConfig.url}/`,
      lastModified: LANDING_LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
