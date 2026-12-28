"use client";
import type { Report } from "@/lib/reports/consolidate";
import { Cites, List, Titled, Unavailable } from "../common";
import { Badge, Card } from "../ui";
import { Recs } from "./opportunities";

const CANVAS = [["keyPartners", "Key partners"], ["keyActivities", "Key activities"], ["keyResources", "Key resources"], ["valuePropositions", "Value propositions"], ["customerRelationships", "Customer relationships"], ["channels", "Channels"], ["customerSegments", "Customer segments"], ["costStructure", "Cost structure"], ["revenueStreams", "Revenue streams"]] as const;

export function Business({ report }: { report: Report; print?: boolean }) {
  const d = report.agents["business-analyst"]?.data;
  if (!d) return <Unavailable what="Business analysis" />;
  const facts = [["Industry", d.overview.industry], ["Background", d.overview.background], ["Geography", d.overview.geography], ["Business model", d.overview.businessModel], ["Revenue model", d.overview.revenueModel], ["Customer acquisition", d.overview.customerAcquisitionModel]];
  return (
    <div className="space-y-4">
      <Card title="Company overview">
        <p className="text-sm">{d.overview.summary}</p>
        <dl className="mt-3 grid gap-3 text-sm md:grid-cols-3">{facts.map(([k, v]) => <div key={k}><dt className="text-muted">{k}</dt><dd>{v ?? "Unavailable"}</dd></div>)}</dl>
      </Card>
      <Card title="Value proposition">
        <p className="text-lg">{d.valueProposition}</p>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <div><p className="mb-1 text-sm text-muted">Unique selling points</p><List items={d.uniqueSellingPoints} /></div>
          <div><p className="mb-1 text-sm text-muted">Differentiators</p><List items={d.differentiators} /></div>
        </div>
      </Card>
      <Card title="Business model canvas">
        <div className="grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-3">
          {CANVAS.map(([k, label]) => <div key={k} className="bg-surface p-3"><p className="mb-1.5 text-xs font-semibold text-muted uppercase">{label}</p><List items={d.canvas[k]} empty="Unavailable" /></div>)}
        </div>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Products and services">
          <ul className="space-y-2.5 text-sm">{d.offerings.map((o) => <li className="keep" key={o.name}><b className="font-medium">{o.name}</b> <Badge>{o.type}</Badge><p className="text-muted">{o.description}<Cites ids={o.sourceIds} /></p></li>)}</ul>
        </Card>
        <Card title="Target customers">
          <p className="mb-1 text-sm text-muted">Primary</p><List items={d.targetCustomers.primary} />
          <p className="mt-3 mb-1 text-sm text-muted">Secondary</p><List items={d.targetCustomers.secondary} />
          <p className="mt-3 mb-1 text-sm text-muted">Pain points</p><List items={d.painPoints} />
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {d.personas.map((p) => (
          <Card key={p.name} title={p.name} action={<Badge tone="accent">Persona</Badge>}>
            <p className="text-sm font-medium">{p.role}</p><p className="text-sm text-muted">{p.description}</p>
            <p className="mt-2 mb-1 text-xs font-semibold text-muted uppercase">Goals</p><List items={p.goals} />
            <p className="mt-2 mb-1 text-xs font-semibold text-muted uppercase">Pain points</p><List items={p.painPoints} />
          </Card>
        ))}
      </div>
      <Card title="Customer journey">
        <ol className="grid gap-3 md:grid-cols-4">
          {d.journey.map((j, i) => (
            <li key={i} className="keep border-t-2 border-accent pt-2 text-sm">
              <p className="font-semibold">{i + 1}. {j.stage}</p><p>{j.customerAction}</p>
              <p className="text-muted">{j.touchpoints.join(" · ")}</p>
              {j.friction && <p className="mt-1 text-amber-700">Friction: {j.friction}</p>}
            </li>
          ))}
        </ol>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Key business insights"><Titled items={d.keyInsights} /></Card>
        <Card title="Operational improvements"><Titled items={d.operationalImprovements} /></Card>
      </div>
      <Card title="Strategic recommendations"><Recs items={report.recommendations.filter((r) => r.agent === "business-analyst")} /></Card>
    </div>
  );
}
