// Usage: npm run research:status -- --report <id> --state dispatched [--agent <name>] [--note "..."]
import { AGENTS, AgentState, type AgentName } from "../src/lib/schemas";
import { args, fail, requireReport } from "./common";
import { updateStatus } from "./status-lib";

const a = args();
const { dir } = requireReport(a.report);
const state = AgentState.safeParse(a.state);
if (!state.success) fail(`--state must be one of ${AgentState.options.join(", ")}`);
if (a.agent && !AGENTS.includes(a.agent as AgentName)) fail(`unknown agent ${a.agent}`);
const targets = a.agent ? [a.agent as AgentName] : [...AGENTS];

updateStatus(dir, `${a.agent ?? "All agents"}: ${state.data.replace("_", " ")}${a.note ? ` (${a.note})` : ""}`, (s, now) => {
  for (const agent of targets) {
    const rec = s.agents[agent];
    if (!rec) continue;
    rec.state = state.data;
    if (state.data === "dispatched") { rec.dispatchedAt = now; rec.outputReceivedAt = null; rec.completedAt = null; rec.attempts += 1; rec.error = null; }
    if (state.data === "failed") rec.error = a.note ?? "agent failed";
  }
  if (state.data === "dispatched") s.state = "researching";
});
console.log("status updated");
