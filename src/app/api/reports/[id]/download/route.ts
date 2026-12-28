import { loadReport } from "@/lib/reports/store";
export const dynamic = "force-dynamic";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const report = loadReport((await params).id);
  if (!report) return Response.json({ error: "Report not found" }, { status: 404 });
  return new Response(JSON.stringify(report, null, 2), {
    headers: { "content-type": "application/json", "content-disposition": `attachment; filename="marketlens-${report.reportId}.json"`, "cache-control": "no-store" },
  });
}
