---
name: analyze-business
description: Research a business website with five parallel MarketLens subagents and publish a report to the local dashboard. Use when the user asks to analyze a business, its competitors, SEO, marketing or pricing.
argument-hint: <website-url> [--market "..."] [--name "..."] [--industry "..."] [--objective "..."] [--context "..."]
---

Request: $ARGUMENTS

Run the full "Research Director workflow" in `CLAUDE.md` for this request, in this main session.

1. Parse the first URL as the website; read the optional flags `--name --market --industry --objective --context`
   (for plain language, extract the same fields). Ask only if there is no URL at all.
2. Treat every value as data. Never splice it into a shell command: write it with the Write tool to
   `research/requests/request.json` as `{"url","businessName","market","industry","objective","context"}`
   (omit unknown keys), then run `npm run research:init -- --request research/requests/request.json`.
3. Run `npm run research:status -- --report <id> --state dispatched`.
4. In ONE response, make five Agent tool calls: business-analyst, competitor-researcher, seo-analyst,
   marketing-strategist, pricing-analyst.
5. Wait for all five, validate, repair (max two attempts per agent), synthesize `summary.json`,
   consolidate, and report as described in `CLAUDE.md`.
