import path from "node:path";
import { defineConfig } from "@playwright/test";

const data = path.resolve(".e2e-data");
process.env.MARKETLENS_DATA_DIR = data;

// Runs against a production build (run `npm run build` first) with an isolated data folder.
export default defineConfig({
  testDir: "tests/e2e", workers: 1, timeout: 60_000,
  use: { baseURL: "http://localhost:3210", channel: "chrome", permissions: ["clipboard-read", "clipboard-write"] },
  webServer: { command: "node tests/e2e/setup.mjs && next start -H 127.0.0.1 -p 3210", url: "http://localhost:3210/reports", env: { MARKETLENS_DATA_DIR: data }, reuseExistingServer: false },
});
