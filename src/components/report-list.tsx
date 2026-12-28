"use client";
import Link from "next/link";
import { useState } from "react";
import { Download, FileText, PlusCircle, Printer } from "lucide-react";
import type { ReportListItem } from "@/lib/reports/store";
import { fmtDate } from "@/lib/utils";
import { Filter, PageTitle } from "./common";
import { Badge, Card, buttonVariants } from "./ui";

export const STATUS = { completed: ["good", "Completed"], partial: ["warn", "Partial"], in_progress: ["accent", "In progress"], failed: ["bad", "Failed"] } as const;

export function ReportList({ reports }: { reports: ReportListItem[] }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");
  const real = reports.filter((r) => !r.isDemo);
  const shown = reports
    .filter((r) => (status === "all" || r.status === status) && `${r.businessName} ${r.domain} ${r.market}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (sort === "newest" ? 1 : -1) * b.researchDate.localeCompare(a.researchDate));
  const newButton = <Link href="/new" className={buttonVariants({ variant: "primary", size: "md" })}><PlusCircle size={16} /> New analysis</Link>;

  return (
    <>
      <PageTitle title="All Reports" sub="Every research report on this machine.">{newButton}</PageTitle>
      <div className="mb-4 grid grid-cols-3 gap-3">
        {[["Your reports", real.length], ["Completed", real.filter((r) => r.status === "completed").length], ["Partial", real.filter((r) => r.status === "partial").length]].map(([k, v]) => (
          <Card key={k}><p className="text-3xl font-semibold">{v}</p><p className="text-xs text-muted">{k}</p></Card>
        ))}
      </div>
      {!real.length && (
        <Card className="mb-4 py-10 text-center">
          <FileText className="mx-auto text-muted" />
          <p className="mt-2 font-semibold">No research reports yet</p>
          <p className="mx-auto mb-4 max-w-md text-sm text-muted">Create a command, run it in Claude Code, and the report appears here automatically. The demo below is available to explore now.</p>
          {newButton}
        </Card>
      )}
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <input className="field !w-64" placeholder="Search by name, domain or market" aria-label="Search reports" value={q} onChange={(e) => setQ(e.target.value)} />
        <Filter label="Status" value={status} options={["completed", "partial", "in_progress", "failed"]} onChange={setStatus} />
        <label className="flex items-center gap-2 text-sm text-muted">Sort
          <select className="field !w-auto !py-1.5" value={sort} onChange={(e) => setSort(e.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select>
        </label>
      </div>
      <Card>
        <div className="overflow-x-auto">
          <table className="table">
            <thead><tr><th>Business</th><th>Market</th><th>Research date</th><th>Status</th><th>Agents</th><th>Sources</th><th>Actions</th></tr></thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.reportId}>
                  <td><Link href={`/reports/${r.reportId}/overview`} className="font-medium hover:text-accent">{r.businessName}</Link><p className="text-muted">{r.domain}</p>{r.isDemo && <Badge tone="warn">Demo report — fictional sample data</Badge>}</td>
                  <td>{r.market ?? "—"}</td><td className="whitespace-nowrap">{fmtDate(r.researchDate)}</td>
                  <td><Badge tone={STATUS[r.status][0]}>{STATUS[r.status][1]}</Badge></td>
                  <td>{r.agentsCompleted}/5</td><td>{r.sources}</td>
                  <td>
                    <div className="flex gap-2">
                      <Link className={buttonVariants()} href={`/reports/${r.reportId}/overview`}>Open</Link>
                      <Link className={buttonVariants({ variant: "ghost" })} href={`/print/${r.reportId}`} title="Export PDF" aria-label={`Export ${r.businessName} as PDF`}><Printer size={15} /></Link>
                      <a className={buttonVariants({ variant: "ghost" })} href={`/api/reports/${r.reportId}/download`} title="Download JSON" aria-label={`Download ${r.businessName} JSON`}><Download size={15} /></a>
                    </div>
                  </td>
                </tr>
              ))}
              {!shown.length && <tr><td colSpan={7} className="text-muted">No reports match your search.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
