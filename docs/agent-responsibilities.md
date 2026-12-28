# Agent responsibilities

| Agent | Owns | Output | ID prefix | Does not do |
|---|---|---|---|---|
| business-analyst | Model, customers, value proposition, SWOT | business.json | BA | Competitor, SEO, pricing audits |
| competitor-researcher | Up to 5 direct + 3 indirect rivals, features, gaps | competitors.json | CR | Market share or traffic estimates |
| seo-analyst | On-page checks, issues, keywords, content plan | seo.json | SEO | Volumes, rankings, performance scores |
| marketing-strategist | Messaging, channels, funnel, campaigns | marketing.json | MS | Budget or conversion claims |
| pricing-analyst | Plans, comparable offers, experiments | pricing.json | PA | Private prices or margins |

All five: `model: inherit`; tools `Read, Write, Glob, Grep, WebSearch, WebFetch`; no Bash and no Agent tool.
The "write only your own file" rule is an instruction, not a sandbox: the Write tool itself is not
path-restricted. Validation catches wrong content, and Claude Code permission prompts let you watch writes.

To customize an agent, edit its file in `.claude/agents/`, then restart Claude Code. If you change the JSON
shape, also edit `src/lib/schemas/index.ts`, run `npm run schemas:generate`, and update the dashboard view.
