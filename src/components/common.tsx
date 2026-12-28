"use client";
import Link from "next/link";
import { createContext, useContext, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Badge, Button, Card, type Tone } from "./ui";

type SourceMap = { index: Record<string, number>; href: (id: string) => string };
const Ctx = createContext<SourceMap>({ index: {}, href: (id) => `#${id}` });

export function SourceProvider({ sources, base, children }: { sources: { id: string; aliases: string[] }[]; base: string | null; children: React.ReactNode }) {
  const index: Record<string, number> = {};
  const canonical: Record<string, string> = {};
  sources.forEach((s, i) => [s.id, ...s.aliases].forEach((id) => { index[id] = i + 1; canonical[id] = s.id; }));
  return <Ctx value={{ index, href: (id) => (base ? `${base}#${canonical[id]}` : `#src-${canonical[id]}`) }}>{children}</Ctx>;
}

export function Cites({ ids }: { ids?: string[] }) {
  const { index, href } = useContext(Ctx);
  const known = [...new Set((ids ?? []).filter((id) => index[id]))];
  if (!known.length) return null;
  return (
    <span className="ml-1 inline-flex flex-wrap gap-1 align-middle">
      {known.map((id) => (
        <Link key={id} href={href(id)} title={`Source ${index[id]} (${id})`} className="rounded border border-line px-1 text-[11px] leading-4 text-muted hover:border-accent hover:text-accent">
          {index[id]}
        </Link>
      ))}
    </span>
  );
}

export const levelTone = (v: string): Tone => (v === "High" || v === "Critical" ? "bad" : v === "Medium" ? "warn" : "neutral");
export const Level = ({ label, value }: { label: string; value: string }) => <Badge tone={label === "Priority" ? levelTone(value) : "neutral"}>{label}: {value}</Badge>;

export function PageTitle({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {sub && <p className="mt-1 max-w-2xl text-sm text-muted">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

export function List({ items, empty = "None recorded." }: { items: React.ReactNode[]; empty?: string }) {
  if (!items.length) return <p className="text-sm text-muted">{empty}</p>;
  return <ul className="list-disc space-y-1.5 pl-4 text-sm marker:text-slate-300">{items.map((x, i) => <li className="keep" key={i}>{x}</li>)}</ul>;
}

export function Titled({ items }: { items: { title: string; description: string; sourceIds?: string[] }[] }) {
  if (!items.length) return <p className="text-sm text-muted">None recorded.</p>;
  return (
    <ul className="divide-y divide-line">
      {items.map((x, i) => (
        <li key={i} className="keep py-2.5 first:pt-0 last:pb-0">
          <p className="text-sm font-medium">{x.title}</p>
          <p className="text-sm text-muted">{x.description}<Cites ids={x.sourceIds} /></p>
        </li>
      ))}
    </ul>
  );
}

export const Unavailable = ({ what }: { what: string }) => (
  <Card title={`${what} is not available`}>
    <p className="text-sm text-muted">No validated research for this section yet. It is either still running or the agent did not produce valid output. Nothing has been filled in to replace it.</p>
  </Card>
);

export function Filter({ label, value, options, onChange }: { label: string; value: string; options: readonly string[]; onChange: (v: string) => void }) {
  return (
    <label className="no-print flex items-center gap-2 text-sm text-muted">
      {label}
      <select className="field !w-auto max-w-56 !py-1.5 text-ink" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="all">All</option>
        {options.map((o) => <option key={o} value={o}>{o.replace(/_/g, " ")}</option>)}
      </select>
    </label>
  );
}

export function CopyButton({ text, label = "Copy", variant = "ghost" }: { text: string; label?: string; variant?: "ghost" | "primary" | "outline" }) {
  const [state, setState] = useState<"idle" | "ok" | "fail">("idle");
  return (
    <Button variant={variant} className="no-print shrink-0" onClick={async () => {
      try { await navigator.clipboard.writeText(text); setState("ok"); } catch { setState("fail"); }
      setTimeout(() => setState("idle"), 1600);
    }}>
      {state === "ok" ? <Check size={14} /> : <Copy size={14} />}
      {state === "ok" ? "Copied" : state === "fail" ? "Copy failed — select manually" : label}
    </Button>
  );
}
