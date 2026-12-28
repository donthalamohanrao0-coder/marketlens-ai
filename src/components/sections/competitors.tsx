"use client";
import { useState } from "react";
import type { Report } from "@/lib/reports/consolidate";
import { Cites, Filter, List, Titled, Unavailable } from "../common";
import { Badge, Card } from "../ui";
import { PositioningChart } from "../charts";

const MARK = { yes: ["● Yes", "text-green-700"], partial: ["◐ Partial", "text-amber-700"], no: ["○ No", "text-muted"], unknown: ["— Unknown", "text-slate-400"] } as const;

export function Competitors({ report, print = false }: { report: Report; print?: boolean }) {
  const [type, setType] = useState("all");
  const [q, setQ] = useState("");
  const d = report.agents["competitor-researcher"]?.data;
  if (!d) return <Unavailable what="Competitor research" />;
  const list = d.competitors.filter((c) => (type === "all" || c.type === type) && `${c.name} ${c.description} ${c.coreOffering} ${c.keyFeatures.join(" ")}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-center gap-3">
        <input className="field !w-64" placeholder="Search competitors or features" aria-label="Search competitors" value={q} onChange={(e) => setQ(e.target.value)} />
        <Filter label="Type" value={type} options={["direct", "indirect"]} onChange={setType} />
        <span className="text-sm text-muted">{list.length} of {d.competitors.length}</span>
      </div>
      <Card title="Comparison">
        <div className="scroll-x overflow-x-auto">
          <table className="table">
            <thead><tr><th>Company</th><th>Type</th><th>Core offering</th><th>Target customers</th><th>Public pricing</th><th>Positioning</th></tr></thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.name}>
                  <td className="font-medium"><a href={c.website} target="_blank" rel="noreferrer" className="hover:text-accent">{c.name} ↗</a><Cites ids={c.sourceIds} /></td>
                  <td><Badge tone={c.type === "direct" ? "accent" : "neutral"}>{c.type}</Badge></td>
                  <td>{c.coreOffering}</td><td>{c.targetCustomers ?? "Unavailable"}</td><td>{c.pricingSummary ?? "Unavailable"}</td><td>{c.positioning ?? "Unavailable"}</td>
                </tr>
              ))}
              {!list.length && <tr><td colSpan={6} className="text-muted">No competitor matches these filters.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
      <div className="grid gap-4 md:grid-cols-2">
        {list.map((c) => (
          <Card key={c.name} title={c.name} action={<a className="text-xs text-accent" href={c.website} target="_blank" rel="noreferrer">Official website ↗</a>}>
            <p className="text-sm text-muted">{c.description}<Cites ids={c.sourceIds} /></p>
            <details className="mt-2" open={print}>
              <summary className="no-print cursor-pointer text-sm font-medium text-accent">Details</summary>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div><p className="mb-1 text-xs font-semibold text-muted uppercase">Strengths</p><List items={c.strengths} /></div>
                <div><p className="mb-1 text-xs font-semibold text-muted uppercase">Weaknesses</p><List items={c.weaknesses} /></div>
                <div><p className="mb-1 text-xs font-semibold text-muted uppercase">Key features</p><List items={c.keyFeatures} /></div>
                <div><p className="mb-1 text-xs font-semibold text-muted uppercase">Differentiators</p><List items={c.differentiators} /></div>
                {c.customerFeedback.length > 0 && <div className="sm:col-span-2"><p className="mb-1 text-xs font-semibold text-muted uppercase">Customer feedback</p><List items={c.customerFeedback.map((f, i) => <span key={i}>{f.summary}<Cites ids={f.sourceIds} /></span>)} /></div>}
              </div>
            </details>
          </Card>
        ))}
      </div>
      <Card title="Feature comparison">
        {d.featureMatrix.features.length ? (
          <div className="scroll-x overflow-x-auto">
            <table className="table">
              <thead><tr><th>Company</th>{d.featureMatrix.features.map((f) => <th key={f}>{f}</th>)}</tr></thead>
              <tbody>{d.featureMatrix.rows.map((r) => (
                <tr key={r.company} className={r.isTarget ? "bg-accent-soft" : ""}>
                  <td className="font-medium">{r.company}</td>
                  {d.featureMatrix.features.map((f) => { const [label, cls] = MARK[r.values[f] ?? "unknown"]; return <td key={f} className={`${cls} whitespace-nowrap`}>{label}</td>; })}
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <p className="text-sm text-muted">Not enough comparable feature data.</p>}
      </Card>
      {d.positioning && d.positioning.points.length >= 3 && (
        <Card title="Positioning (qualitative)">
          <PositioningChart {...d.positioning} print={print} />
          <p className="mt-2 text-xs text-muted"><b>Rubric:</b> {d.positioning.rubric}</p>
          <div className="scroll-x overflow-x-auto"><table className="table mt-3"><thead><tr><th>Company</th><th>{d.positioning.xAxis}</th><th>{d.positioning.yAxis}</th><th>Rationale</th></tr></thead>
            <tbody>{d.positioning.points.map((p) => <tr key={p.company}><td>{p.company}</td><td>{p.x}</td><td>{p.y}</td><td className="text-muted">{p.rationale}</td></tr>)}</tbody></table></div>
        </Card>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Competitive advantages"><List items={d.advantages} /></Card>
        <Card title="Competitive disadvantages"><List items={d.disadvantages} /></Card>
        <Card title="Market gaps"><Titled items={d.marketGaps} /></Card>
        <Card title="Underserved segments"><List items={d.underservedSegments} /></Card>
        <Card title="Differentiation opportunities"><List items={d.differentiationOpportunities} /></Card>
        <Card title="Positioning recommendations"><List items={d.positioningRecommendations} /></Card>
      </div>
    </div>
  );
}
