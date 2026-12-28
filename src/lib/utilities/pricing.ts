import type { Plan } from "../schemas";

const UNIT = { per_user: "per user", per_account: "per account", per_usage: "per usage unit", flat: "flat" } as const;
const INTERVAL = { month: "per month", year: "per year", one_time: "one time", usage: "usage based" } as const;
const money = (n: number, c: string) => new Intl.NumberFormat("en-US", { style: "currency", currency: c, maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);

export const priceLabel = (p: Plan) =>
  p.priceType === "free" ? "Free" : p.priceType === "quote" ? "Quote-based" : p.priceType === "unavailable" || p.amount === null || !p.currency ? "Unavailable" : money(p.amount, p.currency);

export const basisLabel = (p: Plan) =>
  [p.unit && UNIT[p.unit], p.interval && INTERVAL[p.interval], p.annualBillingRequired === true ? "billed annually" : p.annualBillingRequired === false ? "no annual commitment" : "commitment unknown"].filter(Boolean).join(", ");

// Only published prices with identical currency, unit, interval and commitment are ever charted together.
export function comparableGroups(plans: Plan[]) {
  const groups = new Map<string, { key: string; label: string; plans: Plan[] }>();
  for (const p of plans) {
    if (p.priceType !== "published" || p.amount === null) continue;
    const key = [p.currency, p.unit, p.interval, p.annualBillingRequired].join("|");
    const g = groups.get(key) ?? { key, label: `${p.currency} ${basisLabel(p)}`, plans: [] };
    g.plans.push(p);
    groups.set(key, g);
  }
  return [...groups.values()].filter((g) => g.plans.length >= 2);
}
