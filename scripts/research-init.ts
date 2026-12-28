// Usage: npm run research:init -- --request research/requests/<name>.json
//    or: npm run research:init -- --url https://example.com
import fs from "node:fs";
import path from "node:path";
import { AGENT_META, AGENTS, ResearchInput } from "../src/lib/schemas";
import { reportsDir, writeJsonAtomic } from "../src/lib/reports/paths";
import { createReportId } from "../src/lib/utilities/id";
import { parsePublicUrl } from "../src/lib/utilities/url";
import { args, fail } from "./common";
import { newStatus } from "./status-lib";

const a = args();
let raw: Record<string, unknown> = { url: a.url, businessName: a.name, market: a.market, industry: a.industry, objective: a.objective, context: a.context };
if (a.request) {
  try { raw = JSON.parse(fs.readFileSync(a.request, "utf8")); } catch (e) { fail(`cannot read request file: ${(e as Error).message}`); }
}
if (typeof raw.url !== "string") fail("a website url is required");
let url: URL;
try { url = parsePublicUrl(raw.url); } catch (e) { fail((e as Error).message); }
const clean = Object.fromEntries(Object.entries(raw).filter(([, v]) => typeof v === "string" && v.trim()));
const parsed = ResearchInput.safeParse({ ...clean, url: url.href });
if (!parsed.success) fail(parsed.error.issues.map((i) => i.message).join("; "));

const now = new Date();
const reportId = createReportId(url.href, now);
const dir = path.join(reportsDir(), reportId);
fs.mkdirSync(reportsDir(), { recursive: true });
fs.mkdirSync(dir); // throws if it already exists
const input = { ...parsed.data, market: parsed.data.market ?? "Global", objective: parsed.data.objective ?? "Complete business analysis", reportId, createdAt: now.toISOString() };
writeJsonAtomic(path.join(dir, "input.json"), input);
writeJsonAtomic(path.join(dir, "status.json"), newStatus(reportId, now.toISOString()));

const rel = path.relative(process.cwd(), dir);
console.log(JSON.stringify({
  reportId, reportDirectory: rel, researchDate: input.createdAt, input,
  agents: AGENTS.map((agent) => ({ agent, outputFile: `${rel}/${AGENT_META[agent].file}`, schema: `research/schemas/${agent}.schema.json`, idPrefix: AGENT_META[agent].prefix })),
}, null, 2));
