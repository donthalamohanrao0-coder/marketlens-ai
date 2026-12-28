// Builds the fictional NovaDesk demo report. Every company, price and page here is invented.
import path from "node:path";
import { AGENT_META, AGENT_SCHEMAS, AGENTS, Summary, type AgentName } from "../src/lib/schemas";
import { consolidate } from "../src/lib/reports/consolidate";
import { examplesDir, writeJsonAtomic } from "../src/lib/reports/paths";
import { readOutputs } from "../src/lib/reports/store";
import { validateAgentOutput } from "../src/lib/reports/validate";
import { newStatus } from "./status-lib";

const reportId = "demo-novadesk";
const date = "2026-12-01T09:00:00.000Z";
const day = "2026-12-01";
const site = "https://novadesk.example.com";
const dir = path.join(examplesDir(), reportId);
const input = { reportId, createdAt: date, url: `${site}/`, businessName: "NovaDesk", market: "United States", industry: "B2B SaaS customer support", objective: "Complete business analysis", context: "Demo report with fictional sample data." };

type L = "High" | "Medium" | "Low";
const src = (id: string, title: string, url: string, sourceType: string, summary: string) =>
  ({ id, title, url, publisher: new URL(url).hostname, accessDate: day, sourceType: `${sourceType} (fictional)`, summary });
const fnd = (id: string, title: string, description: string, sourceIds: string[], classification = "Verified fact", confidence: L = "High") =>
  ({ id, title, description, classification, confidence, sourceIds });
const rec = (id: string, title: string, category: string, priority: L, impact: L, effort: L, horizon: 30 | 60 | 90, problem: string, description: string, steps: string[], owner: string, successMeasure: string, sourceIds: string[], dependencies: string[] = []) =>
  ({ id, title, category, priority, impact, effort, horizon, problem, description, rationale: problem, steps, owner, successMeasure, dependencies, sourceIds });
const t = (title: string, description: string, sourceIds: string[] = []) => ({ title, description, sourceIds });
const sw = (title: string, explanation: string, implication: string, sourceIds: string[] = []) =>
  ({ title, explanation, implication, classification: sourceIds.length ? "Verified fact" : "Analytical inference", sourceIds });
const strat = (name: string, objective: string, audience: string, steps: string[], resources: string[], impact: L, difficulty: L, priority: L, measurement: string) =>
  ({ name, objective, audience, steps, resources, impact, difficulty, priority, measurement });

function write(agent: AgentName, sources: unknown[], findings: unknown[], recommendations: unknown[], data: unknown, limitations: string[]) {
  const doc = { schemaVersion: "1.0", reportId, agentName: agent, businessName: "NovaDesk", website: `${site}/`, researchDate: date, status: "completed", sources, findings, recommendations, limitations: ["Demo report — fictional sample data. Nothing here was researched.", ...limitations], data };
  const check = validateAgentOutput(agent, doc, reportId);
  if (!check.ok) throw new Error(`${agent}: ${check.errors.join("\n")}`);
  writeJsonAtomic(path.join(dir, AGENT_META[agent].file), AGENT_SCHEMAS[agent].parse(doc));
}

// ---------- Business ----------
write("business-analyst",
  [
    src("BA-S1", "NovaDesk homepage", `${site}/`, "official website", "Positions NovaDesk as a shared inbox and help desk for small B2B software teams."),
    src("BA-S2", "About NovaDesk", `${site}/about`, "official website", "Describes a remote team founded to replace shared email inboxes."),
    src("BA-S3", "Product overview", `${site}/product`, "official website", "Lists shared inbox, knowledge base, chat widget and reporting."),
    src("BA-S4", "Customer reviews of NovaDesk", "https://reviews.example.org/novadesk", "review site", "Reviewers praise fast setup and mention thin reporting and few integrations."),
  ],
  [
    fnd("BA-F1", "Product suite is focused", "Four core modules: shared inbox, knowledge base, chat widget and reports.", ["BA-S3"]),
    fnd("BA-F2", "Setup speed is a recurring praise point", "Reviewers repeatedly mention being live within a day.", ["BA-S4"], "Verified fact", "Medium"),
    fnd("BA-F3", "Integrations limit larger teams", "A narrow integration list is likely to slow adoption beyond about 25 agents.", ["BA-S4"], "Analytical inference", "Medium"),
  ],
  [
    rec("BA-R1", "Publish a 'live in one day' onboarding promise", "sales", "High", "High", "Low", 30, "The fastest-setup strength is not used in sales messaging.", "Turn the setup advantage into a clear, provable promise.", ["Document the setup checklist", "Add the promise to homepage and demo script", "Track time to first reply"], "Head of Sales", "Median time from signup to first customer reply", ["BA-S4"]),
    rec("BA-R2", "Ship the three most requested integrations", "product", "High", "High", "High", 90, "Missing integrations block mid-market teams.", "Prioritise CRM, chat and issue-tracker connectors.", ["Interview lost deals", "Rank integrations", "Release the first connector"], "Product Lead", "Win rate on 25+ seat opportunities", ["BA-S4"]),
    rec("BA-R3", "Automate tier-one answers from the knowledge base", "ai_automation", "Medium", "High", "Medium", 60, "Small support teams repeat the same answers.", "Offer an AI assistant that drafts replies from published help articles with human approval.", ["Audit top 30 questions", "Draft-only pilot", "Measure accepted drafts"], "Support Lead", "Share of drafts sent without edits", ["BA-S3"]),
    rec("BA-R4", "Introduce a customer health review", "operations", "Medium", "Medium", "Low", 60, "Churn risk is noticed late.", "Monthly review of usage and ticket signals per account.", ["Define three health signals", "Assign account owners", "Run monthly review"], "Customer Success", "Logo retention", []),
  ],
  {
    overview: { summary: "NovaDesk is a fictional help desk for small B2B software teams that have outgrown a shared email inbox. It sells per-seat subscriptions with a free tier.", category: "Customer support software", industry: "B2B SaaS", background: "Remote team; founded to replace shared inboxes.", geography: "Primarily North America, sells online", businessModel: "Product-led B2B SaaS with sales assist for larger accounts", revenueModel: "Per-user subscription, monthly or annual", customerAcquisitionModel: "Self-serve signup, content and review sites" },
    offerings: [
      { name: "Shared inbox", description: "Assign, tag and resolve customer email together.", type: "product", sourceIds: ["BA-S3"] },
      { name: "Knowledge base", description: "Public help centre with search.", type: "product", sourceIds: ["BA-S3"] },
      { name: "Chat widget", description: "Website chat that creates tickets.", type: "product", sourceIds: ["BA-S3"] },
      { name: "Guided migration", description: "Assisted import from email or another help desk.", type: "service", sourceIds: ["BA-S3"] },
    ],
    canvas: { keyPartners: ["Cloud hosting provider", "CRM vendors", "Implementation freelancers"], keyActivities: ["Product development", "Onboarding", "Content marketing"], keyResources: ["Engineering team", "Help desk platform", "Customer conversation data"], valuePropositions: ["Help desk live in a day", "Simple enough for a whole company to use"], customerRelationships: ["Self-serve", "Email support", "Success manager for large accounts"], channels: ["Website", "Review sites", "Search", "Partner referrals"], customerSegments: ["Seed to Series B SaaS teams", "Agencies running client support"], costStructure: ["Salaries", "Hosting", "Acquisition"], revenueStreams: ["Seat subscriptions", "Enterprise contracts"] },
    valueProposition: "A shared support inbox that a small team can set up in a day and actually keep using.",
    uniqueSellingPoints: ["One-day setup", "Unlimited help centre articles on paid plans"],
    differentiators: ["Deliberately small feature set", "Flat onboarding effort"],
    targetCustomers: { primary: ["B2B SaaS teams of 3 to 25 support users"], secondary: ["Agencies", "Internal IT helpdesks at small firms"] },
    personas: [
      { name: "Priya", role: "Support lead", description: "Runs a four-person team inside a 30-person software company.", goals: ["Faster first reply", "Clear ownership"], painPoints: ["Duplicate replies", "No visibility into backlog"] },
      { name: "Marcus", role: "Founder", description: "Still answers tickets himself and wants to delegate.", goals: ["Hand off support safely"], painPoints: ["Context lives in his inbox", "Tools feel heavy"] },
    ],
    painPoints: ["Two people answer the same email", "No record of past conversations", "Repeated questions", "Reporting is manual"],
    journey: [
      { stage: "Awareness", customerAction: "Searches for shared inbox alternatives", touchpoints: ["Blog", "Review sites"], friction: "Little comparison content" },
      { stage: "Evaluation", customerAction: "Reads pricing and starts trial", touchpoints: ["Pricing page", "Product tour"], friction: "Plan differences are hard to scan" },
      { stage: "Onboarding", customerAction: "Connects mailbox and invites team", touchpoints: ["Setup wizard"], friction: null },
      { stage: "Expansion", customerAction: "Adds seats and chat", touchpoints: ["In-app prompts"], friction: "Missing integrations" },
    ],
    swot: {
      strengths: [sw("Fast setup", "Teams report going live within a day.", "A strong wedge against heavier suites.", ["BA-S4"]), sw("Focused product", "Four modules that work together.", "Lower training cost for buyers.", ["BA-S3"])],
      weaknesses: [sw("Few integrations", "Reviewers ask for more connectors.", "Deals stall with larger teams.", ["BA-S4"]), sw("Basic reporting", "Reports cover volume but not quality.", "Managers cannot prove team value.", ["BA-S4"])],
      opportunities: [sw("AI-assisted drafting", "Help centre content can power reply drafts.", "Higher tier with clear value."), sw("Agency channel", "Agencies manage support for many clients.", "One sale can become several accounts.")],
      threats: [sw("Suite consolidation", "Larger platforms bundle help desks.", "Price pressure in mid-market."), sw("AI-first entrants", "New tools lead with automation.", "Buyer expectations are rising.")],
    },
    operationalImprovements: [t("Tag reasons for lost deals", "Capture why evaluations end so the roadmap follows evidence."), t("Automate trial follow-ups", "Trigger help based on the setup step where a trial stalls.")],
    keyInsights: [t("Speed is the strongest asset", "Setup speed is praised by users but barely used in marketing.", ["BA-S4"]), t("Ceiling is integrations", "Growth beyond small teams depends on connectors.", ["BA-S4"])],
  }, ["No financial data is modelled."]);

// ---------- Competitors ----------
const comp = (name: string, slug: string, type: "direct" | "indirect", description: string, coreOffering: string, keyFeatures: string[], pricingSummary: string | null, strengths: string[], weaknesses: string[], sid: string) =>
  ({ name, website: `https://${slug}.example.com/`, type, description, targetCustomers: "Small and mid-size service teams", coreOffering, keyFeatures, pricingSummary, positioning: description, differentiators: strengths.slice(0, 1), strengths, weaknesses, customerFeedback: [], sourceIds: [sid] });
const F = ["Shared inbox", "Knowledge base", "Live chat", "AI reply drafts", "CRM integrations", "Advanced reporting"];
const row = (company: string, v: string, isTarget = false) => ({ company, isTarget, values: Object.fromEntries(F.map((f, i) => [f, ({ y: "yes", p: "partial", n: "no", u: "unknown" } as const)[v[i] as "y"]])) });

write("competitor-researcher",
  [["HelpHarbor", "helpharbor"], ["TicketLoom", "ticketloom"], ["ReplyNest", "replynest"], ["ChatAnchor", "chatanchor"], ["InboxOrchard", "inboxorchard"]]
    .map(([n, s], i) => src(`CR-S${i + 1}`, `${n} website`, `https://${s}.example.com/`, "official website", `Fictional product and pricing information for ${n}.`)),
  [
    fnd("CR-F1", "Rivals lead with AI", "Three of five sample competitors advertise AI reply drafting.", ["CR-S1", "CR-S2", "CR-S4"]),
    fnd("CR-F2", "Simplicity is underclaimed", "No sample competitor makes a time-to-setup promise.", ["CR-S1", "CR-S3"], "Analytical inference", "Medium"),
  ],
  [
    rec("CR-R1", "Publish honest comparison pages", "marketing", "High", "High", "Medium", 30, "Buyers comparing tools find no NovaDesk point of view.", "Create comparison pages for the three direct rivals.", ["Collect public facts", "Write side-by-side pages", "Review quarterly"], "Content Marketer", "Trial signups from comparison pages", ["CR-S1", "CR-S2", "CR-S3"]),
    rec("CR-R2", "Own the agency segment", "sales", "Medium", "Medium", "Medium", 90, "Agencies are poorly served by per-inbox limits.", "Offer multi-client workspaces and partner terms.", ["Interview five agencies", "Define workspace model", "Launch partner page"], "Partnerships", "Active agency partners", []),
  ],
  {
    competitors: [
      comp("HelpHarbor", "helpharbor", "direct", "Broad help desk for growing support teams.", "Ticketing suite", ["Ticketing", "Automation", "AI drafts"], "From $29 per user per month, billed annually", ["Deep automation", "Many integrations"], ["Longer setup", "Busy interface"], "CR-S1"),
      comp("TicketLoom", "ticketloom", "direct", "Workflow-heavy ticketing for operations teams.", "Ticketing and workflows", ["Workflows", "SLA rules", "Reporting"], "From $39 per user per month, billed annually", ["Strong reporting"], ["Higher entry price"], "CR-S2"),
      comp("ReplyNest", "replynest", "direct", "Lightweight shared inbox.", "Shared inbox", ["Shared inbox", "Tags"], "From $15 per user per month, billed annually", ["Low price", "Very simple"], ["No knowledge base"], "CR-S3"),
      comp("ChatAnchor", "chatanchor", "indirect", "Chat-first engagement tool.", "Website chat and bots", ["Live chat", "Bots"], "Flat $99 per account per month", ["Excellent chat"], ["Weak email handling"], "CR-S4"),
      comp("InboxOrchard", "inboxorchard", "indirect", "Team email client with assignment.", "Team email", ["Shared labels", "Assignments"], null, ["Familiar email feel"], ["No ticket metrics"], "CR-S5"),
    ],
    featureMatrix: { features: F, rows: [row("NovaDesk", "yyynpp", true), row("HelpHarbor", "yyyyyp"), row("TicketLoom", "yypyyy"), row("ReplyNest", "ynnnpn"), row("ChatAnchor", "pnyynp"), row("InboxOrchard", "ynnupn")] },
    advantages: ["Faster setup than full suites", "Includes a knowledge base that the cheapest rival lacks"],
    disadvantages: ["No AI drafting yet", "Fewer CRM integrations"],
    underservedSegments: ["Agencies supporting several clients", "Founder-led support teams"],
    marketGaps: [t("Simple tool with AI included", "AI drafting tends to come with heavier suites.", ["CR-S1", "CR-S2"])],
    differentiationOpportunities: ["Time-to-value guarantee", "Human-approved AI drafts at no per-resolution fee"],
    positioningRecommendations: ["Position as the help desk a small team finishes setting up."],
    positioning: {
      xAxis: "Ease of setup", yAxis: "Feature breadth",
      rubric: "Analyst judgement on a 1–5 scale from public feature pages. Setup: 5 = self-serve in a day, 1 = needs consultants. Breadth: count of the six matrix features (1 = one or fewer, 5 = five or more). Qualitative, not measured.",
      points: [["NovaDesk", 5, 3], ["HelpHarbor", 3, 5], ["TicketLoom", 2, 5], ["ReplyNest", 5, 1], ["ChatAnchor", 4, 2], ["InboxOrchard", 4, 1]].map(([company, x, y]) => ({ company: company as string, x: x as number, y: y as number, rationale: "Rubric applied to the sample feature matrix.", isTarget: company === "NovaDesk" })),
    },
  }, ["Market share, revenue and traffic are intentionally not estimated."]);

// ---------- SEO ----------
const chk = (i: number, category: string, name: string, status: string, note: string) => ({ id: `SEO-C${i}`, category, name, status, note, sourceIds: status === "not_assessed" ? [] : ["SEO-S1"] });
const issue = (i: number, title: string, severity: string, effort: L, description: string, evidence: string, businessImpact: string, solution: string, page = "/") =>
  ({ id: `SEO-I${i}`, title, severity, effort, description, evidence, businessImpact, solution, sourceUrl: `${site}${page}` });

write("seo-analyst",
  [src("SEO-S1", "NovaDesk homepage", `${site}/`, "official website", "Homepage title, headings and content."), src("SEO-S2", "NovaDesk blog", `${site}/blog`, "official website", "Blog index with a handful of older posts.")],
  [fnd("SEO-F1", "Homepage title is brand only", "The title does not describe the product category.", ["SEO-S1"]), fnd("SEO-F2", "Blog cadence has stalled", "The blog shows few posts and no comparison content.", ["SEO-S2"])],
  [
    rec("SEO-R1", "Rewrite homepage title and description", "website", "High", "Medium", "Low", 30, "Search snippets do not say what NovaDesk does.", "Use category language in title, description and H1.", ["Draft variants", "Publish", "Review in search console after four weeks"], "Marketing Lead", "Homepage click-through rate", ["SEO-S1"]),
    rec("SEO-R2", "Build a shared-inbox content cluster", "marketing", "Medium", "High", "Medium", 60, "No content answers evaluation-stage searches.", "One pillar guide plus supporting articles.", ["Outline cluster", "Publish pillar", "Add internal links"], "Content Marketer", "Organic trial signups", ["SEO-S2"], ["SEO-R1"]),
  ],
  {
    checks: [
      chk(1, "Metadata", "Descriptive page title", "failed", "Title is the brand name only."), chk(2, "Metadata", "Meta description", "failed", "No description observed."),
      chk(3, "Structure", "Single clear H1", "passed", "One H1 present."), chk(4, "Structure", "Logical subheadings", "passed", "Sections use subheadings."),
      chk(5, "URLs", "Readable URL structure", "passed", "Short descriptive paths."), chk(6, "Content", "Depth on key pages", "failed", "Product page is thin."),
      chk(7, "Crawling", "XML sitemap available", "passed", "Sample sitemap found."), chk(8, "Crawling", "robots.txt available", "passed", "Sample file found."),
      chk(9, "Accessibility", "Image alternative text", "not_assessed", "Raw HTML was not available."), chk(10, "Structured data", "Schema markup", "not_assessed", "Cannot be verified from converted page text."),
      chk(11, "Performance", "Core Web Vitals", "not_assessed", "Requires a measurement tool."),
    ],
    issues: [
      issue(1, "Title does not describe the product", "High", "Low", "The homepage title is only the brand name.", "Observed title: 'NovaDesk'.", "Lower relevance and click-through for category searches.", "Include 'help desk' and 'shared inbox' in the title."),
      issue(2, "Meta description missing", "Medium", "Low", "No description was observed.", "Sample homepage has no description text.", "Search engines choose their own snippet.", "Write a 150-character description with the setup promise."),
      issue(3, "Product page is thin", "Medium", "Medium", "Feature descriptions are one line each.", "Sample product page content.", "Fewer matching queries and weaker persuasion.", "Add a section per module with examples.", "/product"),
      issue(4, "No comparison or alternative pages", "High", "Medium", "Evaluation-stage searches have no landing page.", "Sample blog and navigation.", "Competitors capture comparison traffic.", "Publish comparison pages.", "/blog"),
      issue(5, "Blog posts lack internal links", "Low", "Low", "Posts do not link to product pages.", "Sample blog posts.", "Weaker journey from content to trial.", "Add contextual links.", "/blog"),
    ],
    keywords: ([["shared inbox software", "Commercial"], ["help desk for small teams", "Commercial"], ["customer support software for SaaS", "Commercial"], ["shared mailbox alternative", "Commercial"], ["how to manage support email as a team", "Informational"], ["knowledge base software", "Commercial"], ["first response time best practices", "Informational"]] as const).map(([keyword, intent], i) => ({ keyword, intent, rationale: "Matches the product category and audience. No search volume is claimed.", priority: i < 4 ? "High" as const : "Medium" as const })),
    contentGaps: ["Comparison pages", "Migration guides", "Use-case pages for agencies"],
    blogTopics: [["Shared inbox vs help desk: when to switch", "shared mailbox alternative"], ["A support setup you can finish in one day", "help desk for small teams"], ["Measuring first response time without a data team", "first response time best practices"], ["Writing help articles that cut repeat tickets", "knowledge base software"]].map(([title, targetKeyword]) => ({ title, targetKeyword, intent: "Informational" })),
    suggestedTitle: "NovaDesk — Shared Inbox & Help Desk for Small SaaS Teams",
    suggestedMetaDescription: "Give your team one place to answer customers. Shared inbox, knowledge base and chat, set up in a day.",
    contentStructure: ["Outcome-led hero", "Problem with shared email", "Three product modules", "Setup in one day", "Proof from customers", "Pricing summary", "FAQ"],
    plan: [{ period: "Week 1", actions: ["Fix title, description and H1"] }, { period: "Week 2", actions: ["Expand the product page", "Add internal links"] }, { period: "Week 3", actions: ["Publish first comparison page"] }, { period: "Week 4", actions: ["Publish pillar guide", "Set up measurement"] }],
  }, ["No rankings, traffic, backlinks or performance scores are reported."]);

// ---------- Marketing ----------
write("marketing-strategist",
  [src("MS-S1", "NovaDesk homepage", `${site}/`, "official website", "Messaging centres on 'support made simple'."), src("MS-S2", "NovaDesk blog", `${site}/blog`, "official website", "Occasional posts; no email capture observed.")],
  [fnd("MS-F1", "Messaging is generic", "'Support made simple' does not distinguish from rivals.", ["MS-S1"], "Analytical inference", "Medium"), fnd("MS-F2", "No email capture on the blog", "Readers have no next step besides a trial.", ["MS-S2"])],
  [
    rec("MS-R1", "Add a lead magnet and nurture sequence", "marketing", "High", "Medium", "Low", 30, "Visitors who are not ready to trial are lost.", "Offer a support inbox checklist with a five-email sequence.", ["Write checklist", "Add form", "Automate sequence"], "Marketing Lead", "Email signups per week", ["MS-S2"]),
    rec("MS-R2", "Launch a customer referral programme", "marketing", "Low", "Medium", "Medium", 90, "Happy customers have no reason to refer.", "Give account credit to both sides.", ["Define reward", "Add in-app prompt"], "Growth Lead", "Referred trials", []),
    rec("MS-R3", "Qualify inbound demo requests automatically", "ai_automation", "Medium", "Medium", "Low", 60, "Founders spend time on poor-fit leads.", "Score form answers and route large accounts to sales.", ["Define fit rules", "Connect form to CRM", "Review weekly"], "Revenue Operations", "Time to first sales reply", []),
  ],
  {
    overview: "Lead with the one-day setup promise, capture evaluation-stage demand with comparison content, and nurture visitors who are not ready to trial.",
    positioning: "Current messaging says simple. Recommended: the help desk a small team finishes setting up today.",
    observations: [t("Homepage promise is broad", "Simplicity is claimed without proof.", ["MS-S1"]), t("Content is product news", "Little content answers buyer questions.", ["MS-S2"])],
    channels: [
      strat("Search content", "Capture evaluation demand", "Support leads", ["Publish comparison pages", "Build a topic cluster"], ["Writer", "Product input"], "High", "Medium", "High", "Organic trials"),
      strat("Review sites", "Build trust during evaluation", "Buyers comparing tools", ["Ask happy customers for reviews", "Answer every review"], ["Customer success time"], "Medium", "Low", "Medium", "New reviews per month"),
      strat("Agency partnerships", "Reach many end accounts", "Support and dev agencies", ["Create partner terms", "Recruit five pilots"], ["Partner owner"], "Medium", "High", "Low", "Partner-sourced accounts"),
    ],
    funnel: [
      { stage: "Awareness", goal: "Be found for shared inbox problems", tactics: ["Search content", "LinkedIn posts"], kpis: ["Qualified visits"] },
      { stage: "Consideration", goal: "Show fit quickly", tactics: ["Comparison pages", "Two-minute tour"], kpis: ["Tour completions"] },
      { stage: "Conversion", goal: "Start and finish setup", tactics: ["Guided trial"], kpis: ["Trial activation rate"] },
      { stage: "Retention", goal: "Expand usage", tactics: ["Health reviews", "Feature emails"], kpis: ["Seat expansion"] },
    ],
    campaigns: ["Live in a Day challenge", "Goodbye Shared Password", "Founder Handoff Week", "Switch Without the Weekend", "Answer Once"].map((n, i) => strat(n, i < 2 ? "Drive trials" : "Drive evaluation", "Small SaaS teams", ["Create landing page", "Promote on LinkedIn and email"], ["Landing page", "Design"], i < 2 ? "High" : "Medium", i === 3 ? "Medium" : "Low", i < 2 ? "High" : "Medium", "Campaign trial signups")),
    socialIdeas: ["Before and after of a messy inbox", "60-second setup clip", "Support reply teardown", "Founder handoff story", "Checklist carousel", "Myth: you need a big help desk", "Customer question of the week", "First response time explainer", "Behind the roadmap", "Agency workflow tour"].map((title, i) => ({ title, platform: i % 3 === 2 ? "YouTube Shorts" : "LinkedIn", format: i % 3 === 2 ? "Short video" : "Post", hook: `${title}: what small support teams get wrong` })),
    adConcepts: [["Duplicate replies", "Two people. One customer. Oops."], ["One day", "Your help desk, live by tonight"], ["Founder handoff", "Get support out of your inbox"], ["Plain pricing", "One seat price, no surprises"], ["Migration", "Switch help desks without losing history"]].map(([title, headline]) => ({ title, headline, body: "NovaDesk gives your team one clear queue for every customer question.", audience: "B2B SaaS support leads", channel: "LinkedIn" })),
    leadMagnets: [t("Support inbox checklist", "Twenty checks before adding a second support person."), t("First-reply calculator", "Estimate backlog from your own numbers."), t("Help article templates", "Ten ready-to-edit article outlines.")].map(({ title, description }) => ({ title, description })),
    emailCampaigns: [["Welcome", "Your first 10 minutes", "Activate"], ["Stalled setup", "Stuck on the mailbox step?", "Recover"], ["Proof", "How a four-person team runs support", "Convert"], ["Expansion", "Add chat in two clicks", "Expand"], ["Win-back", "What changed since you left", "Reactivate"]].map(([name, subject, purpose]) => ({ name, subject, purpose, audience: "Trial and customer contacts" })),
    landingPage: [strat("Show the setup timeline above the fold", "Raise trial starts", "New visitors", ["Add three-step visual", "A/B test headline"], ["Designer"], "High", "Low", "High", "Visit-to-trial rate")],
    kpis: [{ name: "Activation rate", definition: "Trials that send a first reply within 48 hours ÷ all trials" }, { name: "Qualified trials", definition: "Trials from companies matching the target profile" }],
    automations: [{ title: "Trial nudges", description: "Email based on the incomplete setup step.", problem: "Stalled onboarding" }, { title: "Knowledge base assistant", description: "Suggest articles before a ticket is sent.", problem: "Repeat questions" }],
    plan: [{ period: "Days 1–7", actions: ["Rewrite hero message", "Instrument activation"] }, { period: "Days 8–14", actions: ["Publish checklist and form"] }, { period: "Days 15–21", actions: ["Run Live in a Day campaign"] }, { period: "Days 22–30", actions: ["Review results", "Choose next channel"] }],
  }, ["No ad spend, conversion rate or acquisition cost is assumed."]);

// ---------- Pricing ----------
const price = (company: string, name: string, priceType: string, amount: number | null, unit: string | null, annual: boolean | null, sid: string, url: string, limits: string[], features: string[]) =>
  ({ company, name, priceType, amount, currency: priceType === "published" || priceType === "free" ? "USD" : null, interval: priceType === "published" || priceType === "free" ? "month" : null, unit, annualBillingRequired: annual, limits, features, valueProposition: null, observedDate: day, sourceUrl: url, sourceIds: [sid] });
const own = `${site}/pricing`;

write("pricing-analyst",
  [
    src("PA-S1", "NovaDesk pricing", own, "pricing page", "Free, Starter, Growth and Enterprise tiers."),
    ...["helpharbor", "ticketloom", "replynest", "chatanchor", "inboxorchard"].map((s, i) => src(`PA-S${i + 2}`, `${s} pricing`, `https://${s}.example.com/pricing`, "pricing page", "Fictional sample pricing.")),
  ],
  [fnd("PA-F1", "Annual billing gives a discount", "Starter is $19 billed annually or $24 monthly.", ["PA-S1"]), fnd("PA-F2", "Enterprise is quote-only", "No public Enterprise price.", ["PA-S1"])],
  [
    rec("PA-R1", "Make plan differences scannable", "pricing", "High", "Medium", "Low", 30, "Buyers cannot quickly see what Growth adds.", "Add a comparison table and a recommended plan.", ["List differences", "Design table", "Add FAQ"], "Product Marketing", "Pricing page to trial rate", ["PA-S1"]),
    rec("PA-R2", "Test an AI drafting add-on", "pricing", "Medium", "High", "Medium", 90, "No route to earn more from heavy users.", "Offer drafting as a per-user add-on.", ["Survey customers", "Pilot with ten accounts", "Set price from results"], "Founder", "Add-on attach rate", ["PA-S1", "PA-S2"], ["BA-R3"]),
  ],
  {
    model: "Per-user subscription with a free tier and quote-based Enterprise",
    transparency: { level: "partial", notes: "Self-serve tiers are public; Enterprise requires contact." },
    freePlan: true, freeTrial: "14 days on Growth", enterprise: "Custom quote",
    plans: [
      price("NovaDesk", "Free", "free", 0, "per_user", null, "PA-S1", own, ["2 users", "1 mailbox"], ["Shared inbox"]),
      price("NovaDesk", "Starter (annual)", "published", 19, "per_user", true, "PA-S1", own, ["3 mailboxes"], ["Shared inbox", "Knowledge base"]),
      price("NovaDesk", "Starter (monthly)", "published", 24, "per_user", false, "PA-S1", own, ["3 mailboxes"], ["Shared inbox", "Knowledge base"]),
      price("NovaDesk", "Growth (annual)", "published", 49, "per_user", true, "PA-S1", own, ["Unlimited mailboxes"], ["Chat widget", "Reports", "Automations"]),
      price("NovaDesk", "Growth (monthly)", "published", 59, "per_user", false, "PA-S1", own, ["Unlimited mailboxes"], ["Chat widget", "Reports", "Automations"]),
      price("NovaDesk", "Enterprise", "quote", null, null, null, "PA-S1", own, [], ["SSO", "Success manager"]),
    ],
    competitorPlans: [
      price("HelpHarbor", "Team", "published", 29, "per_user", true, "PA-S2", "https://helpharbor.example.com/pricing", [], ["Ticketing"]),
      price("TicketLoom", "Standard", "published", 39, "per_user", true, "PA-S3", "https://ticketloom.example.com/pricing", [], ["Workflows"]),
      price("ReplyNest", "Basic", "published", 15, "per_user", true, "PA-S4", "https://replynest.example.com/pricing", [], ["Shared inbox"]),
      price("ChatAnchor", "Business", "published", 99, "flat", false, "PA-S5", "https://chatanchor.example.com/pricing", [], ["Live chat"]),
      price("InboxOrchard", "Teams", "unavailable", null, null, null, "PA-S6", "https://inboxorchard.example.com/pricing", [], []),
    ],
    featureComparison: { plans: ["Free", "Starter", "Growth", "Enterprise"], rows: [{ feature: "Shared inbox", values: ["Yes", "Yes", "Yes", "Yes"] }, { feature: "Knowledge base", values: ["No", "Yes", "Yes", "Yes"] }, { feature: "Live chat", values: ["No", "No", "Yes", "Yes"] }, { feature: "SSO", values: ["No", "No", "No", "Yes"] }] },
    observations: [t("Entry price sits mid-market", "Starter is above ReplyNest and below HelpHarbor on the same per-user, annual basis.", ["PA-S1", "PA-S2", "PA-S4"])],
    upsell: ["Prompt Starter teams to Growth when they enable chat"], crossSell: ["Guided migration service"], monetizationGaps: ["No paid add-ons", "No agency plan"],
    pageImprovements: ["Show annual and monthly toggle", "State Enterprise starting conditions", "Add plan FAQ"],
    experiments: [{ name: "Recommended plan highlight", hypothesis: "Highlighting Growth raises its share of trials.", design: "Split pricing page traffic for four weeks.", metric: "Growth plan selection rate" }, { name: "Agency bundle", hypothesis: "Agencies prefer pooled seats.", design: "Offer to five agencies.", metric: "Accounts activated" }],
    packaging: ["Add an AI drafting add-on", "Create an agency bundle"],
  }, ["All prices are invented for demonstration."]);

const summary = Summary.parse({
  schemaVersion: "1.0", reportId,
  executiveSummary: "NovaDesk (fictional) has a clear strength — teams can set it up in a day — that its marketing barely uses. The fastest gains are sharper positioning, comparison content and a clearer pricing page. Longer-term growth depends on integrations and AI-assisted replies.",
  topInsights: [t("Setup speed is the wedge", "Praised by users and unclaimed by competitors.", ["BA-S4", "CR-S1"]), t("Evaluation content is missing", "No comparison pages for buyers.", ["SEO-S2"]), t("AI is becoming expected", "Several rivals advertise AI drafting.", ["CR-S1", "CR-S2"]), t("Integrations cap expansion", "Reviewers ask for more connectors.", ["BA-S4"]), t("Pricing needs clarity", "Plan differences are hard to scan.", ["PA-S1"])],
  topOpportunities: [
    { title: "Own 'live in a day'", description: "Make it the headline and prove it.", recommendationIds: ["BA-R1", "SEO-R1"] },
    { title: "Capture comparison demand", description: "Publish honest comparison pages.", recommendationIds: ["CR-R1"] },
    { title: "Clarify pricing", description: "Table, recommended plan, FAQ.", recommendationIds: ["PA-R1"] },
    { title: "Assisted replies", description: "Human-approved AI drafts.", recommendationIds: ["BA-R3", "PA-R2"] },
    { title: "Unblock mid-market", description: "Ship key integrations.", recommendationIds: ["BA-R2"] },
  ],
  criticalWeaknesses: [t("Few integrations", "Blocks larger teams.", ["BA-S4"]), t("Search presence is weak on category terms", "Title and content do not name the category.", ["SEO-S1"])],
  nextActions: ["Rewrite homepage title and hero", "Start the first comparison page", "Redesign the pricing table", "Instrument trial activation"],
  conflicts: [{ topic: "How simple should NovaDesk stay?", description: "Integration demand pulls toward complexity while positioning relies on simplicity.", resolution: "Add integrations as optional one-click connectors, outside the default setup." }],
  limitations: ["This is a fictional demonstration report."],
  roadmap: { day30: [], day60: [], day90: [] },
});

writeJsonAtomic(path.join(dir, "input.json"), input);
writeJsonAtomic(path.join(dir, "summary.json"), summary);
const status = newStatus(reportId, date);
status.state = "completed";
status.events = [{ at: date, message: "Demo data seeded (no agents were run)" }];
for (const a of AGENTS) status.agents[a] = { ...status.agents[a]!, state: "completed" };
writeJsonAtomic(path.join(dir, "status.json"), status);
writeJsonAtomic(path.join(dir, "report.json"), consolidate(input, readOutputs(dir, reportId), summary, { isDemo: true, now: date }));
console.log(`Demo report written to ${path.relative(process.cwd(), dir)}`);
