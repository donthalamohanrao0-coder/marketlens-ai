import fs from "node:fs";
import path from "node:path";
import { isReportId } from "../utilities/id";

export const dataDir = () => path.resolve(/*turbopackIgnore: true*/ process.env.MARKETLENS_DATA_DIR ?? "research");
export const reportsDir = () => path.join(/*turbopackIgnore: true*/ dataDir(), "reports");
export const examplesDir = () => path.join(/*turbopackIgnore: true*/ dataDir(), "examples");
export const progressDir = () => path.join(/*turbopackIgnore: true*/ dataDir(), "progress");

// Returns the directory for a validated report ID, or null. Never follows symlinks out of the workspace.
export function reportDir(id: string): string | null {
  if (!isReportId(id)) return null;
  for (const root of [reportsDir(), examplesDir()]) {
    const dir = path.join(/*turbopackIgnore: true*/ root, id);
    try { if (fs.lstatSync(dir).isDirectory()) return dir; } catch {}
  }
  return null;
}

export const isDemoDir = (dir: string) => path.dirname(dir) === examplesDir();

export function writeJsonAtomic(file: string, value: unknown) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2) + "\n");
  fs.renameSync(tmp, file);
}

export type JsonRead = { ok: true; value: unknown; mtime: string } | { ok: false; reason: "missing" | "invalid" };

export function readJson(file: string): JsonRead {
  try {
    const stat = fs.lstatSync(file);
    if (!stat.isFile() || stat.size > 5_000_000) return { ok: false, reason: "invalid" };
    return { ok: true, value: JSON.parse(fs.readFileSync(file, "utf8")), mtime: stat.mtime.toISOString() };
  } catch (e) {
    return { ok: false, reason: (e as NodeJS.ErrnoException).code === "ENOENT" ? "missing" : "invalid" };
  }
}
