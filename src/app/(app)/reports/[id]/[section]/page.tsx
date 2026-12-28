import Link from "next/link";
import { notFound } from "next/navigation";
import { Download, Printer } from "lucide-react";
import { loadReport, readProgress } from "@/lib/reports/store";
import { AutoRefresh } from "@/components/auto-refresh";
import { SectionView } from "@/components/section-view";
import { Badge, buttonVariants } from "@/components/ui";
import { fmtDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
const TITLES: Record<string, string> = { overview: "Overview", business: "Business Analysis", competitors: "Competitor Intelligence", seo: "SEO Audit", marketing: "Marketing Strategy", pricing: "Pricing Intelligence", swot: "SWOT Analysis", opportunities: "Growth Opportunities", plan: "30 / 60 / 90-Day Action Plan", sources: "Sources" };

export default async function ReportPage({ params }: { params: Promise<{ id: string; section: string }> }) {
  const { id, section } = await params;
  const report = loadReport(id);
  if (!report || !Object.hasOwn(TITLES, section)) notFound();
  return (
    <>
      {report.status === "in_progress" && <AutoRefresh />}
      {report.isDemo && <p className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-900">Demo report — fictional sample data</p>}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
        <div>
          <p className="text-sm text-muted">
            <b className="font-medium text-ink">{report.businessName}</b> · <a className="hover:text-accent" href={report.website} target="_blank" rel="noreferrer">{report.website}</a> · {fmtDate(report.researchDate)}{" "}
            {report.status !== "completed" && <Badge tone="warn">{report.status === "partial" ? "Partial report" : "Research in progress"}</Badge>}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">{TITLES[section]}</h1>
        </div>
        <div className="flex gap-2">
          <Link className={buttonVariants({ variant: "primary" })} href={`/print/${id}`}><Printer size={15} /> Export PDF</Link>
          <a className={buttonVariants()} href={`/api/reports/${id}/download`}><Download size={15} /> Download JSON</a>
        </div>
      </div>
      <SectionView report={report} section={section} done={readProgress(id)} />
    </>
  );
}
