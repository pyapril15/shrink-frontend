import { siteConfigSchema, type SiteConfig } from "@/schemas/site";

export const siteConfig: SiteConfig = siteConfigSchema.parse({
  name: "Shrink",
  wordmark: "shrink",
  tagline: "Short links that arrive. Every time.",
  description:
    "Precision-engineered URL shortener with custom aliases, auto-expiry, salted SHA-256 visitor privacy, and Supabase Row Level Security.",
  url: "https://shrink.praveenyadav.in",
  apiBaseUrl: "https://shrinkapi.praveenyadav.in",
  portfolioUrl: "https://portfolio.praveenyadav.in",
  repoUrl: "https://github.com/pyapril15/shrink-edge-api",
  author: {
    name: "Praveen Yadav",
    handle: "@pyapril15",
    email: "praveen885127@gmail.com",
    githubUrl: "https://github.com/pyapril15",
  },
  assets: {
    logoIcon: "/favicon/favicon-96x96.png",
    faviconIco: "/favicon/favicon.ico",
    faviconSvg: "/favicon/favicon.svg",
    faviconPng96: "/favicon/favicon-96x96.png",
    appleTouchIcon: "/favicon/apple-touch-icon.png",
    manifest: "/favicon/site.webmanifest",
    ogImage: "/og-image.png",
  },
  navItems: [
    { label: "Features", href: "#features", external: false },
    { label: "How it works", href: "#how-it-works", external: false },
    { label: "API", href: "#api", external: false },
    {
      label: "GitHub",
      href: "https://github.com/pyapril15/shrink-edge-api",
      external: true,
    },
  ],
});
