"use client";
import { useState } from "react";
import type { Report } from "@/lib/reports/consolidate";
import { AGENTS, AGENT_META, type AgentName } from "@/lib/schemas";
import { walkSourceIds } from "@/lib/reports/walk";
import { Filter } from "../common";
import { Badge, Card } from "../ui";
import { domainOf } from "@/lib/utilities/url";

export function Sources({ report, print = false }: { report: Report; print?: boolean }) {
  const [q, setQ] = useState("");
  const [agent, setAgent] = useState("all");
  const [type, setType] = useState("all");
  const used = (ids: string[]) => {
    const titles: string[] = [];
    for (const f of report.findings) if (f.sourceIds.some((i) => ids.includes(i))) titles.push(f.title);
    return titles;
  };
  const cited = new Set<string>();
  walkSourceIds(report.agents, (ids) => ids.forEach((i) => cited.add(i)));
  const label = (a: AgentName) => AGENT_META[a].label;
  const shown = report.sources.filter((s) =>
    (agent === "all" || s.agents.some((a) => label(a) === agent)) && (type === "all" || s.sourceType === type) &&
    `${s.title} ${s.url} ${s.summary}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-center gap-3">
        <input className="field !w-64" placeholder="Search sources" aria-label="Search sources" value={q} onChange={(e) => setQ(e.target.value)} />
        <Filter label="Agent" value={agent} options={AGENTS.map(label)} onChange={setAgent} />
        <Filter label="Type" value={type} options={[...new Set(report.sources.map((s) => s.sourceType))]} onChange={setType} />
        <span className="text-sm text-muted">{shown.length} of {report.sources.length} unique sources</span>
      </div>
      <div className="flex flex-wrap gap-2">{AGENTS.map((a) => <Badge key={a}>{label(a)}: {report.sources.filter((s) => s.agents.includes(a)).length}</Badge>)}</div>
      <Card>
        {!shown.length && <p className="text-sm text-muted">No sources match.</p>}
        <ol className="divide-y divide-line">
          {shown.map((s) => (
            <li key={s.id} id={print ? `src-${s.id}` : s.id} className="keep scroll-mt-20 py-3 text-sm target:bg-accent-soft">
              <p className="font-medium">[{report.sources.indexOf(s) + 1}] {s.title} <Badge>{s.sourceType}</Badge></p>
              <a className="break-all text-accent" href={s.url} target="_blank" rel="noreferrer">{s.url} ↗</a>
              <p className="text-muted">{s.summary}</p>
              <p className="text-xs text-muted">{domainOf(s.url)} · {s.publisher} · accessed {s.accessDate.slice(0, 10)} · {s.agents.map(label).join(", ")}</p>
              {used([s.id]).length > 0 && <p className="text-xs">Related findings: {used([s.id]).join("; ")}</p>}
              {!cited.has(s.id) && <p className="text-xs text-muted">Consulted; not cited by a specific item.</p>}
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}
