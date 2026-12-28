# YouTube tutorial guide

Before recording: `npm install`, `npm run dev`, restart Claude Code in this folder, browser zoom 100–110% at 1080p.
Do one private practice run so you know how long research takes and which permission prompts appear.

1. **Introduce it.** "One command, five AI specialists, one business report."
2. **Show the finished dashboard.** Open the NovaDesk demo: Overview, Competitors, Action Plan. Say clearly it is fictional sample data.
3. **Explain the folders.** `.claude/` is the AI team, `src/` is the dashboard, `research/` is where they meet.
4. **Open `.claude/agents/`.** Five files, five job descriptions.
5. **Explain YAML frontmatter.** `name` is how it is called, `description` helps Claude decide when to use it, `tools` is what it may touch, `model: inherit` uses your session's model.
6. **Explain permissions.** Researchers can search, read and write. They cannot run shell commands or create more agents. Folder ownership is by instruction.
7. **Introduce the five agents** using `docs/agent-responsibilities.md`.
8. **Start live research.** New Analysis → fill the form → Copy → paste into Claude Code.
9. **Watch parallel execution.** Point at the five Agent calls made together, then open Research Activity. It updates from real files, not animations.
10. **Inspect outputs.** Click *View output*, or open the JSON files.
11. **Explain context isolation.** Each subagent has a fresh context with only its brief. Its page reading does not fill the main conversation; it returns a short summary and a file.
12. **Explain synthesis.** The main session validates, repairs, resolves conflicts, writes `summary.json`; a script merges everything.
13. **Tour the report.** Click a citation number to show the evidence behind a claim. Show "Not assessed" and "Unavailable": honesty is a feature.
14. **Export** the PDF and JSON.
15. **Reuse it** with another website. No code changes.

Good teaching moment: a partial report. If one agent fails, the dashboard says so instead of inventing data.

## Optional visualization: Pixel Agents and Agent Flow
These are third-party VS Code extensions that visualize Claude Code activity: Pixel Agents shows agents as
animated characters; Agent Flow draws the orchestration as a live graph. Install them yourself from the
Extensions view if you want them, after checking the publisher and what access they ask for. Open them
before starting research. Features change between versions, so rehearse first. MarketLens AI does not need them.
