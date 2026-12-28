"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { activity, ReportListItem } from "@/lib/reports/store";
import { AGENTS, AGENT_META } from "@/lib/schemas";
import { PageTitle } from "./common";
import { Badge, Button, Card, type Tone } from "./ui";

type Data = { reports: ReportListItem[]; current: ReturnType<typeof activity> };
const STATES: Record<string, [Tone, string]> = {
  pending: ["neutral", "Pending"], dispatched: ["accent", "Dispatched"], output_received: ["accent", "Output received"],
  validating: ["warn", "Validating"], completed: ["good", "Completed"], partial: ["warn", "Partial"], failed: ["bad", "Failed"],
};
const time = (t: string | null) => (t ? new Date(t).toLocaleTimeString() : "Not recorded");

export function ResearchActivity() {
  const [data, setData] = useState<Data | null>(null);
  const [selected, setSelected] = useState("");
  const [offline, setOffline] = useState(false);
  const [output, setOutput] = useState<{ agent: string; text: string } | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>, live = true;
    const poll = async () => {
      let next = 2500;
      try {
        const d: Data = await (await fetch(`/api/activity?report=${selected}`, { cache: "no-store" })).json();
        if (!live) return;
        setData(d); setOffline(false);
        // Poll fast while research is active; otherwise check now and then for a new request.
        if (d.current && ["completed", "partial", "failed"].includes(d.current.state)) next = 6000;
      } catch { setOffline(true); }
      if (live) timer = setTimeout(poll, next);
    };
    poll();
    return () => { live = false; clearTimeout(timer); };
  }, [selected]);

  const view = async (id: string, agent: string) => {
    const res = await fetch(`/api/reports/${id}/outputs/${agent}`, { cache: "no-store" });
    setOutput({ agent, text: JSON.stringify(await res.json(), null, 2) });
  };
  const c = data?.current;
  const done = c?.agents.filter((a) => a.state === "completed" || a.state === "partial").length ?? 0;
  const received = c?.agents.filter((a) => a.hasOutput).length ?? 0;

  return (
    <>
      <PageTitle title="Research Activity" sub="Live view of recorded events and files in the research workspace.">
        {data && data.reports.length > 0 && (
          <select aria-label="Research run" className="field !w-72" value={c?.reportId ?? ""} onChange={(e) => { setSelected(e.target.value); setOutput(null); }}>
            {data.reports.map((r) => <option key={r.reportId} value={r.reportId}>{r.businessName}{r.isDemo ? " (demo)" : ""} · {r.researchDate.slice(0, 16).replace("T", " ")}</option>)}
          </select>
        )}
      </PageTitle>
      {offline && <p className="mb-3 rounded-md bg-red-50 p-3 text-sm text-bad">Cannot reach the local server. Retrying…</p>}
      {!data ? <p className="text-sm text-muted">Loading…</p> : !c ? (
        <Card className="py-10 text-center"><p className="font-semibold">No research runs yet</p><p className="text-sm text-muted">Start one from <Link className="text-accent" href="/new">New Analysis</Link>.</p></Card>
      ) : (
        <div className="space-y-4">
          {c.isDemo && <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">Demo report — fictional sample data. No agents were run for this one.</p>}
          <Card>
            <div className="flex flex-wrap justify-between gap-2 text-sm">
              <p><b>{c.input.url}</b> · {c.input.objective ?? "Complete business analysis"}</p>
              <p data-testid="progress">{done} of {AGENTS.length} research sections completed{received > done ? ` · ${received} output files received` : ""}.</p>
            </div>
            <div className="mt-2 h-2 rounded bg-slate-100"><div className="h-2 rounded bg-accent transition-all" style={{ width: `${(done / AGENTS.length) * 100}%` }} /></div>
          </Card>
          <Card title="Orchestration">
            <div className="mx-auto w-fit rounded-md bg-ink px-4 py-2 text-center text-sm text-white">Research Director<span className="block text-xs text-slate-300">Main Claude Code session · {c.state}{c.hasSummary ? " · summary written" : ""}</span></div>
            <div className="mx-auto h-4 w-px bg-line" />
            <div className="grid gap-2 border-t border-line pt-3 sm:grid-cols-5">
              {c.agents.map((a) => (
                <div key={a.agent} className="rounded-md border border-line p-2 text-center text-xs"><p className="mb-1 font-medium">{AGENT_META[a.agent].label}</p><Badge tone={STATES[a.state][0]}>{STATES[a.state][1]}</Badge></div>
              ))}
            </div>
          </Card>
          <div className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
            {c.agents.map((a) => (
              <Card key={a.agent} title={AGENT_META[a.agent].label} action={<Badge tone={STATES[a.state][0]}>{STATES[a.state][1]}</Badge>}>
                <p className="text-sm text-muted">{AGENT_META[a.agent].role} — {AGENT_META[a.agent].task}</p>
                <dl className="mt-3 grid grid-cols-2 gap-y-1 text-sm">
                  <dt className="text-muted">Dispatched</dt><dd>{time(a.dispatchedAt)}</dd>
                  <dt className="text-muted">Output received</dt><dd>{time(a.outputReceivedAt)}</dd>
                  <dt className="text-muted">Completed</dt><dd>{time(a.completedAt)}</dd>
                  <dt className="text-muted">Output file</dt><dd>{a.hasOutput ? AGENT_META[a.agent].file : "Not yet"}</dd>
                  <dt className="text-muted">Sources</dt><dd>{a.sources ?? "—"}</dd>
                  <dt className="text-muted">Validation</dt><dd>{a.validation === "valid" ? "✓ Valid" : a.validation === "invalid" ? "✕ Invalid" : "Not run"}</dd>
                </dl>
                {a.errors.length > 0 && <p className="mt-2 text-xs break-words text-bad">{a.errors.join("; ")}</p>}
                <Button className="mt-3" disabled={!a.hasOutput} onClick={() => view(c.reportId, a.agent)}>View output</Button>
              </Card>
            ))}
          </div>
          {output && (
            <Card title={`Output: ${output.agent}`} action={<Button onClick={() => setOutput(null)}>Close</Button>}>
              <pre className="max-h-96 overflow-auto rounded-md bg-bg p-3 text-xs">{output.text}</pre>
            </Card>
          )}
          <div className="flex flex-wrap items-start justify-between gap-4">
            <Card title="Recorded events" className="flex-1"><ul className="max-h-48 overflow-auto text-sm">{[...c.events].reverse().map((e, i) => <li key={i}><span className="text-muted">{time(e.at)}</span> {e.message}</li>)}</ul></Card>
            <Link className="text-sm text-accent" href={`/reports/${c.reportId}/overview`}>Open report →</Link>
          </div>
          <p className="text-xs text-muted">This page shows only what was written to disk. For detailed Claude Code execution (tool calls and sub-agent transcripts), use the Claude Code view or a VS Code visualization extension such as Pixel Agents or Agent Flow.</p>
        </div>
      )}
    </>
  );
}
