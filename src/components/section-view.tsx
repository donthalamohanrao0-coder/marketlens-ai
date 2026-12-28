"use client";
import type { Report } from "@/lib/reports/consolidate";
import { SourceProvider } from "./common";
import { Business } from "./sections/business";
import { Competitors } from "./sections/competitors";
import { Marketing } from "./sections/marketing";
import { Opportunities } from "./sections/opportunities";
import { Overview } from "./sections/overview";
import { ActionPlan } from "./sections/plan";
import { Pricing } from "./sections/pricing";
import { Seo } from "./sections/seo";
import { Sources } from "./sections/sources";
import { Swot } from "./sections/swot";

const VIEWS = { overview: Overview, business: Business, competitors: Competitors, seo: Seo, marketing: Marketing, pricing: Pricing, swot: Swot, opportunities: Opportunities, sources: Sources };

export function SectionView({ report, section, done }: { report: Report; section: string; done: Record<string, string> }) {
  const View = VIEWS[section as keyof typeof VIEWS];
  return (
    <SourceProvider sources={report.sources} base={`/reports/${report.reportId}/sources`}>
      {section === "plan" ? <ActionPlan key={report.reportId} report={report} initialDone={done} /> : <View key={report.reportId} report={report} />}
    </SourceProvider>
  );
}
