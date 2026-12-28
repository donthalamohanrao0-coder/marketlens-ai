"use client";
import { useState } from "react";
import type { Report } from "@/lib/reports/consolidate";
import { SEVERITIES } from "@/lib/schemas";
import { CopyButton, Cites, Filter, List, Unavailable, levelTone } from "../common";
import { Badge, Card } from "../ui";
import { SeverityChart } from "../charts";

export function Seo({ report, print = false }: { report: Report; print?: boolean }) {
  const [sev, setSev] = useState("all");
  const d = report.agents["seo-analyst"]?.data;
  if (!d) return <Unavailable what="SEO audit" />;
  const count = (s: string) => d.checks.filter((c) => c.status === s).length;
  const assessed = count("passed") + count("failed");
  const issues = SEVERITIES.flatMap((s) => d.issues.filter((i) => i.severity === s)).filter((i) => sev === "all" || i.severity === sev);
  const statusBadge = { passed: <Badge tone="good">✓ Passed</Badge>, failed: <Badge tone="bad">✕ Failed</Badge>, not_assessed: <Badge>Not assessed</Badge> };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {[["Assessed checks", assessed], ["Passed", count("passed")], ["Failed", count("failed")], ["Not assessed", count("not_assessed")], ["Checklist pass rate", assessed ? `${Math.round((count("passed") / assessed) * 100)}%` : "n/a"]].map(([k, v]) => (
          <Card key={k}><p className="text-2xl font-semibold">{v}</p><p className="text-xs text-muted">{k}</p></Card>
        ))}
      </div>
      <p className="text-xs text-muted">Pass rate = passed ÷ assessed checks only ({assessed} of {d.checks.length}). It is not a search ranking or performance score.</p>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Issues by severity"><SeverityChart data={SEVERITIES.map((s) => ({ name: s, count: d.issues.filter((i) => i.severity === s).length }))} print={print} /></Card>
        <Card className="lg:col-span-2" title="Audit checklist">
          <div className="scroll-x overflow-x-auto"><table className="table"><tbody>{d.checks.map((c) => <tr key={c.id}><td className="text-muted">{c.category}</td><td className="font-medium">{c.name}</td><td>{statusBadge[c.status]}</td><td className="text-muted">{c.note}<Cites ids={c.sourceIds} /></td></tr>)}</tbody></table></div>
        </Card>
      </div>
      <Card title={`Issues (${issues.length})`} action={<Filter label="Severity" value={sev} options={SEVERITIES} onChange={setSev} />}>
        {!issues.length && <p className="text-sm text-muted">No issues at this severity.</p>}
        {issues.map((i) => (
          <details key={i.id} open={print} className="card border-b border-line py-2.5 last:border-0">
            <summary className="flex cursor-pointer items-center gap-2 text-sm font-medium"><Badge tone={levelTone(i.severity)}>{i.severity}</Badge>{i.title}</summary>
            <dl className="mt-2 grid gap-2 text-sm md:grid-cols-2">
              {[["Description", i.description], ["Evidence", i.evidence], ["Business impact", i.businessImpact], ["Recommended solution", i.solution], ["Effort", i.effort]].map(([k, v]) => <div key={k}><dt className="text-xs font-semibold text-muted uppercase">{k}</dt><dd>{v}</dd></div>)}
              <div><dt className="text-xs font-semibold text-muted uppercase">Source</dt><dd><a className="break-all text-accent" href={i.sourceUrl} target="_blank" rel="noreferrer">{i.sourceUrl}</a></dd></div>
            </dl>
          </details>
        ))}
      </Card>
      <Card title="Keyword opportunities">
        <div className="scroll-x overflow-x-auto"><table className="table"><thead><tr><th>Keyword</th><th>Intent</th><th>Priority</th><th>Why</th></tr></thead>
          <tbody>{d.keywords.map((k) => <tr key={k.keyword}><td className="font-medium">{k.keyword}</td><td>{k.intent}</td><td>{k.priority}</td><td className="text-muted">{k.rationale}</td></tr>)}</tbody></table></div>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Suggested homepage metadata">
          {[["Title", d.suggestedTitle], ["Meta description", d.suggestedMetaDescription]].map(([k, v]) => (
            <div key={k} className="mb-3"><p className="text-xs font-semibold text-muted uppercase">{k}</p><div className="flex items-start justify-between gap-2"><p className="text-sm">{v ?? "Unavailable"}</p>{v && <CopyButton text={v} />}</div></div>
          ))}
          <p className="mb-1 text-xs font-semibold text-muted uppercase">Recommended content structure</p><List items={d.contentStructure} />
        </Card>
        <Card title="Content gaps and blog topics">
          <List items={d.contentGaps} />
          <p className="mt-3 mb-1 text-xs font-semibold text-muted uppercase">Blog topics</p>
          <List items={d.blogTopics.map((b) => <span key={b.title}>{b.title} <span className="text-muted">({b.targetKeyword})</span></span>)} />
        </Card>
      </div>
      <Card title="30-day SEO roadmap"><div className="grid gap-4 md:grid-cols-4">{d.plan.map((p) => <div key={p.period}><p className="mb-1 text-sm font-semibold">{p.period}</p><List items={p.actions} /></div>)}</div></Card>
    </div>
  );
}
