import { reportDir } from "../src/lib/reports/paths";

export function args(): Record<string, string> {
  const out: Record<string, string> = {};
  const a = process.argv.slice(2);
  for (let i = 0; i < a.length; i++)
    if (a[i].startsWith("--")) out[a[i].slice(2)] = a[i + 1] && !a[i + 1].startsWith("--") ? a[++i] : "true";
  return out;
}

export function fail(message: string): never {
  console.error(`Error: ${message}`);
  process.exit(1);
}

export function requireReport(id: string | undefined) {
  const dir = id ? reportDir(id) : null;
  if (!dir || !id) fail("pass --report <report-id> of an existing report");
  return { id, dir };
}
