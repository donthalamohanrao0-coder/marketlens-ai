import fs from "node:fs";
import path from "node:path";
import { AGENTS } from "../src/lib/schemas";
import { examplesDir, reportsDir } from "../src/lib/reports/paths";
import { readInput, readStatus } from "../src/lib/reports/store";
import { readAgentOutput, readSummary } from "../src/lib/reports/validate";
import { isReportId } from "../src/lib/utilities/id";

let bad = 0, total = 0;
for (const root of [examplesDir(), reportsDir()]) {
  if (!fs.existsSync(root)) continue;
  for (const d of fs.readdirSync(root, { withFileTypes: true })) {
    if (!d.isDirectory() || !isReportId(d.name)) continue;
    total++;
    const dir = path.join(root, d.name);
    const problems: string[] = [];
    if (!readInput(dir)) problems.push("input.json missing or invalid");
    if (!readStatus(dir)) problems.push("status.json missing or invalid");
    for (const agent of AGENTS) {
      const r = readAgentOutput(dir, agent, d.name);
      if (!r.ok && !r.missing) problems.push(`${agent}: ${r.errors[0]}`);
    }
    const s = readSummary(dir, d.name);
    if (!s.ok && !s.missing) problems.push(s.errors[0]);
    console.log(`${problems.length ? "FAIL" : "PASS"} ${d.name}${problems.map((p) => `\n  - ${p}`).join("")}`);
    if (problems.length) bad++;
  }
}
console.log(`${total} report(s) checked, ${bad} with problems`);
process.exit(bad ? 1 : 0);
