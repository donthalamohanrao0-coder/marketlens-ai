import { execSync } from "node:child_process";
import fs from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const PAGES = ["overview", "business", "competitors", "seo", "marketing", "pricing", "swot", "opportunities", "plan", "sources"];
const errorsOf = (page: Page) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  return errors;
};
const noOverflow = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);

test("report list shows empty state, demo, search and filters", async ({ page }) => {
  await page.goto("/reports");
  await expect(page.getByText("No research reports yet")).toBeVisible();
  await expect(page.getByText("Demo report — fictional sample data")).toBeVisible();
  await page.getByLabel("Search reports").fill("zzz");
  await expect(page.getByText("No reports match your search.")).toBeVisible();
});

test("every navigation item renders without errors, desktop and mobile", async ({ page }) => {
  const errors = errorsOf(page);
  for (const size of [{ width: 1920, height: 1080 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(size);
    for (const p of [...PAGES.map((s) => `/reports/demo-novadesk/${s}`), "/reports", "/new", "/activity"]) {
      await page.goto(p);
      await expect(page.locator("main h1")).toBeVisible();
      await page.waitForTimeout(250);
      await noOverflow(page);
      await page.screenshot({ path: `test-results/shots/${size.width}-${p.replace(/\W+/g, "_")}.png`, fullPage: true });
    }
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/reports");
  for (const name of ["New Analysis", "Research Activity", "Overview", "Business Analysis", "Competitors", "SEO Audit", "Marketing Strategy", "Pricing Intelligence", "SWOT Analysis", "Growth Opportunities", "Action Plan", "Sources", "All Reports"])
    await page.locator("aside").getByRole("link", { name, exact: true }).click();
  await expect(page).toHaveURL(/\/reports$/);
  expect(errors).toEqual([]);
});

test("interactions: filters, citations, progress, command, export", async ({ page }) => {
  await page.goto("/reports/demo-novadesk/competitors");
  await page.getByLabel("Type").selectOption("indirect");
  await expect(page.getByText("2 of 5")).toBeVisible();

  await page.goto("/reports/demo-novadesk/seo");
  await page.getByLabel("Severity").selectOption("High");
  await expect(page.getByText("Issues (2)")).toBeVisible();

  await page.goto("/reports/demo-novadesk/business");
  await page.locator('main a[title^="Source "]').first().click();
  await expect(page).toHaveURL(/sources#BA-S/);

  await page.goto("/reports/demo-novadesk/plan");
  const box = page.getByRole("checkbox").first();
  await box.check();
  await expect(page.getByText(/^1 of \d+ actions complete/)).toBeVisible();
  await page.reload();
  await expect(box).toBeChecked();
  await box.uncheck();

  await page.goto("/new");
  await page.getByLabel("Business website URL").fill("http://localhost:8080");
  await expect(page.getByRole("alert").filter({ hasText: "not allowed" })).toBeVisible();
  await page.getByLabel("Business website URL").fill("cal.com");
  await page.getByLabel("Target market").fill("United States");
  await page.getByRole("button", { name: "Copy Claude Code Command" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('/analyze-business https://cal.com --market "United States" --objective "Complete business analysis"');

  const res = await page.request.get("/api/reports/demo-novadesk/download");
  expect(res.headers()["content-disposition"]).toContain("attachment");
  expect((await res.json()).reportId).toBe("demo-novadesk");
  expect((await page.request.get("/api/reports/..%2F..%2Fpackage.json")).status()).toBe(404);
  expect((await page.request.post("/api/reports/demo-novadesk/progress", { data: { actionId: "BA-R1", completed: true }, headers: { origin: "http://evil.example.com" } })).status()).toBe(403);
});

test("print layout hides chrome and includes every section", async ({ page }) => {
  await page.goto("/print/demo-novadesk");
  await expect(page.locator("h2").filter({ hasText: "12. Sources and limitations" })).toBeVisible();
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("button", { name: "Print / Save as PDF" })).toBeHidden();
  await page.pdf({ path: "test-results/demo.pdf", format: "A4", printBackground: true, preferCSSPageSize: true });
});

test("live activity, partial report and report switching", async ({ page }) => {
  const run = (cmd: string) => execSync(cmd, { env: process.env }).toString();
  const { reportId } = JSON.parse(run("npx tsx scripts/research-init.ts --url https://acme-test.example.com --name AcmeTest"));
  const dir = `.e2e-data/reports/${reportId}`;
  run(`npx tsx scripts/research-status.ts --report ${reportId} --state dispatched`);

  await page.goto("/activity");
  await expect(page.getByTestId("progress")).toContainText("0 of 5");
  await expect(page.getByText("Dispatched").first()).toBeVisible();

  const doc = JSON.parse(fs.readFileSync(".e2e-data/examples/demo-novadesk/business.json", "utf8"));
  fs.writeFileSync(`${dir}/business.json`, JSON.stringify({ ...doc, reportId, businessName: "AcmeTest" }));
  await expect(page.getByText("Output received").first()).toBeVisible({ timeout: 8000 });
  fs.writeFileSync(`${dir}/seo.json`, "{ half written");
  run(`npx tsx scripts/research-validate.ts --report ${reportId} --agent business-analyst`);
  await expect(page.getByTestId("progress")).toContainText("1 of 5", { timeout: 8000 });
  await page.getByRole("button", { name: "View output" }).first().click();
  await expect(page.locator("pre")).toContainText(reportId);

  run(`npx tsx scripts/research-consolidate.ts --report ${reportId}`);
  await page.goto(`/reports/${reportId}/overview`);
  await expect(page.getByText("Partial report")).toBeVisible();
  await page.goto(`/reports/${reportId}/pricing`);
  await expect(page.getByText("Pricing research is not available")).toBeVisible();
  await page.getByLabel("Current report").selectOption("demo-novadesk");
  await expect(page).toHaveURL(/demo-novadesk\/pricing/);
});
