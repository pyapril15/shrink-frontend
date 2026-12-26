import type { Metadata } from "next";
import { Geist, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { siteConfig } from "@/config/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "Shrink — Developer URL Shortener & Privacy-First Analytics",
    template: "%s | Shrink",
  },
  description: siteConfig.description,
  keywords: [
    "URL shortener",
    "link management",
    "privacy-first analytics",
    "custom short links",
    "developer tool",
    "Supabase RLS",
    "shrink",
  ],
  authors: [{ name: siteConfig.author.name, url: siteConfig.author.githubUrl }],
  creator: `${siteConfig.author.name} (${siteConfig.author.handle})`,
  manifest: siteConfig.assets.manifest,
  icons: {
    icon: [
      { url: siteConfig.assets.faviconIco },
      { url: siteConfig.assets.faviconSvg, type: "image/svg+xml" },
      {
        url: siteConfig.assets.faviconPng96,
        sizes: "96x96",
        type: "image/png",
      },
    ],
    shortcut: [siteConfig.assets.faviconIco],
    apple: [
      {
        url: siteConfig.assets.appleTouchIcon,
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: "Shrink — Developer URL Shortener & Privacy-First Analytics",
    description:
      "Create custom short links with expiry rules and privacy-first click analytics via a fast dashboard or authenticated REST API.",
    images: [
      {
        url: siteConfig.assets.ogImage,
        width: 1570,
        height: 557,
        alt: "Shrink — URL shortener and privacy-first analytics API",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shrink — Developer URL Shortener & Privacy-First Analytics",
    description:
      "Custom aliases, auto-expiry, salted SHA-256 analytics, and Supabase Row Level Security.",
    creator: siteConfig.author.handle,
    images: [siteConfig.assets.ogImage],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('shrink-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (stored === 'dark' || (!stored && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className={`${geistSans.variable} ${jetbrainsMono.variable} min-h-screen bg-white font-sans text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-50`}
      >
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
