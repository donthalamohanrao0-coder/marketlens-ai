import { z } from "zod";
import { loadReport, saveProgress } from "@/lib/reports/store";
export const dynamic = "force-dynamic";
const Body = z.object({ actionId: z.string().max(60), completed: z.boolean() });
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) return Response.json({ error: "Cross-origin request refused" }, { status: 403 });
  if (!req.headers.get("content-type")?.startsWith("application/json")) return Response.json({ error: "JSON required" }, { status: 415 });
  const report = loadReport((await params).id);
  if (!report) return Response.json({ error: "Report not found" }, { status: 404 });
  const body = Body.safeParse(await req.json().catch(() => null));
  if (!body.success || !report.recommendations.some((r) => r.id === body.data.actionId)) return Response.json({ error: "Unknown action" }, { status: 400 });
  return Response.json({ done: saveProgress(report.reportId, body.data.actionId, body.data.completed) });
}
