import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";
import { createServer } from "node:net";
import { flowAdminEnvironment } from "./flow-admin-environment.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
const children = [];
let stopping = false;

function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  for (const child of children) child.kill("SIGTERM");
  setTimeout(() => {
    for (const child of children) if (child.exitCode === null) child.kill("SIGKILL");
  }, 10000).unref();
}
function start(cwd, env, hostname, port) {
  const child = spawn(process.execPath, [next, "start", "--hostname", hostname, "--port", String(port)], {
    cwd, env, stdio: "inherit", windowsHide: true,
  });
  children.push(child);
  child.once("error", error => { console.error(error.message); stop(1); });
  child.once("exit", code => { if (!stopping) { console.error(`Website process exited unexpectedly: ${code}`); stop(code || 1); } });
  return child;
}
process.on("SIGTERM", () => stop());
process.on("SIGINT", () => stop());

// Bind the portal privately. The website is the only public listener on Render's PORT.
try {
  await new Promise((resolve, reject) => {
    const server = createServer();
    server.once("error", reject);
    server.listen(3002, "127.0.0.1", () => server.close(resolve));
  });
  const portal = start(fileURLToPath(new URL("../apps/flow-admin/", import.meta.url)), flowAdminEnvironment(), "127.0.0.1", 3002);
  let ready = false;
  for (let attempt = 0; attempt < 120 && !stopping; attempt++) {
    try {
      const response = await fetch("http://127.0.0.1:3002/admin.flow", { signal: AbortSignal.timeout(2000) });
      const body = await response.text();
      ready = response.ok && body.includes("portal-content") && portal.exitCode === null;
    } catch { /* Wait for the owned child to finish starting. */ }
    if (ready) break;
    await delay(250);
  }
  if (!ready || stopping) throw new Error("Flow portal did not become ready; website startup aborted.");
  start(root, { ...process.env, NODE_ENV: "production" }, "0.0.0.0", process.env.PORT || 3000);
} catch (error) {
  console.error(error.message);
  stop(1);
}
