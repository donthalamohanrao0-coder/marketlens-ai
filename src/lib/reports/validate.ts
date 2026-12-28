import path from "node:path";
import { AGENT_META, AGENT_SCHEMAS, Summary, type AgentName, type AgentOutput } from "../schemas";
import { readJson } from "./paths";
import { walkSourceIds } from "./walk";

export type Validation<T> = { ok: true; data: T; warnings: string[] } | { ok: false; errors: string[]; missing: boolean };

const zodErrors = (issues: { path: PropertyKey[]; message: string }[]) =>
  issues.slice(0, 30).map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`);

export function validateAgentOutput<A extends AgentName>(agent: A, value: unknown, reportId: string): Validation<AgentOutput<A>> {
  const parsed = AGENT_SCHEMAS[agent].safeParse(value);
  if (!parsed.success) return { ok: false, errors: zodErrors(parsed.error.issues), missing: false };
  const data = parsed.data as AgentOutput<A>;
  const { prefix } = AGENT_META[agent];
  const errors: string[] = [];
  const warnings: string[] = [];

  if (data.reportId !== reportId) errors.push(`reportId "${data.reportId}" does not match "${reportId}"`);

  const seen = new Set<string>();
  const checkId = (id: string, kind: string) => {
    if (!id.startsWith(`${prefix}-${kind}`)) errors.push(`id "${id}" must start with "${prefix}-${kind}"`);
    if (seen.has(id)) errors.push(`duplicate id "${id}"`);
    seen.add(id);
  };
  data.sources.forEach((s) => checkId(s.id, "S"));
  data.findings.forEach((f) => checkId(f.id, "F"));
  data.recommendations.forEach((r) => checkId(r.id, "R"));

  const known = new Set(data.sources.map((s) => s.id));
  walkSourceIds(data, (list, where) => list.forEach((id) => { if (!known.has(id)) errors.push(`${where}: unknown source id "${id}"`); }));
  data.findings.forEach((f) => {
    if (f.classification === "Verified fact" && f.sourceIds.length === 0) errors.push(`finding ${f.id}: a "Verified fact" needs at least one source`);
  });
  if (data.status === "completed" && data.sources.length === 0) errors.push('status "completed" needs at least one source; use "partial" or "failed" otherwise');
  if (data.sources.length === 0) warnings.push("no sources recorded");

  return errors.length ? { ok: false, errors: errors.slice(0, 30), missing: false } : { ok: true, data, warnings };
}

export function readAgentOutput<A extends AgentName>(dir: string, agent: A, reportId: string): Validation<AgentOutput<A>> {
  const read = readJson(path.join(dir, AGENT_META[agent].file));
  if (!read.ok) return { ok: false, missing: read.reason === "missing", errors: [read.reason === "missing" ? "output file not found" : "file is not valid JSON"] };
  return validateAgentOutput(agent, read.value, reportId);
}

export function readSummary(dir: string, reportId: string): Validation<Summary> {
  const read = readJson(path.join(dir, "summary.json"));
  if (!read.ok) return { ok: false, missing: read.reason === "missing", errors: [`summary.json ${read.reason}`] };
  const parsed = Summary.safeParse(read.value);
  if (!parsed.success) return { ok: false, missing: false, errors: zodErrors(parsed.error.issues) };
  if (parsed.data.reportId !== reportId) return { ok: false, missing: false, errors: ["summary.json reportId mismatch"] };
  return { ok: true, data: parsed.data, warnings: [] };
}
