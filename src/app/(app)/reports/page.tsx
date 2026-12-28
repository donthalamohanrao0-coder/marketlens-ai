import { listReports } from "@/lib/reports/store";
import { AutoRefresh } from "@/components/auto-refresh";
import { ReportList } from "@/components/report-list";
export const dynamic = "force-dynamic";
export default function ReportsPage() {
  return (<><AutoRefresh /><ReportList reports={listReports()} /></>);
}
