"use client";
import { useState } from "react";
import type { Report, ReportRecommendation } from "@/lib/reports/consolidate";
import { Cites, Level } from "../common";
import { Card } from "../ui";

export function roadmap(report: Report) {
  const override = report.summary?.roadmap;
  const windowOf = (r: ReportRecommendation) => (override?.day30.includes(r.id) ? 30 : override?.day60.includes(r.id) ? 60 : override?.day90.includes(r.id) ? 90 : r.horizon);
  return ([[30, "First 30 days"], [60, "Days 31–60"], [90, "Days 61–90"]] as const).map(([w, label]) => ({ label, actions: report.recommendations.filter((r) => windowOf(r) === w) }));
}

export function ActionPlan({ report, initialDone, print = false }: { report: Report; initialDone: Record<string, string>; print?: boolean }) {
  const [done, setDone] = useState(initialDone);
  const [error, setError] = useState("");
  const total = report.recommendations.length;
  const finished = report.recommendations.filter((r) => done[r.id]).length;

  async function toggle(actionId: string, completed: boolean) {
    setError("");
    const previous = done;
    // Show the change at once; roll back if the server rejects it.
    setDone(completed ? { ...done, [actionId]: new Date().toISOString() } : Object.fromEntries(Object.entries(done).filter(([k]) => k !== actionId)));
    const res = await fetch(`/api/reports/${report.reportId}/progress`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ actionId, completed }) }).catch(() => null);
    if (res?.ok) setDone((await res.json()).done);
    else { setDone(previous); setError("Could not save that change. Is the local server still running?"); }
  }

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex justify-between text-sm"><b>Progress</b><span>{finished} of {total} actions complete</span></div>
        <div className="mt-2 h-2 rounded bg-slate-100" role="progressbar" aria-valuenow={finished} aria-valuemin={0} aria-valuemax={total}><div className="h-2 rounded bg-accent transition-all" style={{ width: `${total ? (finished / total) * 100 : 0}%` }} /></div>
        {error && <p className="mt-2 text-sm text-bad">{error}</p>}
      </Card>
      <div className="grid gap-4 xl:grid-cols-3 print:block">
        {roadmap(report).map((w) => (
          <Card key={w.label} title={`${w.label} (${w.actions.length})`} className="print:mb-3">
            {!w.actions.length && <p className="text-sm text-muted">No actions in this window.</p>}
            <ul className="space-y-2">
              {w.actions.map((r) => (
                <li key={r.id} className="keep rounded-md border border-line p-3 text-sm">
                  <label className="flex gap-2">
                    <input type="checkbox" className="mt-1 accent-accent" checked={!!done[r.id]} disabled={print} onChange={(e) => toggle(r.id, e.target.checked)} />
                    <span className={done[r.id] ? "font-medium text-muted line-through" : "font-medium"}>{r.title}</span>
                  </label>
                  <p className="text-muted">{r.description}<Cites ids={r.sourceIds} /></p>
                  <div className="my-1.5 flex flex-wrap gap-1"><Level label="Priority" value={r.priority} /><Level label="Effort" value={r.effort} /></div>
                  <dl className="text-xs text-muted">
                    <div>Category: {r.category.replace("_", " ")}</div><div>Owner: {r.owner}</div>
                    <div>Depends on: {r.dependencies.map((d) => report.recommendations.find((x) => x.id === d)?.title ?? d).join(", ") || "Nothing"}</div>
                    <div>Success: {r.successMeasure}</div><div>Status: {done[r.id] ? `Completed ${done[r.id].slice(0, 10)}` : "Open"}</div>
                  </dl>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  );
}
