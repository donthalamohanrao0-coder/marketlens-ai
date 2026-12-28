# MarketLens AI
**Your AI-powered business intelligence team.** A Build with Mohan project.

Give Claude Code a business website. Five custom subagents research it in parallel; the main session
validates and combines their work; a local dashboard shows the report and exports it.
No API keys, database or paid services beyond your Claude Code access.

## Requirements
macOS (or Linux), Node.js 22+, Claude Code with web search and fetch, a modern browser.

## Install and start
```bash
npm install
npm run seed-demo     # optional: rebuild the fictional NovaDesk demo
npm run dev           # prints the URL; uses the next free port if 3000 is busy
```

## Create a research report
Open Claude Code **in this folder** (restart it if it was open before the agents existed), then:
```
/analyze-business https://cal.com
/analyze-business https://www.notion.com --market "India"
/analyze-business https://www.hubspot.com --objective "Find growth opportunities"
```
Plain language also works: "Analyze https://cal.com for the United States market."
The **New Analysis** page builds the command for you.

Claude Code will ask permission for web access, file writes and `npm run` commands the first time. Approve them,
or add your own allow rules in `.claude/settings.json` if you want an uninterrupted recording:
```json
{ "permissions": { "allow": ["WebSearch", "WebFetch", "Write(research/**)", "Bash(npm run research:*)"] } }
```
`WebFetch` and `WebSearch` rules apply to the whole project, so add them only if you accept that.

## How the five subagents work
Each is a Markdown file in `.claude/agents/` with its own instructions, tools and context window. See
`docs/agent-responsibilities.md`. Check they are loaded by asking Claude Code to "list the available
subagent types", or with the `/agents` command where available.

## Parallel delegation
`CLAUDE.md` tells the main session to send all five Agent tool calls in one response. Claude Code decides how
many actually run at once. Subagents never read each other's results.

## Where data lives
`research/reports/<report-id>/`: `input`, `status`, five agent files, `summary`, `report` (all `.json`).
New reports appear in the dashboard without rebuilding. Set `MARKETLENS_DATA_DIR` to use another folder.

## Export
- **PDF:** *Export PDF* → *Print / Save as PDF* → Save as PDF, A4, background graphics on.
- **Data:** *Download JSON*.

## Scripts
`dev`, `build`, `start`, `lint`, `typecheck`, `test`, `test:e2e` (run `build` first; uses Google Chrome),
`validate-reports`, `seed-demo`, `schemas:generate`, `research:init|status|validate|consolidate`.

## Troubleshooting
| Problem | Fix |
|---|---|
| Agent type not found | Start Claude Code in this folder and restart it; check the YAML at the top of each agent file |
| `/analyze-business` missing | Same as above; the skill is `.claude/skills/analyze-business/SKILL.md` |
| Validation fails | `npm run research:validate -- --report <id>` lists exact errors; the Director asks that agent to repair |
| Partial report | One agent produced no valid output; see its limitations and Research Activity |
| Web fetch blocked | Approve the permission; some sites refuse automated fetching and are reported as limitations |
| `403 Forbidden host` | Open the app via `localhost` or `127.0.0.1` |
| `npm install` error `edgesOut` | Keep the included `.npmrc` (`legacy-peer-deps=true`) |
| `ENOSPC` | Free some disk space |

## Customizing agents
Edit the Markdown in `.claude/agents/` and restart Claude Code. Schema changes: see `docs/agent-responsibilities.md`.

## Limitations
Research quality depends on what public pages expose. Fetched pages arrive as converted text, so many
technical SEO checks show "Not assessed". Validation checks structure and references, not whether a source
really says what is claimed, so open key sources before relying on them.
