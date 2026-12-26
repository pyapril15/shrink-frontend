import type { Metadata } from "next";
import { LinkAnalyticsClient } from "@/components/link-analytics-client";

interface LinkAnalyticsPageProps {
  params: Promise<{ shortCode: string }>;
}

export async function generateMetadata({
  params,
}: LinkAnalyticsPageProps): Promise<Metadata> {
  const { shortCode } = await params;
  return {
    title: `/${decodeURIComponent(shortCode)} Analytics`,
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
