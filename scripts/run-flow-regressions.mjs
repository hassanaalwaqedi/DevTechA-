import { cp, mkdir, symlink, access, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { spawn } from "node:child_process";

const root = process.cwd();
const fixture = resolve(root, ".qa", "flow-regression");
if (!fixture.startsWith(resolve(root, ".qa") + "\\")) throw new Error("Fixture must be within workspace .qa");
await mkdir(fixture, { recursive: true });
for (const name of ["lib", "scripts", "app", "components", "supabase"]) await cp(join(root, name), join(fixture, name), { recursive: true });
for (const name of ["package.json", "next.config.ts", "tsconfig.json", "next-env.d.ts", "middleware.ts"]) await cp(join(root, name), join(fixture, name));
for (const name of ["node_modules", ".next", "public"]) {
  try { await access(join(fixture, name)); } catch { await symlink(join(root, name), join(fixture, name), "junction"); }
}
// No .env files and no existing .data are copied. Outbound transports in these suites are mocked.
const environment = { ...process.env, NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:9", NEXT_PUBLIC_SUPABASE_ANON_KEY: "isolated-qa", SUPABASE_SERVICE_ROLE_KEY: "", CONTACT_WEBHOOK_URL: "", CONTACT_DELIVERY_MODE: "", RESEND_API_KEY: "", GOOGLE_CALENDAR_CLIENT_ID: "", GOOGLE_CALENDAR_CLIENT_SECRET: "", GEMINI_API_KEY: "", HIRZEXA_ALLOW_LOCAL_FALLBACK: "true", NEXT_TELEMETRY_DISABLED: "1", SECURITY_TEST_BASE_URL: "http://127.0.0.1:3210" };
const tests = process.argv.slice(2);
const results = [];
for (const test of tests) {
  if (!/^verify-[a-z-]+\.mjs$/.test(test)) throw new Error("Expected existing verify-*.mjs test script");
  const result = await new Promise(resolve => {
    const child = spawn(process.execPath, ["--conditions=react-server", join(fixture, "scripts", test), "http://127.0.0.1:3210"], { cwd: fixture, env: environment, windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
    let output = "";
    child.stdout.on("data", x => { output += x.toString(); }); child.stderr.on("data", x => { output += x.toString(); });
    child.on("exit", code => resolve({ test, code, output }));
  });
  results.push(result); console.log(`${test}: exit ${result.code}\n${result.output.slice(-4500)}`);
}
await mkdir(join(root, "docs/flow"), { recursive: true });
await writeFile(join(root, "docs/flow", `regressions-${Date.now()}.json`), JSON.stringify(results, null, 2));
if (results.some(x => x.code !== 0)) process.exitCode = 1;
