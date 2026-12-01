import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { createServer as createTcpServer } from "node:net";
import { setTimeout as delay } from "node:timers/promises";
import { flowAdminEnvironment } from "./flow-admin-environment.mjs";

async function freePort(port = 0) {
  const server = createTcpServer();
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", resolve);
  });
  const chosen = server.address().port;
  await new Promise(resolve => server.close(resolve));
  return chosen;
}
await freePort(3002); // Do not interrupt a developer's existing portal.
const port = await freePort();
const base = `http://127.0.0.1:${port}`;
const children = [];
function run(args, env = process.env, quiet = false) {
  const child = spawn(process.execPath, args, {
    env, windowsHide: true, stdio: quiet ? ["ignore", "pipe", "pipe"] : "inherit",
  });
  children.push(child);
  if (quiet) { child.stdout.resume(); child.stderr.resume(); }
  return child;
}
async function finish(child) {
  return new Promise((resolve, reject) => {
    child.once("error", reject);
    child.once("exit", resolve);
  });
}
async function stop(child) {
  if (child.exitCode !== null) return;
  const done = finish(child);
  if (process.platform === "win32") {
    await new Promise(resolve => {
      spawn("taskkill", ["/PID", String(child.pid), "/T", "/F"], { windowsHide: true, stdio: "ignore" }).once("exit", resolve);
    });
  } else child.kill("SIGTERM");
  await done;
}
async function ready(child) {
  for (let attempt = 0; attempt < 120; attempt++) {
    assert.equal(child.exitCode, null, "Production server exited before becoming ready");
    try {
      const response = await fetch(`${base}/admin.flow`, { signal: AbortSignal.timeout(2000) });
      if (response.status === 200) return;
    } catch { /* Server is still starting. */ }
    await delay(250);
  }
  throw new Error("Production startup timed out");
}
let spy;
try {
  const env = flowAdminEnvironment({ PATH: "system-path", HOME: "system-home", FLOW_API_BASE_URL: "https://hirzexa-flow-api.onrender.com", SUPABASE_SERVICE_ROLE_KEY: "must-not-leak", NEXT_PUBLIC_SUPABASE_URL: "must-not-leak", CONTACT_WEBHOOK_SECRET: "must-not-leak", RESEND_API_KEY: "must-not-leak", RESEND_FROM_EMAIL: "must-not-leak", NODE_OPTIONS: "must-not-inherit", PORT: "10000" });
  assert.equal(env.PATH, "system-path");
  assert.equal(env.FLOW_API_BASE_URL, "https://hirzexa-flow-api.onrender.com");
  assert.equal(Object.values(env).some(value => String(value).includes("must-not-")), false);
  assert.equal(env.PORT, undefined);

  const service = run(["scripts/start-website.mjs"], { ...process.env, PORT: String(port) });
  await ready(service);
  assert.equal(await finish(run(["scripts/verify-flow-admin.mjs", "--production"], { ...process.env, FLOW_ADMIN_TEST_BASE: base })), 0);
  const html = await (await fetch(`${base}/admin.flow`)).text();
  const assets = [...new Set([...html.matchAll(/(?:src|href)="(\/admin\.flow\/(?:_next|brand)\/[^"?]+)/g)].map(match => match[1]))];
  assert.ok(assets.length > 3, "Portal should reference its own scripts, CSS and branding");
  for (const path of assets) assert.equal((await fetch(base + path)).status, 200, path);
  assert.equal((await fetch(`${base}/admin.flow/states`)).status, 404);
  await stop(service);
  await freePort(3002);
  await freePort(port);

  // Capture the actual production ingress request, without any corporate secrets.
  const requests = [];
  spy = createServer((request, response) => {
    requests.push(request.headers);
    response.setHeader("content-type", "text/html");
    response.end("portal-content");
  });
  await new Promise(resolve => spy.listen(3002, "127.0.0.1", resolve));
  const blocked = run(["scripts/start-website.mjs"], { ...process.env, PORT: String(port) }, true);
  assert.notEqual(await finish(blocked), 0, "Occupied portal port must fail startup");
  await freePort(port);
  const ingress = run(["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port)], process.env, true);
  await ready(ingress);
  const response = await fetch(`${base}/admin.flow/team`, { headers: {
    authorization: "Bearer fake-corporate-credential",
    cookie: "hirzexa_sv=fake; sb-project-auth-token=fake; devtech_locale=ar; hirzexa_flow_locale=ar; hirzexa_flow_theme=dark; hirzexa_flow_portal_sid=iv123.tag456.cipher789; hirzexa_flow_invite_ctx=iv999.tag888.cipher777",
  } });
  assert.equal(response.status, 200);
  const forwarded = requests.at(-1);
  assert.equal(forwarded.authorization, undefined);
  assert.equal(forwarded.cookie, "hirzexa_flow_locale=ar; hirzexa_flow_theme=dark; hirzexa_flow_portal_sid=iv123.tag456.cipher789; hirzexa_flow_invite_ctx=iv999.tag888.cipher777");
  console.log(JSON.stringify({ production: "passed", assets: assets.length, credentialIsolation: "passed", occupiedPortGuard: "passed", shutdown: "passed" }, null, 2));
} finally {
  for (const child of children) await stop(child);
  if (spy) { spy.closeAllConnections(); await new Promise(resolve => spy.close(resolve)); }
}
