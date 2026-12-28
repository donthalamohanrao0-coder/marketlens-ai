"use client";
import Link from "next/link";
import type { Report } from "@/lib/reports/consolidate";
import { AGENT_META, SEVERITIES } from "@/lib/schemas";
import { Cites, List, Titled, levelTone } from "../common";
import { Badge, Card } from "../ui";
import { Matrix } from "./opportunities";
import { SeverityChart } from "../charts";

export function Overview({ report, print = false }: { report: Report; print?: boolean }) {
  const { agents, summary, recommendations } = report;
  const biz = agents["business-analyst"]?.data;
  const competitors = agents["competitor-researcher"]?.data.competitors;
  const seo = agents["seo-analyst"]?.data;
  const to = (s: string) => `/reports/${report.reportId}/${s}`;
  const more = (s: string) => (print ? null : <Link className="no-print text-xs text-accent" href={to(s)}>View all →</Link>);
  const kpis: [string, number | string, string][] = [
    ["Competitors identified", competitors?.length ?? "n/a", "competitors"],
    ["Unique sources", report.sources.length, "sources"],
    ["SEO issues identified", seo?.issues.length ?? "n/a", "seo"],
    ["High-impact opportunities", recommendations.filter((r) => r.impact === "High").length, "opportunities"],
    ["Recommended actions", recommendations.length, "plan"],
    ["Agents completed", `${report.coverage.completed.length}/${report.coverage.total}`, "sources"],
  ];
  const order = { High: 0, Medium: 1, Low: 2 };
  const top = [...recommendations].sort((a, b) => order[a.priority] - order[b.priority] || order[a.impact] - order[b.impact]).slice(0, 5);
  const month = recommendations.filter((r) => (summary?.roadmap.day30.length ? summary.roadmap.day30.includes(r.id) : r.horizon === 30)).slice(0, 5);

  return (
    <div className="space-y-4">
      <Card className="border-l-4 border-l-accent">
        <p className="text-xs font-semibold tracking-wider text-accent uppercase">Executive summary</p>
        <p className="mt-2 max-w-4xl text-lg leading-relaxed">{summary?.executiveSummary ?? biz?.overview.summary ?? "The executive summary is written after all research has been validated."}</p>
        <dl className="mt-4 grid gap-3 border-t border-line pt-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
          {[["Category", biz?.overview.category], ["Target geography", report.input.market], ["Business model", biz?.overview.businessModel], ["Research coverage", `${report.coverage.completed.length} of ${report.coverage.total} areas`]].map(([k, v]) => (
            <div key={k}><dt className="text-muted">{k}</dt><dd className="font-medium">{v || "Unavailable"}</dd></div>
          ))}
        </dl>
      </Card>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {kpis.map(([label, value, s]) => (
          <Link key={label} href={print ? "#" : to(s)} className="card rounded-lg border border-line bg-surface p-4 hover:border-accent">
            <p className="text-3xl font-semibold tracking-tight">{value}</p>
            <p className="mt-1 text-xs text-muted">{label}</p>
          </Link>
        ))}
      </div>

      {report.coverage.missing.length > 0 && <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">Missing research: {report.coverage.missing.map((a) => AGENT_META[a].label).join(", ")}.</p>}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Top business insights"><Titled items={summary?.topInsights ?? biz?.keyInsights ?? []} /></Card>
        <Card title="Key strengths" action={more("swot")}><Titled items={(biz?.swot.strengths ?? []).map((x) => ({ title: x.title, description: x.explanation, sourceIds: x.sourceIds }))} /></Card>
        <Card title="Major weaknesses" action={more("swot")}><Titled items={summary?.criticalWeaknesses.length ? summary.criticalWeaknesses : (biz?.swot.weaknesses ?? []).map((x) => ({ title: x.title, description: x.explanation, sourceIds: x.sourceIds }))} /></Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3" title="Priority recommendations" action={more("opportunities")}>
          <ol className="divide-y divide-line">
            {top.map((r, i) => (
              <li key={r.id} className="keep flex gap-3 py-2.5">
                <span className="text-sm text-muted">{i + 1}</span>
                <div className="min-w-0 flex-1"><p className="text-sm font-medium">{r.title}</p><p className="text-sm text-muted">{r.description}<Cites ids={r.sourceIds} /></p></div>
                <span><Badge tone={levelTone(r.priority)}>{r.priority}</Badge></span>
              </li>
            ))}
          </ol>
        </Card>
        <Card className="lg:col-span-2" title="Impact versus effort"><Matrix items={recommendations} compact /></Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Competitor snapshot" action={more("competitors")}>
          <List empty="Competitor research unavailable." items={(competitors ?? []).slice(0, 5).map((c) => <span key={c.name}><b className="font-medium">{c.name}</b> <Badge>{c.type}</Badge> <span className="text-muted">{c.coreOffering}</span><Cites ids={c.sourceIds} /></span>)} />
        </Card>
        <Card title="SEO audit summary" action={more("seo")}>
          {seo ? <SeverityChart data={SEVERITIES.map((s) => ({ name: s, count: seo.issues.filter((i) => i.severity === s).length }))} print={print} /> : <p className="text-sm text-muted">SEO research unavailable.</p>}
        </Card>
        <Card title="First 30 days" action={more("plan")}><List items={month.map((r) => <span key={r.id}>{r.title} <span className="text-muted">— {r.owner}</span></span>)} /></Card>
      </div>
    </div>
  );
}
