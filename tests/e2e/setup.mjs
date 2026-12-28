import fs from "node:fs";
fs.rmSync(".e2e-data", { recursive: true, force: true });
fs.cpSync("research/examples", ".e2e-data/examples", { recursive: true });
fs.mkdirSync(".e2e-data/reports/empty-directory-example", { recursive: true });
