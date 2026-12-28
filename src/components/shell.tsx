"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Activity, Banknote, BookOpen, Briefcase, FileText, Grid2x2, LayoutDashboard, ListChecks, Megaphone, Menu, PlusCircle, Search, Sprout, Swords, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReportListItem } from "@/lib/reports/store";

const workspace = [["/reports", "All Reports", FileText], ["/new", "New Analysis", PlusCircle], ["/activity", "Research Activity", Activity]] as const;
export const REPORT_PAGES = [
  ["overview", "Overview", LayoutDashboard], ["business", "Business Analysis", Briefcase], ["competitors", "Competitors", Swords],
  ["seo", "SEO Audit", Search], ["marketing", "Marketing Strategy", Megaphone], ["pricing", "Pricing Intelligence", Banknote],
  ["swot", "SWOT Analysis", Grid2x2], ["opportunities", "Growth Opportunities", Sprout], ["plan", "Action Plan", ListChecks], ["sources", "Sources", BookOpen],
] as const;

export const Logo = () => (
  <span className="flex items-center gap-2 font-semibold tracking-tight">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/icon.svg" alt="" width={26} height={26} /> MarketLens <span className="text-accent">AI</span>
  </span>
);

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reports, setReports] = useState<ReportListItem[]>([]);

  useEffect(() => {
    let live = true;
    fetch("/api/reports", { cache: "no-store" }).then((r) => r.json()).then((d) => live && setReports(d.reports)).catch(() => {});
    return () => { live = false; };
  }, [path]);

  const match = path.match(/^\/reports\/([^/]+)\/([^/]+)/);
  const current = reports.find((r) => r.reportId === match?.[1]) ?? reports[0];
  const section = match?.[2] ?? "overview";

  const link = (href: string, label: string, Icon: typeof FileText) => (
    <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={path === href ? "page" : undefined}
      className={cn("flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm text-slate-600 hover:bg-bg", path === href && "bg-accent-soft font-medium text-accent hover:bg-accent-soft")}>
      <Icon size={16} strokeWidth={1.75} /> {label}
    </Link>
  );
  const heading = (t: string) => <p className="mt-5 mb-1 px-2.5 text-[11px] font-semibold tracking-wider text-muted uppercase">{t}</p>;

  return (
    <div className="min-h-screen lg:pl-60">
      <aside className={cn("no-print fixed inset-y-0 left-0 z-30 flex w-60 flex-col border-r border-line bg-surface transition-transform lg:translate-x-0", open ? "translate-x-0" : "-translate-x-full")}>
        <div className="flex h-14 items-center justify-between border-b border-line px-4">
          <Link href="/reports"><Logo /></Link>
          <button type="button" className="lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu"><X size={18} /></button>
        </div>
        <nav className="flex-1 overflow-y-auto px-2 pb-4">
          {heading("Workspace")}
          {workspace.map(([h, l, I]) => link(h, l, I))}
          {heading("Intelligence")}
          {current ? (
            <>
              <p className="truncate px-2.5 pb-1 text-xs text-muted">{current.businessName}{current.isDemo ? " · demo" : ""}</p>
              {REPORT_PAGES.map(([slug, l, I]) => link(`/reports/${current.reportId}/${slug}`, l, I))}
            </>
          ) : <p className="px-2.5 text-sm text-muted">No report yet.</p>}
        </nav>
        <p className="border-t border-line px-4 py-3 text-xs text-muted">Build with Mohan</p>
      </aside>
      {open && <button type="button" aria-label="Close menu" className="no-print fixed inset-0 z-20 bg-black/20 lg:hidden" onClick={() => setOpen(false)} />}
      <header className="no-print sticky top-0 z-10 flex h-14 items-center gap-3 border-b border-line bg-surface/95 px-4 lg:px-8">
        <button type="button" className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
        <span className="hidden text-sm text-muted sm:block">Your AI-powered business intelligence team.</span>
        {reports.length > 0 && (
          <label className="ml-auto flex min-w-0 items-center gap-2 text-sm text-muted">
            <span className="hidden sm:inline">Report</span>
            <select aria-label="Current report" className="field !w-56 !py-1.5 text-ink" value={match ? current?.reportId : ""}
              onChange={(e) => e.target.value && router.push(`/reports/${e.target.value}/${section}`)}>
              {!match && <option value="">Select a report…</option>}
              {reports.map((r) => <option key={r.reportId} value={r.reportId}>{r.businessName}{r.isDemo ? " (demo)" : ` · ${r.researchDate.slice(0, 10)}`}</option>)}
            </select>
          </label>
        )}
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 lg:px-8">{children}</main>
    </div>
  );
}
