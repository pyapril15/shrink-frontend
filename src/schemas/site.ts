import { z } from "zod";

export const navItemSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
  external: z.boolean().default(false),
});

export const siteConfigSchema = z.object({
  name: z.string().min(1),
  wordmark: z.string().min(1),
  tagline: z.string().min(1),
  description: z.string().min(1),
  url: z.string().url(),
  apiBaseUrl: z.string().url(),
  portfolioUrl: z.string().url(),
  repoUrl: z.string().url(),
  author: z.object({
    name: z.string().min(1),
    handle: z.string().min(1),
    email: z.string().email(),
    githubUrl: z.string().url(),
  }),
  assets: z.object({
    logoIcon: z.string().min(1),
    faviconIco: z.string().min(1),
    faviconSvg: z.string().min(1),
    faviconPng96: z.string().min(1),
    appleTouchIcon: z.string().min(1),
    manifest: z.string().min(1),
    ogImage: z.string().min(1),
  }),
  navItems: z.array(navItemSchema).min(1),
});

export const stepItemSchema = z.object({
  number: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
});

export const featureItemSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  iconPath: z.string().min(1),
});

export const faqItemSchema = z.object({
  question: z.string().min(1),
  answer: z.string().min(1),
  open: z.boolean().optional(),
});

export const apiEndpointSchema = z.object({
  method: z.enum(["GET", "POST", "PATCH", "DELETE"]),
  path: z.string().min(1),
  auth: z.enum(["Public", "Bearer JWT"]),
  description: z.string().min(1),
});

export const metricItemSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
  detail: z.string().min(1),
});

export const pillarItemSchema = z.object({
  key: z.enum(["why", "what", "how", "use"]),
  eyebrow: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
});

export type SiteConfig = z.infer<typeof siteConfigSchema>;
export type NavItem = z.infer<typeof navItemSchema>;
export type StepItem = z.infer<typeof stepItemSchema>;
export type FeatureItem = z.infer<typeof featureItemSchema>;
export type FaqItem = z.infer<typeof faqItemSchema>;
export type ApiEndpointItem = z.infer<typeof apiEndpointSchema>;
export type MetricItem = z.infer<typeof metricItemSchema>;
export type PillarItem = z.infer<typeof pillarItemSchema>;
