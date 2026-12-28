import { redirect } from "next/navigation";
export default async function ReportIndex({ params }: { params: Promise<{ id: string }> }) { redirect(`/reports/${(await params).id}/overview`); }
