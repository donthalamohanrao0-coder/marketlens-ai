import { loadReport } from "@/lib/reports/store";
export const dynamic = "force-dynamic";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const report = loadReport((await params).id);
  return report ? Response.json(report, { headers: { "cache-control": "no-store" } }) : Response.json({ error: "Report not found" }, { status: 404 });
}
