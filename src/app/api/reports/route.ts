import { listReports } from "@/lib/reports/store";
export const dynamic = "force-dynamic";
export const GET = () => Response.json({ reports: listReports() }, { headers: { "cache-control": "no-store" } });
