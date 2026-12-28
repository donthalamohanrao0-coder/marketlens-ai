"use client";
import Link from "next/link";
import { useState } from "react";
import { buildCommand, type CommandInput } from "@/lib/utilities/command";
import { CopyButton, PageTitle } from "./common";
import { Button, Card } from "./ui";

const PRESETS = ["Complete business analysis", "Competitor research", "Find growth opportunities", "Improve online visibility", "Improve pricing strategy", "Identify AI automation opportunities"];
const FIELDS = [["url", "Business website URL", "https://cal.com"], ["businessName", "Business name (optional)", ""], ["market", "Target market", "United States"], ["industry", "Industry", "Scheduling software"]] as const;

export function NewAnalysis() {
  const [form, setForm] = useState<CommandInput>({ url: "", objective: PRESETS[0] });
  const set = (k: keyof CommandInput, v: string) => setForm((f) => ({ ...f, [k]: v }));
  let command = "", error = "";
  if (form.url.trim()) try { command = buildCommand(form); } catch (e) { error = (e as Error).message; }

  return (
    <>
      <PageTitle title="New Analysis" sub="Claude Code is the research engine. This form prepares the instruction; it does not run anything from the browser." />
      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <form className="space-y-3" onSubmit={(e) => e.preventDefault()}>
            {FIELDS.map(([k, label, ph]) => (
              <label key={k} className="block text-sm font-medium">{label}
                <input className="field mt-1 font-normal" placeholder={ph} value={form[k] ?? ""} onChange={(e) => set(k, e.target.value)} />
              </label>
            ))}
            <label className="block text-sm font-medium">Research objective
              <input className="field mt-1 font-normal" value={form.objective ?? ""} onChange={(e) => set("objective", e.target.value)} />
            </label>
            <div className="flex flex-wrap gap-2">{PRESETS.map((p) => <Button key={p} variant={form.objective === p ? "primary" : "outline"} onClick={() => set("objective", p)}>{p}</Button>)}</div>
            <label className="block text-sm font-medium">Additional business context
              <textarea className="field mt-1 font-normal" rows={3} maxLength={600} value={form.context ?? ""} onChange={(e) => set("context", e.target.value)} />
            </label>
          </form>
        </Card>
        <div className="space-y-4 lg:col-span-2">
          <Card title="Claude Code command">
            <pre data-testid="command" className="min-h-20 rounded-md bg-ink p-3 text-[13px] break-words whitespace-pre-wrap text-slate-100">{command || "Enter a website URL to generate the command."}</pre>
            {error && <p role="alert" className="mt-2 text-sm text-bad">{error}</p>}
            <div className="mt-3">{command ? <CopyButton text={command} label="Copy Claude Code Command" variant="primary" /> : <Button variant="primary" size="md" disabled>Copy Claude Code Command</Button>}</div>
          </Card>
          <Card title="What to do next">
            <ol className="list-decimal space-y-1.5 pl-5 text-sm">
              <li>Copy the command.</li><li>Paste it into Claude Code, opened in this project folder.</li><li>Run the analysis.</li>
              <li>Return to <Link href="/activity" className="text-accent">Research Activity</Link> to view progress.</li>
            </ol>
          </Card>
        </div>
      </div>
    </>
  );
}
