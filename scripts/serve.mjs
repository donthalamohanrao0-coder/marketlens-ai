// Starts Next.js bound to localhost only, on the first free port from 3000.
import { spawn } from "node:child_process";
import net from "node:net";

const mode = process.argv[2] === "start" ? "start" : "dev";
const probe = (port, host) => new Promise((resolve) => {
  const s = net.createServer()
    .once("error", () => resolve(false))
    .once("listening", () => s.close(() => resolve(true)));
  s.listen(port, host);
});
const free = async (port) => (await probe(port, "127.0.0.1")) && (await probe(port, "::"));
let port = Number(process.env.PORT) || 3000;
while (!(await free(port))) port++;
console.log(`\n  MarketLens AI -> http://localhost:${port}\n`);
spawn("next", [mode, "-H", "127.0.0.1", "-p", String(port)], { stdio: "inherit", shell: false }).on("exit", (c) => process.exit(c ?? 0));
