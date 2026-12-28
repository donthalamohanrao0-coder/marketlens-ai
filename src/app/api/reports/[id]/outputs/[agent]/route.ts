import { AGENTS, type AgentName } from "@/lib/schemas";
import { reportDir } from "@/lib/reports/paths";
import { readAgentOutput } from "@/lib/reports/validate";
export const dynamic = "force-dynamic";
export async function GET(_: Request, { params }: { params: Promise<{ id: string; agent: string }> }) {
  const { id, agent } = await params;
  const dir = reportDir(id);
  if (!dir || !AGENTS.includes(agent as AgentName)) return Response.json({ error: "Not found" }, { status: 404 });
  const result = readAgentOutput(dir, agent as AgentName, id);
  if (result.ok) return Response.json(result.data, { headers: { "cache-control": "no-store" } });
  return Response.json({ error: result.missing ? "No output yet" : "Output failed validation", details: result.errors }, { status: result.missing ? 404 : 422 });
}
