import { AGENTS, type AgentName, type AgentOutputs, type InputFile, type Recommendation, type Source, type Summary } from "../schemas";
import { domainOf, normalizeUrl } from "../utilities/url";
import { walkSourceIds } from "./walk";

export type ReportSource = Source & { agents: AgentName[]; aliases: string[] };
export type ReportRecommendation = Recommendation & { agent: AgentName };

export type Report = {
  reportId: string;
  isDemo: boolean;
  generatedAt: string;
  status: "completed" | "partial" | "in_progress";
  input: InputFile;
  businessName: string;
  website: string;
  researchDate: string;
  coverage: { completed: AgentName[]; missing: AgentName[]; total: number };
  sources: ReportSource[];
  findings: (NonNullable<AgentOutputs[AgentName]>["findings"][number] & { agent: AgentName })[];
  recommendations: ReportRecommendation[];
  limitations: { agent: AgentName | "director"; text: string }[];
  agents: AgentOutputs;
  summary: Summary | null;
};

// Deterministic: the same validated inputs always give the same report (apart from generatedAt).
export function consolidate(input: InputFile, outputs: AgentOutputs, summary: Summary | null, opts: { isDemo?: boolean; now?: string; final?: boolean } = {}): Report {
  const agents: AgentOutputs = structuredClone(outputs);
  const present = AGENTS.filter((a) => agents[a] && agents[a]!.status !== "failed");
  const byUrl = new Map<string, ReportSource>();
  const canonical = new Map<string, string>();

  for (const agent of present)
    for (const s of agents[agent]!.sources) {
      const key = normalizeUrl(s.url);
      const hit = byUrl.get(key);
      if (hit) {
        canonical.set(s.id, hit.id);
        hit.aliases.push(s.id);
        if (!hit.agents.includes(agent)) hit.agents.push(agent);
      } else byUrl.set(key, { ...s, publisher: s.publisher || domainOf(s.url), agents: [agent], aliases: [] });
    }

  const remap = (node: unknown) =>
    walkSourceIds(node, (list) => {
      const next = [...new Set(list.map((id) => canonical.get(id) ?? id))];
      list.splice(0, list.length, ...next);
    });
  const summaryCopy = summary ? structuredClone(summary) : null;
  remap(agents);
  remap(summaryCopy);

  const missing = AGENTS.filter((a) => !present.includes(a));
  const partialAgent = present.some((a) => agents[a]!.status === "partial");
  const complete = missing.length === 0 && !partialAgent && summaryCopy !== null;
  const first = present.length ? agents[present[0]]! : null;

  return {
    reportId: input.reportId,
    isDemo: opts.isDemo ?? false,
    generatedAt: opts.now ?? new Date().toISOString(),
    status: opts.final === false ? "in_progress" : complete ? "completed" : "partial",
    input,
    businessName: input.businessName ?? agents["business-analyst"]?.businessName ?? first?.businessName ?? domainOf(input.url),
    website: input.url,
    researchDate: input.createdAt,
    coverage: { completed: present, missing, total: AGENTS.length },
    sources: [...byUrl.values()],
    findings: present.flatMap((agent) => agents[agent]!.findings.map((f) => ({ ...f, agent }))),
    recommendations: present.flatMap((agent) => agents[agent]!.recommendations.map((r) => ({ ...r, agent }))),
    limitations: [
      ...present.flatMap((agent) => agents[agent]!.limitations.map((text) => ({ agent, text }))),
      ...(summaryCopy?.limitations ?? []).map((text) => ({ agent: "director" as const, text })),
    ],
    agents,
    summary: summaryCopy,
  };
}
