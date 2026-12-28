"use client";
import { useState } from "react";
import type { Report } from "@/lib/reports/consolidate";
import { Cites, CopyButton, Filter, List, Titled, Level, Unavailable } from "../common";
import { Card } from "../ui";

const LEVELS = ["High", "Medium", "Low"] as const;
type Strategy = NonNullable<Report["agents"]["marketing-strategist"]>["data"]["channels"][number];

export function Marketing({ report, print = false }: { report: Report; print?: boolean }) {
  const [priority, setPriority] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const d = report.agents["marketing-strategist"]?.data;
  if (!d) return <Unavailable what="Marketing strategy" />;
  const keep = (s: Strategy) => (priority === "all" || s.priority === priority) && (difficulty === "all" || s.difficulty === difficulty);

  const strategies = (title: string, items: Strategy[]) => (
    <Card title={title}>
      <div className="grid gap-3 lg:grid-cols-2">
        {items.filter(keep).map((s) => (
          <div key={s.name} className="card rounded-md border border-line p-3 text-sm">
            <div className="flex justify-between gap-2"><p className="font-semibold">{s.name}</p><CopyButton text={`${s.name}\nObjective: ${s.objective}\nAudience: ${s.audience}\nSteps:\n- ${s.steps.join("\n- ")}\nMeasure: ${s.measurement}`} /></div>
            <p>{s.objective}</p><p className="text-muted">For {s.audience}</p>
            <div className="my-2 flex flex-wrap gap-1"><Level label="Priority" value={s.priority} /><Level label="Impact" value={s.impact} /><Level label="Effort" value={s.difficulty} /></div>
            <details open={print}><summary className="no-print cursor-pointer text-accent">How to execute</summary>
              <div className="mt-2 space-y-1"><List items={s.steps} /><p><b className="font-medium">Resources:</b> {s.resources.join(", ") || "Not specified"}</p><p><b className="font-medium">Measure:</b> {s.measurement}</p></div>
            </details>
          </div>
        ))}
      </div>
      {!items.filter(keep).length && <p className="text-sm text-muted">Nothing matches these filters.</p>}
    </Card>
  );
  const ideas = (title: string, items: { key: string; heading: string; body: string }[]) => (
    <Card title={title}>
      <ul className="divide-y divide-line">{items.map((x) => <li key={x.key} className="keep flex justify-between gap-2 py-2 text-sm"><div><p className="font-medium">{x.heading}</p><p className="text-muted">{x.body}</p></div><CopyButton text={`${x.heading}\n${x.body}`} /></li>)}</ul>
    </Card>
  );

  return (
    <div className="space-y-4">
      <Card title="Strategy overview"><p>{d.overview}</p><p className="mt-2 text-sm text-muted">{d.positioning}</p></Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Observed marketing activity"><Titled items={d.observations} /></Card>
        <Card title="AI automation opportunities"><Titled items={d.automations.map((a) => ({ title: a.title, description: `${a.description} Addresses: ${a.problem}` }))} /></Card>
      </div>
      <p className="text-xs text-muted">Everything below is a recommendation, not observed activity.</p>
      <div className="no-print flex flex-wrap gap-4"><Filter label="Priority" value={priority} options={LEVELS} onChange={setPriority} /><Filter label="Effort" value={difficulty} options={LEVELS} onChange={setDifficulty} /></div>
      {strategies("Recommended acquisition channels", d.channels)}
      <Card title="Customer acquisition funnel">
        <ol className="space-y-2">{d.funnel.map((f, i) => (
          <li key={f.stage} className="keep mx-auto rounded-md border border-line bg-accent-soft/50 p-3 text-sm" style={{ width: `${100 - i * 8}%` }}>
            <b>{f.stage}</b> — {f.goal}<p className="text-muted">{f.tactics.join(" · ")}</p><p className="text-xs text-muted">KPIs: {f.kpis.join(", ")}</p>
          </li>
        ))}</ol>
      </Card>
      {strategies("Campaign ideas", d.campaigns)}
      {strategies("Landing page and conversion improvements", d.landingPage)}
      <div className="grid gap-4 lg:grid-cols-2">
        {ideas("Social content ideas", d.socialIdeas.map((s) => ({ key: s.title, heading: s.title, body: `${s.platform} · ${s.format} — ${s.hook}` })))}
        {ideas("Advertising concepts", d.adConcepts.map((a) => ({ key: a.title, heading: a.headline, body: `${a.body} (${a.channel}, ${a.audience})` })))}
        {ideas("Lead magnets", d.leadMagnets.map((l) => ({ key: l.title, heading: l.title, body: l.description })))}
        {ideas("Email campaigns", d.emailCampaigns.map((e) => ({ key: e.name, heading: `${e.name}: ${e.subject}`, body: `${e.purpose} · ${e.audience}` })))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="30-day marketing plan">{d.plan.map((p) => <div key={p.period} className="mb-3"><p className="text-sm font-semibold">{p.period}</p><List items={p.actions} /></div>)}</Card>
        <Card title="Suggested KPIs"><List items={d.kpis.map((k) => <span key={k.name}><b className="font-medium">{k.name}:</b> {k.definition}</span>)} />
          <p className="mt-3 text-sm text-muted">Evidence<Cites ids={d.observations.flatMap((o) => o.sourceIds)} /></p></Card>
      </div>
    </div>
  );
}
