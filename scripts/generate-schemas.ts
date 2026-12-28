import path from "node:path";
import { z } from "zod";
import { AGENT_SCHEMAS, AGENTS, Summary } from "../src/lib/schemas";
import { dataDir, writeJsonAtomic } from "../src/lib/reports/paths";

const out = path.join(dataDir(), "schemas");
for (const agent of AGENTS) writeJsonAtomic(path.join(out, `${agent}.schema.json`), z.toJSONSchema(AGENT_SCHEMAS[agent], { io: "input" }));
writeJsonAtomic(path.join(out, "summary.schema.json"), z.toJSONSchema(Summary, { io: "input" }));
console.log(`Wrote ${AGENTS.length + 1} schemas to ${path.relative(process.cwd(), out)}`);
