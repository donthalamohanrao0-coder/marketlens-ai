import { z } from "zod";

export const SCHEMA_VERSION = "1.0";

export const AGENTS = ["business-analyst", "competitor-researcher", "seo-analyst", "marketing-strategist", "pricing-analyst"] as const;
export type AgentName = (typeof AGENTS)[number];

export const AGENT_META: Record<AgentName, { label: string; role: string; task: string; file: string; prefix: string; section: string }> = {
  "business-analyst": { label: "Business Analyst", role: "Management consultant", task: "Business model, customers, value proposition and SWOT", file: "business.json", prefix: "BA", section: "business" },
  "competitor-researcher": { label: "Competitor Researcher", role: "Competitive intelligence", task: "Direct and indirect competitors, features and market gaps", file: "competitors.json", prefix: "CR", section: "competitors" },
  "seo-analyst": { label: "SEO Analyst", role: "Search and site quality", task: "On-page audit, keywords and content plan", file: "seo.json", prefix: "SEO", section: "seo" },
  "marketing-strategist": { label: "Marketing Strategist", role: "Growth and acquisition", task: "Channels, funnel, campaigns and 30-day plan", file: "marketing.json", prefix: "MS", section: "marketing" },
  "pricing-analyst": { label: "Pricing Analyst", role: "Monetization strategy", task: "Plans, comparable offers and packaging experiments", file: "pricing.json", prefix: "PA", section: "pricing" },
};

const text = z.string().trim().min(1);
const optText = z.string().trim().min(1).nullable().default(null);
const textList = z.array(text).default([]);
const httpUrl = z.url({ protocol: /^https?$/ });
const ids = z.array(text).default([]);
export const Level = z.enum(["High", "Medium", "Low"]);
export const Classification = z.enum(["Verified fact", "Analytical inference", "Recommendation", "Unverified information"]);

export const Source = z.object({
  id: text, title: text, url: httpUrl, publisher: text, accessDate: text,
  sourceType: text.describe("e.g. official website, pricing page, review site, news, directory, documentation"),
  summary: text.describe("Short evidence summary"),
});

export const Finding = z.object({
  id: text, title: text, description: text, classification: Classification, confidence: Level, sourceIds: ids,
});

export const CATEGORIES = ["marketing", "website", "sales", "pricing", "product", "operations", "ai_automation"] as const;

export const Recommendation = z.object({
  id: text, title: text, description: text, rationale: text,
  problem: text.describe("The business problem this solves"),
  category: z.enum(CATEGORIES),
  priority: Level, impact: Level, effort: Level,
  steps: z.array(text).min(1),
  owner: text.describe("Suggested owner role"),
  horizon: z.union([z.literal(30), z.literal(60), z.literal(90)]).describe("Roadmap window in days"),
  successMeasure: text,
  dependencies: textList,
  sourceIds: ids,
});

const titled = z.object({ title: text, description: text, sourceIds: ids });
const swotItem = z.object({ title: text, explanation: text, implication: text, classification: Classification, sourceIds: ids });

export const BusinessData = z.object({
  overview: z.object({
    summary: text, category: text, industry: text, background: optText, geography: optText,
    businessModel: text, revenueModel: text, customerAcquisitionModel: optText,
  }),
  offerings: z.array(z.object({ name: text, description: text, type: z.enum(["product", "service"]), sourceIds: ids })),
  canvas: z.object({
    keyPartners: textList, keyActivities: textList, keyResources: textList, valuePropositions: textList,
    customerRelationships: textList, channels: textList, customerSegments: textList, costStructure: textList, revenueStreams: textList,
  }),
  valueProposition: text,
  uniqueSellingPoints: textList,
  differentiators: textList,
  targetCustomers: z.object({ primary: textList, secondary: textList }),
  personas: z.array(z.object({ name: text, role: text, description: text, goals: textList, painPoints: textList })),
  painPoints: textList,
  journey: z.array(z.object({ stage: text, customerAction: text, touchpoints: textList, friction: optText })),
  swot: z.object({ strengths: z.array(swotItem), weaknesses: z.array(swotItem), opportunities: z.array(swotItem), threats: z.array(swotItem) }),
  operationalImprovements: z.array(titled).default([]),
  keyInsights: z.array(titled),
});

export const CompetitorData = z.object({
  competitors: z.array(z.object({
    name: text, website: httpUrl, type: z.enum(["direct", "indirect"]), description: text,
    targetCustomers: optText, coreOffering: text, keyFeatures: textList, pricingSummary: optText, positioning: optText,
    differentiators: textList, strengths: textList, weaknesses: textList,
    customerFeedback: z.array(z.object({ summary: text, sourceIds: ids })).default([]),
    sourceIds: ids,
  })).max(8),
  featureMatrix: z.object({
    features: textList,
    rows: z.array(z.object({ company: text, isTarget: z.boolean(), values: z.record(z.string(), z.enum(["yes", "partial", "no", "unknown"])) })).default([]),
  }),
  advantages: textList, disadvantages: textList, underservedSegments: textList,
  marketGaps: z.array(titled).default([]),
  differentiationOpportunities: textList,
  positioningRecommendations: textList,
  positioning: z.object({
    xAxis: text, yAxis: text, rubric: text.describe("How each 1-5 score was assigned"),
    points: z.array(z.object({ company: text, x: z.number().min(1).max(5), y: z.number().min(1).max(5), rationale: text, isTarget: z.boolean() })),
  }).nullable().default(null),
});

export const SEVERITIES = ["Critical", "High", "Medium", "Low", "Informational"] as const;

export const SeoData = z.object({
  checks: z.array(z.object({ id: text, category: text, name: text, status: z.enum(["passed", "failed", "not_assessed"]), note: text, sourceIds: ids })),
  issues: z.array(z.object({
    id: text, title: text, description: text, evidence: text, severity: z.enum(SEVERITIES),
    businessImpact: text, solution: text, effort: Level, sourceUrl: httpUrl,
  })),
  keywords: z.array(z.object({ keyword: text, intent: text, rationale: text, priority: Level })).max(15),
  contentGaps: textList,
  blogTopics: z.array(z.object({ title: text, targetKeyword: text, intent: text })).max(10),
  suggestedTitle: optText, suggestedMetaDescription: optText,
  contentStructure: textList,
  plan: z.array(z.object({ period: text, actions: textList })),
});

const Strategy = z.object({
  name: text, objective: text, audience: text, steps: textList, resources: textList,
  impact: Level, difficulty: Level, priority: Level, measurement: text,
});

export const MarketingData = z.object({
  overview: text, positioning: text,
  observations: z.array(titled),
  channels: z.array(Strategy),
  funnel: z.array(z.object({ stage: text, goal: text, tactics: textList, kpis: textList })),
  campaigns: z.array(Strategy),
  socialIdeas: z.array(z.object({ title: text, platform: text, format: text, hook: text })),
  adConcepts: z.array(z.object({ title: text, headline: text, body: text, audience: text, channel: text })),
  leadMagnets: z.array(z.object({ title: text, description: text })),
  emailCampaigns: z.array(z.object({ name: text, subject: text, purpose: text, audience: text })),
  landingPage: z.array(Strategy),
  kpis: z.array(z.object({ name: text, definition: text })),
  automations: z.array(z.object({ title: text, description: text, problem: text })).default([]),
  plan: z.array(z.object({ period: text, actions: textList })),
});

export const Plan = z.object({
  company: text, name: text,
  priceType: z.enum(["published", "quote", "free", "unavailable"]),
  amount: z.number().nonnegative().nullable().default(null),
  currency: z.string().regex(/^[A-Z]{3}$/).nullable().default(null),
  interval: z.enum(["month", "year", "one_time", "usage"]).nullable().default(null),
  unit: z.enum(["per_user", "per_account", "per_usage", "flat"]).nullable().default(null),
  annualBillingRequired: z.boolean().nullable().default(null),
  limits: textList, features: textList, valueProposition: optText,
  observedDate: text,
  sourceUrl: httpUrl.nullable().default(null),
  sourceIds: ids,
}).superRefine((p, ctx) => {
  const fail = (message: string, path: string) => ctx.addIssue({ code: "custom", message, path: [path] });
  if (p.priceType === "published") {
    if (p.amount === null || p.amount <= 0) fail("published price needs an amount greater than 0", "amount");
    for (const k of ["currency", "interval", "unit", "sourceUrl"] as const) if (p[k] === null) fail(`published price needs ${k}`, k);
  }
  if ((p.priceType === "quote" || p.priceType === "unavailable") && p.amount !== null) fail("amount must be null unless published or free", "amount");
  if (p.priceType === "free" && p.amount !== null && p.amount !== 0) fail("free plan amount must be 0 or null", "amount");
});

export const PricingData = z.object({
  model: text,
  transparency: z.object({ level: z.enum(["public", "partial", "quote_only", "not_found"]), notes: text }),
  freePlan: z.boolean().nullable().default(null),
  freeTrial: optText,
  enterprise: optText,
  plans: z.array(Plan),
  competitorPlans: z.array(Plan),
  featureComparison: z.object({
    plans: textList,
    rows: z.array(z.object({ feature: text, values: z.array(text) })).default([]),
  }),
  observations: z.array(titled),
  upsell: textList, crossSell: textList, monetizationGaps: textList,
  pageImprovements: textList,
  experiments: z.array(z.object({ name: text, hypothesis: text, design: text, metric: text })),
  packaging: textList,
});

export const DATA_SCHEMAS = {
  "business-analyst": BusinessData,
  "competitor-researcher": CompetitorData,
  "seo-analyst": SeoData,
  "marketing-strategist": MarketingData,
  "pricing-analyst": PricingData,
} as const;

const envelope = <A extends AgentName, D extends z.ZodType>(agent: A, data: D) =>
  z.object({
    schemaVersion: z.literal(SCHEMA_VERSION),
    reportId: text,
    agentName: z.literal(agent),
    businessName: text,
    website: httpUrl,
    researchDate: text,
    status: z.enum(["completed", "partial", "failed"]),
    sources: z.array(Source),
    findings: z.array(Finding),
    recommendations: z.array(Recommendation),
    limitations: textList,
    data,
  });

export const AGENT_SCHEMAS = {
  "business-analyst": envelope("business-analyst", BusinessData),
  "competitor-researcher": envelope("competitor-researcher", CompetitorData),
  "seo-analyst": envelope("seo-analyst", SeoData),
  "marketing-strategist": envelope("marketing-strategist", MarketingData),
  "pricing-analyst": envelope("pricing-analyst", PricingData),
};

export const ResearchInput = z.object({
  url: httpUrl,
  businessName: optText,
  market: optText,
  industry: optText,
  objective: optText,
  context: optText,
});

export const InputFile = ResearchInput.extend({ reportId: text, createdAt: text });

export const AgentState = z.enum(["pending", "dispatched", "output_received", "validating", "completed", "partial", "failed"]);

export const StatusFile = z.object({
  reportId: text,
  state: z.enum(["initialized", "researching", "validating", "completed", "partial", "failed"]),
  createdAt: text, updatedAt: text,
  agents: z.record(z.enum(AGENTS), z.object({
    state: AgentState,
    dispatchedAt: z.string().nullable().default(null),
    outputReceivedAt: z.string().nullable().default(null),
    completedAt: z.string().nullable().default(null),
    attempts: z.number().int().default(0),
    error: z.string().nullable().default(null),
  })),
  events: z.array(z.object({ at: text, message: text })).default([]),
});

const roadmapList = z.array(text).default([]);

export const Summary = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION),
  reportId: text,
  executiveSummary: text,
  topInsights: z.array(titled).max(5),
  topOpportunities: z.array(z.object({ title: text, description: text, recommendationIds: ids })).max(5),
  criticalWeaknesses: z.array(titled),
  nextActions: textList,
  conflicts: z.array(z.object({ topic: text, description: text, resolution: text })).default([]),
  limitations: textList,
  roadmap: z.object({ day30: roadmapList, day60: roadmapList, day90: roadmapList })
    .describe("Recommendation IDs for each window. Empty lists fall back to each recommendation's horizon."),
});

export type Source = z.infer<typeof Source>;
export type Finding = z.infer<typeof Finding>;
export type Recommendation = z.infer<typeof Recommendation>;
export type Summary = z.infer<typeof Summary>;
export type Plan = z.infer<typeof Plan>;
export type InputFile = z.infer<typeof InputFile>;
export type ResearchInput = z.infer<typeof ResearchInput>;
export type StatusFile = z.infer<typeof StatusFile>;
export type AgentOutput<A extends AgentName = AgentName> = z.infer<(typeof AGENT_SCHEMAS)[A]>;
export type AgentOutputs = { [A in AgentName]?: AgentOutput<A> };
