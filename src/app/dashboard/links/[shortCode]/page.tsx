import type { Metadata } from "next";
import { LinkAnalyticsClient } from "@/components/link-analytics-client";

interface LinkAnalyticsPageProps {
  params: Promise<{ shortCode: string }>;
}

export async function generateMetadata({
  params,
}: LinkAnalyticsPageProps): Promise<Metadata> {
  const { shortCode } = await params;
  const decodedShortCode = decodeURIComponent(shortCode);
  return {
    title: `/${decodedShortCode} Analytics`,
    description: `Inspect total clicks, unique visitors, daily traffic, and top referrers for /${decodedShortCode}.`,
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function LinkAnalyticsPage({
  params,
}: LinkAnalyticsPageProps) {
  const { shortCode } = await params;
  return <LinkAnalyticsClient shortCode={decodeURIComponent(shortCode)} />;
}
