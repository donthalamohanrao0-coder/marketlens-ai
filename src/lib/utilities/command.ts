import { parsePublicUrl } from "./url";

export type CommandInput = { url: string; businessName?: string; market?: string; industry?: string; objective?: string; context?: string };

// The result is pasted into Claude Code (not a shell). Newlines, control characters,
// backticks and double quotes are neutralised so each value stays inside its own quotes.
export const cleanArg = (v: string) =>
  v.replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, " ").replace(/["\u201c\u201d]/g, "'").replace(/[`\\]/g, "").replace(/\s+/g, " ").trim().slice(0, 600);

export function buildCommand(i: CommandInput): string {
  const url = parsePublicUrl(i.url);
  const clean = url.pathname === "/" && !url.search ? url.origin : url.href;
  const flags = ([["name", i.businessName], ["market", i.market], ["industry", i.industry], ["objective", i.objective], ["context", i.context]] as const)
    .map(([k, v]) => [k, cleanArg(v ?? "")] as const)
    .filter(([, v]) => v)
    .map(([k, v]) => ` --${k} "${v}"`);
  return `/analyze-business ${clean}${flags.join("")}`;
}
