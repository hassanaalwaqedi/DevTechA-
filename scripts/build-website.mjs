import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { flowAdminEnvironment } from "./flow-admin-environment.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
async function build(cwd, env) {
  await new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [next, "build"], { cwd, env, stdio: "inherit", windowsHide: true });
    child.once("error", reject);
    child.once("exit", code => code === 0 ? resolve() : reject(new Error(`Build failed in ${cwd}: ${code}`)));
  });
}

await build(root, process.env);
// Vercel previews proxy the public Render portal; they cannot run a second server.
if (process.env.VERCEL !== "1") {
  await build(fileURLToPath(new URL("../apps/flow-admin/", import.meta.url)), flowAdminEnvironment());
}
