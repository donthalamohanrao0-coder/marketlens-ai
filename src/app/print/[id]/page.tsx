import { notFound } from "next/navigation";
import { loadReport, readProgress } from "@/lib/reports/store";
import { PrintReport } from "@/components/print-report";
export const dynamic = "force-dynamic";
export default async function PrintPage({ params }: { params: Promise<{ id: string }> }) {
  const report = loadReport((await params).id);
  if (!report) notFound();
  return <PrintReport report={report} done={readProgress(report.reportId)} />;
}
