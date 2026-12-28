"use client";
import type { Report } from "@/lib/reports/consolidate";
import type { Plan } from "@/lib/schemas";
import { Cites, List, Titled, Unavailable } from "../common";
import { Badge, Card } from "../ui";
import { PriceChart } from "../charts";
import { basisLabel, comparableGroups, priceLabel } from "@/lib/utilities/pricing";

export function Pricing({ report, print = false }: { report: Report; print?: boolean }) {
  const d = report.agents["pricing-analyst"]?.data;
  if (!d) return <Unavailable what="Pricing research" />;
  const table = (plans: Plan[]) =>
    plans.length ? (
      <div className="scroll-x overflow-x-auto"><table className="table">
        <thead><tr><th>Company</th><th>Plan</th><th>Price</th><th>Billing basis</th><th>Limits</th><th>Features</th><th>Observed</th><th>Source</th></tr></thead>
        <tbody>{plans.map((p, i) => (
          <tr key={i}>
            <td>{p.company}</td><td className="font-medium">{p.name}</td>
            <td className="whitespace-nowrap">{p.priceType === "published" ? priceLabel(p) : <Badge tone={p.priceType === "free" ? "good" : "neutral"}>{priceLabel(p)}</Badge>}</td>
            <td>{p.priceType === "published" ? basisLabel(p) : "—"}</td>
            <td>{p.limits.join(", ") || "—"}</td><td>{p.features.join(", ") || "—"}{p.valueProposition && <p className="text-muted">{p.valueProposition}</p>}</td>
            <td className="whitespace-nowrap">{p.observedDate.slice(0, 10)}</td>
            <td className="whitespace-nowrap">{p.sourceUrl ? <a className="text-accent" href={p.sourceUrl} target="_blank" rel="noreferrer">Open ↗</a> : "—"}<Cites ids={p.sourceIds} /></td>
          </tr>
        ))}</tbody>
      </table></div>
    ) : <p className="text-sm text-muted">No plans were found. Unavailable pricing is not treated as free.</p>;
  const groups = comparableGroups([...d.plans, ...d.competitorPlans]);

  return (
    <div className="space-y-4">
      <Card title="Pricing model and transparency" action={<Badge tone="accent">{d.transparency.level.replace("_", " ")}</Badge>}>
        <p>{d.model}</p><p className="mt-1 text-sm text-muted">{d.transparency.notes}</p>
        <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
          <div><dt className="text-muted">Free plan</dt><dd>{d.freePlan === null ? "Unavailable" : d.freePlan ? "Yes" : "No"}</dd></div>
          <div><dt className="text-muted">Free trial</dt><dd>{d.freeTrial ?? "Unavailable"}</dd></div>
          <div><dt className="text-muted">Enterprise</dt><dd>{d.enterprise ?? "Unavailable"}</dd></div>
        </dl>
      </Card>
      <Card title="Current plans (monthly and annual)">{table(d.plans)}</Card>
      <div className="grid gap-4 lg:grid-cols-2">
        {groups.map((g) => (
          <Card key={g.key} title={`Comparable prices: ${g.label}`}><PriceChart data={g.plans.map((p) => ({ name: `${p.company} ${p.name.replace(/\s*\((annual|monthly)\)/i, "")}`, value: p.amount!, target: d.plans.includes(p) }))} currency={g.plans[0].currency!} print={print} /></Card>
        ))}
      </div>
      {!groups.length && <p className="text-sm text-muted">No two published prices share a currency, unit and billing basis, so no chart is drawn.</p>}
      <Card title="Competitor pricing">{table(d.competitorPlans)}</Card>
      {d.featureComparison.rows.length > 0 && (
        <Card title="Feature comparison by plan"><div className="scroll-x overflow-x-auto"><table className="table"><thead><tr><th>Feature</th>{d.featureComparison.plans.map((p) => <th key={p}>{p}</th>)}</tr></thead>
          <tbody>{d.featureComparison.rows.map((r) => <tr key={r.feature}><td className="font-medium">{r.feature}</td>{d.featureComparison.plans.map((p, i) => <td key={p}>{r.values[i] ?? "Unknown"}</td>)}</tr>)}</tbody></table></div></Card>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Pricing observations"><Titled items={d.observations} /></Card>
        <Card title="Monetization gaps"><List items={d.monetizationGaps} /></Card>
        <Card title="Upsell and cross-sell"><List items={[...d.upsell, ...d.crossSell]} /></Card>
        <Card title="Pricing page improvements"><List items={d.pageImprovements} /></Card>
        <Card title="Packaging suggestions"><List items={d.packaging} /></Card>
        <Card title="Recommended experiments (not current practice)"><Titled items={d.experiments.map((e) => ({ title: e.name, description: `${e.hypothesis} Design: ${e.design} Metric: ${e.metric}` }))} /></Card>
      </div>
    </div>
  );
}
