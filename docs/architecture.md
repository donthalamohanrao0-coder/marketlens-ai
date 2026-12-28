# Architecture

Two parts that only communicate through files.

```
You ─► Claude Code (Research Director, CLAUDE.md + /analyze-business)
          │ 1. research:init  → research/reports/<id>/input.json, status.json
          │ 2. five Agent tool calls in one response (parallel, isolated contexts)
          │      business-analyst ─► business.json
          │      competitor-researcher ─► competitors.json
          │      seo-analyst ─► seo.json
          │      marketing-strategist ─► marketing.json
          │      pricing-analyst ─► pricing.json
          │ 3. research:validate (Zod)   4. summary.json   5. research:consolidate → report.json
          ▼
     research/  ◄── reads ── Next.js dashboard (localhost only) ── PDF / JSON export
```

| Path | Purpose |
|---|---|
| `.claude/agents/`, `.claude/skills/` | Subagent definitions and the reusable command |
| `src/lib/schemas` | Single source of truth for every JSON file (Zod → TypeScript and JSON Schema) |
| `src/lib/reports` | Validation, deterministic consolidation, safe file access |
| `scripts/` | Commands the Research Director runs |
| `src/components/sections` | One view per dashboard page, reused by the print layout |
| `research/reports` | Your reports (git-ignored). `research/examples` holds the demo |
| `research/progress` | Ticked action-plan tasks, kept apart from evidence |

## Safety
- Dev and production servers bind to `127.0.0.1`; `src/proxy.ts` rejects other Host names.
- Report IDs are pattern-checked and only known file names are read; symlinks are not followed.
- The only write API saves task completion and refuses cross-origin requests.
- The browser never runs commands. The command form strips newlines, quotes and backticks.

## Consolidation
Sources with the same normalized URL are merged and references remapped. A missing or invalid agent file
makes the report `partial`; nothing is filled in. `report.json` is written to a temp file, then renamed.
