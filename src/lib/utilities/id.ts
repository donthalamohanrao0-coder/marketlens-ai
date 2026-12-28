import { randomBytes } from "node:crypto";
import { domainOf } from "./url";

export const REPORT_ID = /^[a-z0-9][a-z0-9-]{2,120}$/;
export const isReportId = (id: string) => REPORT_ID.test(id);

export function createReportId(url: string, now = new Date()): string {
  const slug = domainOf(url).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  const stamp = now.toISOString().replace(/[-:]/g, "").replace("T", "-").slice(0, 15);
  return `${slug}-${stamp}-${randomBytes(2).toString("hex")}`;
}
