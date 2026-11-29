import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { createRequire } from "node:module";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const next = require.resolve("next/dist/bin/next");
async function assertAvailable(port, host) {
  await new Promise((res, rej) => {
    const server = createServer();
    server.once("error", () =>
      rej(
        new Error(
          `Port ${port} on ${host} is occupied. Stop the existing development server before running npm run dev:website.`,
        ),
      ),
    );
    server.listen(port, host, () => server.close(res));
  });
}
try {
  await assertAvailable(3001, "localhost");
  await assertAvailable(3002, "127.0.0.1");
} catch (e) {
  console.error(e.message);
  process.exit(1);
}

// Corporate environment is never inherited by the portal subprocess.
const systemNames = new Set([
  "path",
  "systemroot",
  "windir",
  "comspec",
  "pathext",
  "temp",
  "tmp",
  "userprofile",
  "appdata",
  "localappdata",
  "home",
  "lang",
  "flow_api_base_url",
  "flow_admin_portal_url",
  "flow_portal_session_secret",
]);
const portalEnv = Object.fromEntries(
  Object.entries(process.env).filter(([key]) =>
    systemNames.has(key.toLowerCase()),
  ),
);
const children = [
  spawn(
    process.execPath,
    [next, "dev", "--hostname", "127.0.0.1", "--port", "3002"],
    {
      cwd: resolve(root, "apps/flow-admin"),
      env: { ...portalEnv, NEXT_TELEMETRY_DISABLED: "1" },
      stdio: "inherit",
      windowsHide: true,
    },
  ),
  spawn(
    process.execPath,
    [next, "dev", "--hostname", "localhost", "--port", "3001"],
    {
      cwd: root,
      env: { ...process.env, NEXT_DIST_DIR: ".next-dev" },
      stdio: "inherit",
      windowsHide: true,
    },
  ),
];
let stopping = false;
function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    if (process.platform === "win32" && child.pid)
      spawn("taskkill", ["/PID", String(child.pid), "/T", "/F"], {
        windowsHide: true,
        stdio: "ignore",
      });
    else child.kill("SIGTERM");
  }
  process.exitCode = code;
}
for (const child of children) {
  child.on("error", (e) => {
    console.error(e.message);
    stop(1);
  });
  child.on("exit", (code) => stop(code || 0));
}
process.on("SIGINT", () => stop());
process.on("SIGTERM", () => stop());
console.log(
  "Website: http://localhost:3001\nFlow customer portal: http://localhost:3001/admin.flow",
);
