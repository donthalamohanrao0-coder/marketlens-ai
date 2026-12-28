"use client";
import { useState } from "react";
import type { Report, ReportRecommendation } from "@/lib/reports/consolidate";
import { AGENT_META } from "@/lib/schemas";
import { Cites, Filter, Level, List } from "../common";
import { Card } from "../ui";

const L = ["High", "Medium", "Low"] as const;
const num = (items: ReportRecommendation[], r: ReportRecommendation) => items.indexOf(r) + 1;

export function Matrix({ items, compact = false }: { items: ReportRecommendation[]; compact?: boolean }) {
  return (
    <div>
      <div className="grid grid-cols-[auto_1fr_1fr_1fr] gap-1 text-xs">
        {L.map((impact) => (
          <div key={impact} className="contents">
            <div className="self-center pr-1 text-muted">{impact} impact</div>
            {(["Low", "Medium", "High"] as const).map((effort) => (
              <div key={effort} className={`flex min-h-16 flex-wrap content-start gap-1 rounded p-1.5 ${impact === "High" && effort === "Low" ? "bg-accent-soft" : "bg-bg"}`}>
                {items.filter((r) => r.impact === impact && r.effort === effort).map((r) =>
                  compact ? <span key={r.id} title={r.title} className="grid size-6 place-items-center rounded bg-accent text-[11px] text-white">{num(items, r)}</span>
                    : <a key={r.id} href={`#${r.id}`} className="block w-full rounded border border-line bg-surface px-1.5 py-1 hover:border-accent">{r.title}</a>)}
              </div>
            ))}
          </div>
        ))}
        <div />{["Low", "Medium", "High"].map((e) => <div key={e} className="text-center text-muted">{e} effort</div>)}
      </div>
      {compact && (
        <ol className="mt-3 space-y-0.5 text-xs text-muted">
          {items.map((r, i) => <li key={r.id}>{i + 1}. {r.title}</li>)}
        </ol>
      )}
    </div>
  );
}

export function Recs({ items, print = false }: { items: ReportRecommendation[]; print?: boolean }) {
  if (!items.length) return <p className="text-sm text-muted">No recommendations recorded.</p>;
  return (
    <ul className="grid gap-3 lg:grid-cols-2">
      {items.map((r) => (
        <li key={r.id} id={r.id} className="keep scroll-mt-20 rounded-md border border-line p-3 text-sm">
          <p className="font-semibold">{r.title}<Cites ids={r.sourceIds} /></p>
          <p className="text-muted"><b className="font-medium text-ink">Problem:</b> {r.problem}</p>
          <p><b className="font-medium">Solution:</b> {r.description}</p>
          <div className="my-2 flex flex-wrap gap-1"><Level label="Priority" value={r.priority} /><Level label="Impact" value={r.impact} /><Level label="Effort" value={r.effort} /></div>
          <p className="text-xs text-muted">Owner: {r.owner} · From: {AGENT_META[r.agent].label}</p>
          <details open={print} className="mt-1"><summary className="no-print cursor-pointer text-accent">Implementation steps</summary><List items={r.steps} /></details>
        </li>
      ))}
    </ul>
  );
}

const GROUPS: [string, (r: ReportRecommendation) => boolean][] = [
  ["Quick wins", (r) => r.effort === "Low" && r.impact !== "Low"],
  ["High-impact opportunities", (r) => r.impact === "High" && r.effort === "Medium"],
  ["Strategic investments", (r) => r.effort === "High"],
  ["Marketing improvements", (r) => r.category === "marketing"],
  ["Website improvements", (r) => r.category === "website"],
  ["Sales improvements", (r) => r.category === "sales"],
  ["Pricing and product", (r) => r.category === "pricing" || r.category === "product"],
  ["AI automation opportunities", (r) => r.category === "ai_automation"],
  ["Operational improvements", (r) => r.category === "operations"],
];

export function Opportunities({ report, print = false }: { report: Report; print?: boolean }) {
  const [group, setGroup] = useState("all");
  const items = report.recommendations;
  const match = GROUPS.find(([g]) => g === group)?.[1];
  const shown = match ? items.filter(match) : items;
  return (
    <div className="space-y-4">
      {report.summary && report.summary.topOpportunities.length > 0 && (
        <Card title="Top opportunities"><ol className="list-decimal space-y-1 pl-5 text-sm">{report.summary.topOpportunities.map((o) => <li key={o.title}><b className="font-medium">{o.title}</b> — {o.description}</li>)}</ol></Card>
      )}
      <Card title="Impact versus effort"><Matrix items={items} />
        <p className="mt-2 text-xs text-muted">Qualitative rubric — Impact: High affects acquisition, revenue or retention broadly. Effort: Low is under a week, Medium 1–4 weeks, High over a month.</p></Card>
      <Card title={`Opportunities (${shown.length})`} action={<Filter label="Group" value={group} options={GROUPS.filter(([, f]) => items.some(f)).map(([g]) => g)} onChange={setGroup} />}>
        <Recs items={shown} print={print} />
      </Card>
    </div>
  );
}
