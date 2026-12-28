// Usage: npm run research:consolidate -- --report <id>
import path from "node:path";
import { AGENTS } from "../src/lib/schemas";
import { consolidate } from "../src/lib/reports/consolidate";
import { isDemoDir, writeJsonAtomic } from "../src/lib/reports/paths";
import { readInput, readOutputs } from "../src/lib/reports/store";
import { readSummary } from "../src/lib/reports/validate";
import { args, fail, requireReport } from "./common";
import { updateStatus } from "./status-lib";

const { id, dir } = requireReport(args().report);
const input = readInput(dir);
if (!input) fail("input.json is missing or invalid");
const outputs = readOutputs(dir, id);
const summary = readSummary(dir, id);
if (!summary.ok && !summary.missing) fail(`summary.json is invalid:\n  - ${summary.errors.join("\n  - ")}`);
const report = consolidate(input, outputs, summary.ok ? summary.data : null, { isDemo: isDemoDir(dir) });

const usable = report.coverage.completed.length;
const state = usable === 0 ? "failed" : report.status === "completed" ? "completed" : "partial";
if (usable > 0) writeJsonAtomic(path.join(dir, "report.json"), report);
updateStatus(dir, `Report ${state}`, (s, now) => {
  s.state = state;
  for (const agent of AGENTS) {
    const rec = s.agents[agent]!;
    const out = outputs[agent];
    if (out) { rec.state = out.status; rec.completedAt ??= now; }
    else { rec.state = "failed"; rec.error ??= "no valid output"; }
  }
});
console.log(JSON.stringify({
  state, businessName: report.businessName, reportId: id,
  agentsCompleted: report.coverage.completed, agentsFailed: report.coverage.missing,
  uniqueSources: report.sources.length, summaryIncluded: summary.ok,
  reportFile: usable ? path.relative(process.cwd(), path.join(dir, "report.json")) : null,
  dashboardPath: `/reports/${id}/overview`,
}, null, 2));
process.exit(usable ? 0 : 1);
