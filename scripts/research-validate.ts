// Usage: npm run research:validate -- --report <id> [--agent <name>]
import { AGENTS, AGENT_META, type AgentName } from "../src/lib/schemas";
import { readAgentOutput, readSummary } from "../src/lib/reports/validate";
import { args, requireReport } from "./common";
import { updateStatus } from "./status-lib";

const a = args();
const { id, dir } = requireReport(a.report);
const targets = AGENTS.filter((x) => !a.agent || x === a.agent) as AgentName[];
let failed = 0;

for (const agent of targets) {
  const result = readAgentOutput(dir, agent, id);
  if (result.ok) console.log(`PASS ${agent} (${result.data.sources.length} sources, status ${result.data.status})${result.warnings.length ? ` warnings: ${result.warnings.join("; ")}` : ""}`);
  else { failed++; console.log(`FAIL ${agent} -> ${AGENT_META[agent].file}\n  - ${result.errors.join("\n  - ")}`); }
  updateStatus(dir, `${agent}: validation ${result.ok ? "passed" : "failed"}`, (s, now) => {
    const rec = s.agents[agent]!;
    s.state = "validating";
    if (result.ok) {
      rec.state = result.data.status; rec.completedAt = now; rec.outputReceivedAt ??= now;
      rec.error = result.data.status === "failed" ? result.data.limitations[0] ?? "agent reported failure" : null;
    } else { rec.state = "failed"; rec.error = result.errors[0]; }
  });
}
if (!a.agent) {
  const summary = readSummary(dir, id);
  console.log(summary.ok ? "PASS summary.json" : summary.missing ? "PENDING summary.json (written during synthesis)" : `FAIL summary.json\n  - ${summary.errors.join("\n  - ")}`);
}
process.exit(failed ? 1 : 0);
