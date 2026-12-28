import { activity, listReports } from "@/lib/reports/store";
export const dynamic = "force-dynamic";
export function GET(req: Request) {
  const reports = listReports();
  const wanted = new URL(req.url).searchParams.get("report");
  // Empty workspaces that are not yet readable as reports are skipped by listReports.
  const id = reports.some((r) => r.reportId === wanted) ? wanted! : (reports.find((r) => r.status === "in_progress") ?? reports[0])?.reportId;
  return Response.json({ reports, current: id ? activity(id) : null }, { headers: { "cache-control": "no-store" } });
}
