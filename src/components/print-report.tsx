"use client";
import Link from "next/link";
import { useEffect } from "react";
import type { Report } from "@/lib/reports/consolidate";
import { AGENT_META } from "@/lib/schemas";
import { cn, fmtDate } from "@/lib/utils";
import { List, SourceProvider } from "./common";
import { Business } from "./sections/business";
import { Competitors } from "./sections/competitors";
import { Marketing } from "./sections/marketing";
import { Opportunities } from "./sections/opportunities";
import { ActionPlan } from "./sections/plan";
import { Pricing } from "./sections/pricing";
import { Seo } from "./sections/seo";
import { Sources } from "./sections/sources";
import { Swot } from "./sections/swot";
import { Button, Card, buttonVariants } from "./ui";

// Business information, competitors onwards and sources begin on a fresh page.
const STARTS_PAGE = new Set([0, 2, 3, 4, 5, 6, 7, 9, 11]);

export function PrintReport({ report, done }: { report: Report; done: Record<string, string> }) {
  // The browser uses the document title as the suggested PDF file name.
  useEffect(() => { document.title = `MarketLens AI - ${report.businessName} - ${report.researchDate.slice(0, 10)}`; }, [report]);
  const biz = report.agents["business-analyst"]?.data;
  const s = report.summary;
  const parts: [string, React.ReactNode][] = [
    ["Business information", (
      <Card key="info"><dl className="grid grid-cols-2 gap-3 text-sm">
        {[["Business", report.businessName], ["Website", report.website], ["Target market", report.input.market], ["Industry", report.input.industry ?? biz?.overview.industry], ["Objective", report.input.objective], ["Report ID", report.reportId]].map(([k, v]) => <div key={k}><dt className="text-muted">{k}</dt><dd className="break-all">{v ?? "Unavailable"}</dd></div>)}
      </dl></Card>)],
    ["Executive summary", (
      <div key="exec" className="space-y-3">
        <Card><p>{s?.executiveSummary ?? "No executive summary was produced for this report."}</p></Card>
        {s && <Card title="Key insights"><List items={s.topInsights.map((x) => <span key={x.title}><b>{x.title}.</b> {x.description}</span>)} /></Card>}
        {s && <Card title="Recommended next actions"><List items={s.nextActions} /></Card>}
      </div>)],
    ["Business analysis", <Business key="b" report={report} print />],
    ["Competitor analysis", <Competitors key="c" report={report} print />],
    ["SEO audit", <Seo key="s" report={report} print />],
    ["Marketing strategy", <Marketing key="m" report={report} print />],
    ["Pricing intelligence", <Pricing key="p" report={report} print />],
    ["SWOT analysis", <Swot key="w" report={report} />],
    ["Growth opportunities", <Opportunities key="g" report={report} print />],
    ["30 / 60 / 90-day action plan", <ActionPlan key="a" report={report} initialDone={done} print />],
    ["Research methodology", (
      <Card key="method"><p className="text-sm">Five Claude Code subagents ({Object.values(AGENT_META).map((a) => a.label).join(", ")}) research independently from public web pages. Each output is validated against a schema; the main Claude Code session synthesizes the valid results. Levels such as impact and effort are qualitative judgements, not measurements.{report.isDemo && " This demo was seeded from fictional data; no agents were run."}</p></Card>)],
    ["Sources and limitations", (
      <div key="src" className="space-y-3">
        <Card title="Limitations"><List items={[...report.coverage.missing.map((a) => `${AGENT_META[a].label}: section unavailable.`), ...new Set(report.limitations.map((l) => l.text))]} /></Card>
        {s && s.conflicts.length > 0 && <Card title="Conflicting findings"><List items={s.conflicts.map((c) => `${c.topic}: ${c.description} Resolution: ${c.resolution}`)} /></Card>}
        <Sources report={report} print />
      </div>)],
  ];

  return (
    <SourceProvider sources={report.sources} base={null}>
      <div className="no-print sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3">
        <Link className={buttonVariants()} href={`/reports/${report.reportId}/overview`}>← Back to report</Link>
        <p className="hidden text-sm text-muted sm:block">In the print dialog choose “Save as PDF”, paper A4, and enable background graphics.</p>
        <Button variant="primary" onClick={() => window.print()}>Print / Save as PDF</Button>
      </div>
      <div className="mx-auto max-w-[190mm] bg-surface px-6 py-8 print:max-w-none print:p-0">
        <div className="flex min-h-[240mm] flex-col justify-between">
          <p className="font-semibold">MarketLens <span className="text-accent">AI</span></p>
          <div>
            <p className="text-sm font-semibold tracking-widest text-accent uppercase">Business intelligence report</p>
            <h1 className="mt-2 text-5xl font-semibold tracking-tight">{report.businessName}</h1>
            <p className="mt-3 text-muted">{report.website}<br />Research date: {fmtDate(report.researchDate)}</p>
            {report.isDemo && <p className="mt-4 inline-block border border-amber-400 bg-amber-50 px-3 py-1 font-medium text-amber-900">Demo report — fictional sample data</p>}
            {report.status !== "completed" && <p className="mt-4 text-amber-800">Partial report: some sections are unavailable.</p>}
          </div>
          <p className="text-sm text-muted">Build with Mohan</p>
        </div>
        {parts.map(([title, body], i) => (
          <section key={title} className={cn("mt-10", STARTS_PAGE.has(i) ? "page-break print:mt-0" : "print:mt-6")}>
            <h2 className="mb-3 border-b-2 border-ink pb-1 text-xl font-semibold">{i + 1}. {title}</h2>
            {body}
          </section>
        ))}
        <p className="mt-6 border-t border-line pt-2 text-xs text-muted">MarketLens AI · Build with Mohan · {report.businessName} · {fmtDate(report.researchDate)}{report.isDemo && " · Demo, fictional data"}</p>
      </div>
    </SourceProvider>
  );
}
