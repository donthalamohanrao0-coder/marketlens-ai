import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { AGENTS, AGENT_META, InputFile, StatusFile, type AgentName, type AgentOutputs } from "../schemas";
import { isReportId } from "../utilities/id";
import { consolidate, type Report } from "./consolidate";
import { examplesDir, isDemoDir, progressDir, readJson, reportDir, reportsDir, writeJsonAtomic } from "./paths";
import { readAgentOutput, readSummary } from "./validate";

export function readInput(dir: string): InputFile | null {
  const r = readJson(path.join(dir, "input.json"));
  const p = r.ok ? InputFile.safeParse(r.value) : null;
  return p?.success && p.data.reportId === path.basename(dir) ? p.data : null;
}

export function readStatus(dir: string): StatusFile | null {
  const r = readJson(path.join(dir, "status.json"));
  const p = r.ok ? StatusFile.safeParse(r.value) : null;
  return p?.success ? p.data : null;
}

export function readOutputs(dir: string, id: string): AgentOutputs {
  const outputs: Record<string, unknown> = {};
  for (const agent of AGENTS) {
    const v = readAgentOutput(dir, agent, id);
    if (v.ok) outputs[agent] = v.data;
  }
  return outputs as AgentOutputs;
}

// Shallow check so a hand-edited or truncated report.json never crashes a page.
const StoredReport = z.object({
  reportId: z.string(), status: z.enum(["completed", "partial"]), sources: z.array(z.unknown()), findings: z.array(z.unknown()),
  recommendations: z.array(z.unknown()), limitations: z.array(z.unknown()), agents: z.record(z.string(), z.unknown()),
  coverage: z.object({ completed: z.array(z.string()), missing: z.array(z.string()) }),
});

export function loadReport(id: string): Report | null {
  const dir = reportDir(id);
  if (!dir) return null;
  const input = readInput(dir);
  if (!input) return null;
  const stored = readJson(path.join(dir, "report.json"));
  if (stored.ok && StoredReport.safeParse(stored.value).success && (stored.value as Report).reportId === id)
    return { ...(stored.value as Report), isDemo: isDemoDir(dir) };
  // No final report yet: show only the sections that already pass validation.
  const summary = readSummary(dir, id);
  const status = readStatus(dir);
  const settled = status?.state === "completed" || status?.state === "partial" || status?.state === "failed";
  return consolidate(input, readOutputs(dir, id), summary.ok ? summary.data : null, { isDemo: isDemoDir(dir), now: input.createdAt, final: settled });
}

export type ReportListItem = {
  reportId: string; businessName: string; domain: string; website: string; market: string | null; researchDate: string;
  status: "completed" | "partial" | "in_progress" | "failed"; agentsCompleted: number; sources: number; isDemo: boolean;
};

export function listReports(): ReportListItem[] {
  const items: ReportListItem[] = [];
  for (const root of [reportsDir(), examplesDir()]) {
    let names: string[] = [];
    try { names = fs.readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory() && isReportId(d.name)).map((d) => d.name); } catch {}
    for (const name of names) {
      if (items.some((i) => i.reportId === name)) continue;
      const report = loadReport(name);
      if (!report) continue; // empty or unreadable directory
      const state = readStatus(path.join(root, name))?.state;
      items.push({
        reportId: name, businessName: report.businessName, domain: new URL(report.website).hostname.replace(/^www\./, ""),
        website: report.website, market: report.input.market, researchDate: report.researchDate,
        status: state === "failed" ? "failed" : report.status,
        agentsCompleted: report.coverage.completed.length, sources: report.sources.length, isDemo: report.isDemo,
      });
    }
  }
  return items.sort((a, b) => Number(a.isDemo) - Number(b.isDemo) || b.researchDate.localeCompare(a.researchDate));
}

export type AgentActivity = {
  agent: AgentName; state: z.infer<typeof import("../schemas").AgentState>;
  dispatchedAt: string | null; outputReceivedAt: string | null; completedAt: string | null;
  hasOutput: boolean; sources: number | null; validation: "valid" | "invalid" | "not run"; errors: string[]; attempts: number;
};

export function activity(id: string) {
  const dir = reportDir(id);
  if (!dir) return null;
  const input = readInput(dir);
  const status = readStatus(dir);
  if (!input) return null;
  const agents: AgentActivity[] = AGENTS.map((agent) => {
    const rec = status?.agents[agent];
    const file = readJson(path.join(dir, AGENT_META[agent].file));
    const hasOutput = file.ok || file.reason === "invalid";
    const v = hasOutput ? readAgentOutput(dir, agent, id) : null;
    let state = rec?.state ?? "pending";
    // "Output received" comes from the file really existing, not from a timer.
    if ((state === "pending" || state === "dispatched") && file.ok) state = "output_received";
    return {
      agent, state,
      dispatchedAt: rec?.dispatchedAt ?? null,
      outputReceivedAt: rec?.outputReceivedAt ?? (file.ok ? file.mtime : null),
      completedAt: rec?.completedAt ?? null,
      hasOutput,
      sources: v?.ok ? v.data.sources.length : null,
      validation: !v ? "not run" : v.ok ? "valid" : "invalid",
      errors: v && !v.ok ? v.errors.slice(0, 5) : rec?.error ? [rec.error] : [],
      attempts: rec?.attempts ?? 0,
    };
  });
  return {
    reportId: id, input, state: status?.state ?? "initialized", isDemo: isDemoDir(dir), agents,
    events: status?.events.slice(-40) ?? [], hasSummary: readJson(path.join(dir, "summary.json")).ok,
  };
}

const Progress = z.object({ done: z.record(z.string(), z.string()) });

export function readProgress(id: string): Record<string, string> {
  if (!isReportId(id)) return {};
  const r = readJson(path.join(progressDir(), `${id}.json`));
  const p = r.ok ? Progress.safeParse(r.value) : null;
  return p?.success ? p.data.done : {};
}

// Kept apart from research files so ticking a task never changes the evidence.
export function saveProgress(id: string, actionId: string, completed: boolean) {
  const done = readProgress(id);
  if (completed) done[actionId] = new Date().toISOString();
  else delete done[actionId];
  writeJsonAtomic(path.join(progressDir(), `${id}.json`), { done });
  return done;
}
