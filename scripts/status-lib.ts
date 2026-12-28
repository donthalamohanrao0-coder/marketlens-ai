import path from "node:path";
import { AGENTS, type StatusFile } from "../src/lib/schemas";
import { writeJsonAtomic } from "../src/lib/reports/paths";
import { readStatus } from "../src/lib/reports/store";

export function newStatus(reportId: string, at: string): StatusFile {
  const agents = Object.fromEntries(AGENTS.map((a) => [a, { state: "pending", dispatchedAt: null, outputReceivedAt: null, completedAt: null, attempts: 0, error: null }])) as StatusFile["agents"];
  return { reportId, state: "initialized", createdAt: at, updatedAt: at, agents, events: [{ at, message: "Research workspace created" }] };
}

export function updateStatus(dir: string, message: string, change: (s: StatusFile, now: string) => void) {
  const now = new Date().toISOString();
  const status = readStatus(dir) ?? newStatus(path.basename(dir), now);
  change(status, now);
  status.updatedAt = now;
  status.events.push({ at: now, message });
  writeJsonAtomic(path.join(dir, "status.json"), status);
}
