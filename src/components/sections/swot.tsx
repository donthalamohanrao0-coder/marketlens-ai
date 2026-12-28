"use client";
import type { Report } from "@/lib/reports/consolidate";
import { Cites, Unavailable } from "../common";
import { Badge } from "../ui";

const Q = [["strengths", "Strengths", "border-t-good"], ["weaknesses", "Weaknesses", "border-t-bad"], ["opportunities", "Opportunities", "border-t-accent"], ["threats", "Threats", "border-t-warn"]] as const;

export function Swot({ report }: { report: Report; print?: boolean }) {
  const d = report.agents["business-analyst"]?.data.swot;
  if (!d) return <Unavailable what="SWOT analysis" />;
  return (
    <div className="grid gap-4 md:grid-cols-2 print:grid-cols-2">
      {Q.map(([key, label, border]) => (
        <section key={key} className={`rounded-lg border border-t-4 border-line bg-surface p-5 ${border}`}>
          <h2 className="mb-3 font-semibold">{label}</h2>
          {!d[key].length && <p className="text-sm text-muted">None recorded.</p>}
          <ul className="space-y-3">
            {d[key].map((x) => (
              <li key={x.title} className="keep text-sm">
                <p className="font-medium">{x.title} <Badge>{x.classification}</Badge><Cites ids={x.sourceIds} /></p>
                <p>{x.explanation}</p><p className="text-muted">So what: {x.implication}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
