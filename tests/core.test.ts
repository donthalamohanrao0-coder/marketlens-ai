import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { AGENTS, AGENT_SCHEMAS, Plan, type AgentOutputs } from "../src/lib/schemas";
import { consolidate } from "../src/lib/reports/consolidate";
import { reportDir } from "../src/lib/reports/paths";
import { listReports, loadReport, readInput, readOutputs } from "../src/lib/reports/store";
import { readSummary, validateAgentOutput } from "../src/lib/reports/validate";
import { buildCommand } from "../src/lib/utilities/command";
import { createReportId, isReportId } from "../src/lib/utilities/id";
import { comparableGroups, priceLabel } from "../src/lib/utilities/pricing";
import { parsePublicUrl } from "../src/lib/utilities/url";

const demo = path.join(process.cwd(), "research/examples/demo-novadesk");
const raw = (file: string) => JSON.parse(fs.readFileSync(path.join(demo, file), "utf8"));

describe("URL safety", () => {
  it("accepts public sites and adds https", () => expect(parsePublicUrl("cal.com").href).toBe("https://cal.com/"));
  it.each(["http://localhost:3000", "http://127.0.0.1", "http://192.168.1.4", "http://2130706433", "http://[::1]", "file:///etc/passwd", "ftp://example.com", "https://user:pw@example.com", "http://router.local", "http://intranet"])(
    "rejects %s", (u) => expect(() => parsePublicUrl(u)).toThrow());
});

describe("command generator", () => {
  it("keeps user input inside its quotes", () => {
    const cmd = buildCommand({ url: "https://cal.com", market: 'US" --objective "x', context: "line1\nline2 `rm -rf`" });
    expect(cmd).not.toContain("\n");
    expect(cmd).not.toContain("`");
    expect(cmd.match(/"/g)).toHaveLength(4);
    expect(cmd.startsWith('/analyze-business https://cal.com --market "')).toBe(true);
  });
});

describe("report ids and paths", () => {
  it("creates unique safe ids", () => {
    const a = createReportId("https://www.cal.com/x");
    expect(isReportId(a)).toBe(true);
    expect(a.startsWith("cal-com-")).toBe(true);
    expect(createReportId("https://cal.com")).not.toBe(createReportId("https://cal.com"));
  });
  it.each(["..", "../..", "a/b", "%2e%2e", ".env", ""])("blocks traversal %s", (id) => expect(reportDir(id)).toBeNull());
});

describe("validation", () => {
  const check = (mutate: (d: ReturnType<typeof raw>) => void) => {
    const doc = raw("business.json");
    mutate(doc);
    return validateAgentOutput("business-analyst", doc, "demo-novadesk");
  };
  it("accepts every demo agent file and the summary", () => {
    for (const agent of AGENTS) {
      const file = { "business-analyst": "business", "competitor-researcher": "competitors", "seo-analyst": "seo", "marketing-strategist": "marketing", "pricing-analyst": "pricing" }[agent];
      expect(validateAgentOutput(agent, raw(`${file}.json`), "demo-novadesk").ok).toBe(true);
      expect(AGENT_SCHEMAS[agent]).toBeDefined();
    }
    expect(readSummary(demo, "demo-novadesk").ok).toBe(true);
  });
  it("rejects a wrong report id", () => expect(check((d) => { d.reportId = "other"; }).ok).toBe(false));
  it("rejects unknown source references", () => expect(check((d) => { d.findings[0].sourceIds = ["BA-S99"]; }).ok).toBe(false));
  it("rejects a verified fact without evidence", () => expect(check((d) => { d.findings[0].sourceIds = []; }).ok).toBe(false));
  it("rejects non-http source links", () => expect(check((d) => { d.sources[0].url = "javascript:alert(1)"; }).ok).toBe(false));
  it("rejects missing required data", () => expect(check((d) => { delete d.data.overview; }).ok).toBe(false));
  it("enforces pricing rules", () => {
    const base = { company: "A", name: "B", observedDate: "2026-01-01" };
    expect(Plan.safeParse({ ...base, priceType: "published", amount: 0, currency: "USD", interval: "month", unit: "flat", sourceUrl: "https://a.example.com" }).success).toBe(false);
    expect(Plan.safeParse({ ...base, priceType: "unavailable", amount: 0 }).success).toBe(false);
    expect(priceLabel(Plan.parse({ ...base, priceType: "unavailable" }))).toBe("Unavailable");
  });
  it("never charts incompatible pricing units together", () => {
    const d = raw("pricing.json").data;
    for (const g of comparableGroups([...d.plans, ...d.competitorPlans]))
      expect(new Set(g.plans.map((p) => `${p.unit}|${p.annualBillingRequired}|${p.interval}|${p.currency}`)).size).toBe(1);
  });
});

describe("consolidation", () => {
  const input = readInput(demo)!;
  const outputs = readOutputs(demo, "demo-novadesk");
  const summary = readSummary(demo, "demo-novadesk");
  const full = consolidate(input, outputs, summary.ok ? summary.data : null, { now: "x" });

  it("is deterministic and deduplicates sources by URL", () => {
    expect(consolidate(input, outputs, summary.ok ? summary.data : null, { now: "x" })).toEqual(full);
    expect(new Set(full.sources.map((s) => s.url)).size).toBe(full.sources.length);
    const home = full.sources.find((s) => s.id === "BA-S1")!;
    expect(home.aliases).toContain("SEO-S1");
    expect(full.agents["seo-analyst"]!.findings[0].sourceIds).toEqual(["BA-S1"]);
    expect(outputs["seo-analyst"]!.findings[0].sourceIds).toEqual(["SEO-S1"]); // inputs untouched
  });
  it("marks a missing agent as partial without inventing data", () => {
    const some: AgentOutputs = { ...outputs };
    delete some["pricing-analyst"];
    const r = consolidate(input, some, null);
    expect(r.status).toBe("partial");
    expect(r.coverage.missing).toEqual(["pricing-analyst"]);
    expect(r.agents["pricing-analyst"]).toBeUndefined();
    expect(r.summary).toBeNull();
  });
  it("loads and lists the demo", () => {
    expect(loadReport("demo-novadesk")?.isDemo).toBe(true);
    expect(listReports().some((r) => r.reportId === "demo-novadesk" && r.isDemo)).toBe(true);
  });
});

describe("subagent and skill definitions", () => {
  const front = (file: string) => {
    const text = fs.readFileSync(file, "utf8");
    const block = text.match(/^---\n([\s\S]*?)\n---\n/)![1];
    return { text, meta: Object.fromEntries(block.split("\n").map((l) => [l.slice(0, l.indexOf(":")), l.slice(l.indexOf(":") + 1).trim()])) };
  };
  it.each([...AGENTS])("%s is valid and least-privilege", (name) => {
    const { text, meta } = front(`.claude/agents/${name}.md`);
    expect(meta.name).toBe(name);
    expect(meta.description.length).toBeGreaterThan(20);
    expect(meta.model).toBe("inherit");
    expect(meta.tools.split(", ").sort()).toEqual(["Glob", "Grep", "Read", "WebFetch", "WebSearch", "Write"]);
    expect(text).toContain("docs/research-methodology.md");
    expect(fs.existsSync(`research/schemas/${name}.schema.json`)).toBe(true);
  });
  it("skill runs in the main session", () => {
    const { text, meta } = front(".claude/skills/analyze-business/SKILL.md");
    expect(meta.name).toBe("analyze-business");
    expect(meta.context).toBeUndefined();
    expect(text).toContain("$ARGUMENTS");
  });
});
