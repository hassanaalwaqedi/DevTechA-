import assert from "node:assert/strict";
import { readFile, writeFile, mkdir, readdir } from "node:fs/promises";
import { resolve, join } from "node:path";
import { spawn } from "node:child_process";
import ts from "typescript";

const root = resolve("apps/flow-admin");
const out = resolve(".qa/flow-admin-w1");
await mkdir(out, { recursive: true });
const checks = [];
const boundarySource = ts.transpile(
  await readFile("lib/admin-route-boundary.ts", "utf8"),
  { module: ts.ModuleKind.ESNext },
);
const boundary = await import(
  `data:text/javascript;base64,${Buffer.from(boundarySource).toString("base64")}`
);
for (const input of [
  "/admin.flow",
  "/admin.flow/team",
  "/adminish",
  "//evil.test/admin",
  "/admin/../admin.flow",
  "/admin/%2e%2e/admin.flow",
  "/admin/%2f../admin.flow",
  "/admin\\../admin.flow",
  "https://evil.test/admin",
]) {
  assert.equal(boundary.safeCorporateReturnPath(input), "/admin", input);
}
for (const input of ["/admin", "/admin/team", "/admin/settings?tab=general"])
  assert.equal(boundary.safeCorporateReturnPath(input), input);
assert.equal(boundary.isCorporateAdminPath("/admin.flow"), false);
assert.equal(boundary.isFlowAdminPath("/admin"), false);
checks.push(
  "Corporate return paths reject customer, external and traversal destinations",
);

async function inspect(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (["node_modules", ".next", ".next-dev"].includes(entry.name)) continue;
    const file = join(dir, entry.name);
    if (entry.isDirectory()) await inspect(file);
    else if (/\.(tsx?|mjs)$/.test(file)) {
      const source = await readFile(file, "utf8");
      assert.ok(
        !/from\s+["'][^"']*(?:lib\/(?:auth|rbac|db|supabase|crm|intelligence|email)|@supabase|\bresend\b)/.test(
          source,
        ),
        `Corporate or Resend import: ${file}`,
      );
      assert.ok(
        !/RESEND_API_KEY|NEXT_PUBLIC_RESEND/.test(source),
        `Resend secret reference must not appear in portal: ${file}`,
      );
      const normalizedFile = file.replace(/\\/g, "/");
      const allowedFetchFile =
        normalizedFile.endsWith("/lib/bff/client.ts") ||
        normalizedFile.endsWith("/lib/integration/bff-adapter.ts") ||
        normalizedFile.endsWith("/components/pages/invitation-accept.tsx");
      if (!allowedFetchFile) {
        assert.ok(
          !/\bfetch\s*\(/.test(source),
          `Unexpected fetch outside approved BFF client/invitation flow: ${file}`,
        );
      } else if (
        normalizedFile.endsWith("/components/pages/invitation-accept.tsx") ||
        normalizedFile.endsWith("/lib/integration/bff-adapter.ts")
      ) {
        for (const match of source.matchAll(/\bfetch\s*\(\s*[`"']([^`"']+)[`"']/g)) {
          assert.ok(
            match[1].startsWith("/admin.flow/api/"),
            `Browser fetch must stay within /admin.flow/api/* BFF: ${match[1]}`,
          );
        }
      }
    }
  }
}
await inspect(root);
checks.push("Portal has no corporate/Resend imports, Resend env refs, or unapproved fetches");

const recipientsSource = ts.transpile(
  await readFile(join(root, "lib/integration/recipients.ts"), "utf8"),
  { module: ts.ModuleKind.ESNext },
);
const recipientsMod = await import(
  `data:text/javascript;base64,${Buffer.from(recipientsSource).toString("base64")}`
);
const parsedSample = recipientsMod.parseInvitationRecipients(
  "Alice@Example.com, alice@example.com; bob+team@example.org\nnot-an-email, a..b@example.com, foo@-bar.com",
);
assert.deepEqual(parsedSample.valid, ["alice@example.com", "bob+team@example.org"]);
assert.deepEqual(parsedSample.invalid, ["not-an-email", "a..b@example.com", "foo@-bar.com"]);
assert.equal(parsedSample.duplicateCount, 1);
assert.equal(parsedSample.exceedsDraftLimit, false);

const adapterSource = ts.transpile(
  await readFile(join(root, "lib/integration/adapter.ts"), "utf8"),
  { module: ts.ModuleKind.ESNext },
);
const adapterMod = await import(
  `data:text/javascript;base64,${Buffer.from(adapterSource).toString("base64")}`
);
assert.equal(adapterMod.disconnectedFlowAdapter.connected, false);
for (const result of [
  await adapterMod.disconnectedFlowAdapter.listOrganizations(),
  await adapterMod.disconnectedFlowAdapter.createInvitations({
    organizationId: "org_1",
    recipients: ["alice@example.com"],
    roleKey: "member",
  }),
  await adapterMod.disconnectedFlowAdapter.resendInvitation("org_1", "inv_1"),
  await adapterMod.disconnectedFlowAdapter.revokeInvitation("org_1", "inv_1"),
  await adapterMod.disconnectedFlowAdapter.acceptInvitation("opaque_ref"),
]) {
  assert.equal(result.ok, false);
  assert.equal(result.error.code, "CONTRACT_NOT_CONNECTED");
}
const verifiedIdentity = {
  userId: "u_1",
  email: "alice@example.com",
  emailVerified: true,
};
const pendingPreview = {
  organizationName: "Example Org",
  roleLabel: "Member",
  invitedEmail: "Alice@Example.com",
  status: "pending",
};
assert.equal(
  adapterMod.resolveInvitationAcceptanceGate({
    connected: false,
    identity: verifiedIdentity,
    preview: pendingPreview,
  }),
  "contract_disconnected",
);
assert.equal(
  adapterMod.resolveInvitationAcceptanceGate({
    connected: true,
    identity: null,
    preview: pendingPreview,
  }),
  "unauthenticated",
);
assert.equal(
  adapterMod.resolveInvitationAcceptanceGate({
    connected: true,
    identity: { ...verifiedIdentity, emailVerified: false },
    preview: pendingPreview,
  }),
  "email_unverified",
);
assert.equal(
  adapterMod.resolveInvitationAcceptanceGate({
    connected: true,
    identity: { ...verifiedIdentity, email: "other@example.com" },
    preview: pendingPreview,
  }),
  "identity_mismatch",
);
assert.equal(
  adapterMod.resolveInvitationAcceptanceGate({
    connected: true,
    identity: verifiedIdentity,
    preview: { ...pendingPreview, status: "expired" },
  }),
  "invitation_expired",
);
assert.equal(
  adapterMod.resolveInvitationAcceptanceGate({
    connected: true,
    identity: verifiedIdentity,
    preview: { ...pendingPreview, status: "revoked" },
  }),
  "invitation_revoked",
);
assert.equal(
  adapterMod.resolveInvitationAcceptanceGate({
    connected: true,
    identity: verifiedIdentity,
    preview: pendingPreview,
  }),
  "ready_to_accept",
);
checks.push("W2 recipient deduplication/validation, fail-closed adapter, and verified acceptance gate pass");
for (const asset of ["hirzexa-logo.svg", "hirzexa-mark.svg"])
  assert.equal(
    await readFile(join(root, "public/brand", asset), "utf8"),
    await readFile(join("public/brand/v2", asset), "utf8"),
  );
checks.push("Portal assets match existing HIRZEXA monochrome assets");

const base = process.env.FLOW_ADMIN_TEST_BASE || "http://localhost:3001";
const production = process.argv.includes("--production");
const routes = [
  "",
  "/usage",
  "/team",
  "/audit-logs",
  "/settings",
  "/billing",
  "/privacy",
  "/access",
  "/orgs/test-org",
  "/orgs/test-org/team",
  "/invitations/accept",
  "/invite/accept",
];
for (const path of routes) {
  const r = await fetch(`${base}/admin.flow${path}`, {
    redirect: "manual",
    signal: AbortSignal.timeout(60000),
    headers: {
      cookie: "hirzexa_sv=untrusted; hirzexa_flow_locale=en",
      authorization: "Bearer corporate-not-a-real-token",
    },
  });
  assert.equal(r.status, 200, path);
  assert.match(r.headers.get("cache-control") || "", /no-store/);
  assert.match(r.headers.get("x-robots-tag") || "", /noindex/);
  assert.doesNotMatch(r.headers.get("set-cookie") || "", /hirzexa_sv|sb-/);
  const html = await r.text();
  assert.match(html, /portal-content/);
  assert.doesNotMatch(html, /HIRZEXA Intelligence|hz-os-root|flow-header/);
}
const missing = await fetch(`${base}/admin.flow/does-not-exist`);
assert.equal(missing.status, 404);
assert.match(await missing.text(), /portal-content/);
const callbackCheck = await fetch(`${base}/admin.flow/auth/callback`, {
  redirect: "manual",
});
assert.equal(callbackCheck.status, 302, "OAuth PKCE callback must route to BFF handler (not 404)");
assert.match(callbackCheck.headers.get("cache-control") || "", /no-store/);
assert.match(callbackCheck.headers.get("referrer-policy") || "", /no-referrer/);
assert.match(
  callbackCheck.headers.get("location") || "",
  /\/admin\.flow\/access\?auth_error=missing_callback_parameters/,
);
const sessionCheck = await fetch(`${base}/admin.flow/api/auth/session`);
assert.equal(sessionCheck.status, 200);
assert.match(sessionCheck.headers.get("cache-control") || "", /no-store/);
assert.match(sessionCheck.headers.get("referrer-policy") || "", /no-referrer/);
const sessionJson = await sessionCheck.json();
assert.equal(sessionJson.authenticated, false);
assert.equal(sessionJson.user, null);
const csrfCheck = await fetch(`${base}/admin.flow/api/invitations/inspect`, {
  method: "POST",
  headers: { "content-type": "application/json", origin: "https://evil.example" },
  body: JSON.stringify({ token: "sample-token-12345" }),
});
assert.equal(csrfCheck.status, 403, "Cross-origin BFF mutation must fail CSRF origin check");
const unauthedOrgs = await fetch(`${base}/admin.flow/api/organizations`, {
  headers: {
    cookie: "sb-project-auth-token=corporate; hirzexa_sv=corporate",
    authorization: "Bearer corporate-token",
  },
});
assert.equal(
  unauthedOrgs.status,
  401,
  "Corporate cookies/headers must never authenticate /admin.flow/api/organizations",
);
const unauthedBatchInvite = await fetch(
  `${base}/admin.flow/api/organizations/org_1234/invitations/batch`,
  {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: new URL(base).origin,
    },
    body: JSON.stringify({ emails: ["test@example.com"], role: "member" }),
  },
);
assert.equal(
  unauthedBatchInvite.status,
  401,
  "Unauthenticated batch invitation must return 401",
);
const crossOriginOrgCreate = await fetch(`${base}/admin.flow/api/organizations`, {
  method: "POST",
  headers: { "content-type": "application/json", origin: "https://evil.example" },
  body: JSON.stringify({ name: "Evil Org" }),
});
assert.equal(crossOriginOrgCreate.status, 403, "Cross-origin org creation must fail CSRF check");
const publicHome = await fetch(`${base}/`);
assert.equal(publicHome.status, 200, "Corporate website homepage remains unaffected");
const corporate = await fetch(`${base}/admin`, { redirect: "manual" });
assert.equal(corporate.status, 307);
assert.equal(new URL(corporate.headers.get("location"), base).pathname, "/admin/login");
const teamApi = await fetch(`${base}/api/admin/team`);
assert.equal(teamApi.status, 401);
checks.push(
  "All portal routes (/admin.flow, /orgs/:slug, /invitations/accept, /auth/callback, BFF session/CSRF) pass; corporate website and /admin guards remain active",
);

if (!process.argv.includes("--browser")) {
  console.log(JSON.stringify({ checks }, null, 2));
  process.exit(0);
}
const browser = spawn(
  process.env.CHROME_PATH ||
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  [
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--remote-debugging-port=9352",
    `--user-data-dir=${resolve(out, "browser-profile")}`,
    "about:blank",
  ],
  { windowsHide: true, stdio: "ignore" },
);
let socket,
  current = "";
const errors = [],
  failedRequests = [],
  layouts = [],
  forbiddenRequests = [];
try {
  let target;
  for (let i = 0; i < 50; i++) {
    try {
      target = (
        await (await fetch("http://127.0.0.1:9352/json/list")).json()
      ).find((t) => t.type === "page");
    } catch {}
    if (target) break;
    await new Promise((r) => setTimeout(r, 200));
  }
  assert.ok(target, "Headless Chrome started");
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    socket.addEventListener("open", res, { once: true });
    socket.addEventListener("error", rej, { once: true });
  });
  let id = 0;
  const pending = new Map();
  socket.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id);
      clearTimeout(p.timer);
      pending.delete(m.id);
      m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result);
    }
    if (m.method === "Runtime.exceptionThrown")
      errors.push({
        route: current,
        error:
          m.params.exceptionDetails.exception?.description ||
          m.params.exceptionDetails.text,
      });
    if (m.method === "Network.loadingFailed" && !m.params.canceled)
      failedRequests.push({ route: current, error: m.params.errorText });
    if (
      m.method === "Network.requestWillBeSent" &&
      /\/api\/(admin|analytics|applications|metrics)/.test(m.params.request.url)
    )
      forbiddenRequests.push(m.params.request.url);
  });
  const call = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const key = ++id;
      const timer = setTimeout(() => {
        pending.delete(key);
        reject(new Error(`Timeout: ${method}`));
      }, 30000);
      pending.set(key, { resolve, reject, timer });
      socket.send(JSON.stringify({ id: key, method, params }));
    });
  const evaluate = async (expression) => {
    const r = await call("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (r.exceptionDetails)
      throw new Error(
        r.exceptionDetails.exception?.description || r.exceptionDetails.text,
      );
    return r.result.value;
  };
  await call("Page.enable");
  await call("Runtime.enable");
  await call("Network.enable");
  async function navigate(path, locale = "en", theme = "light", width = 1440) {
    await call("Network.setCookie", {
      name: "hirzexa_flow_locale",
      value: locale,
      url: base,
      path: "/admin.flow",
    });
    await call("Network.setCookie", {
      name: "hirzexa_flow_theme",
      value: theme,
      url: base,
      path: "/admin.flow",
    });
    await call("Emulation.setDeviceMetricsOverride", {
      width,
      height: 1000,
      deviceScaleFactor: 1,
      mobile: false,
    });
    current = "/admin.flow" + path;
    await call("Page.navigate", { url: base + current });
    let ready = false;
    for (let i = 0; i < 120; i++) {
      await new Promise((r) => setTimeout(r, 100));
      ready = await evaluate(
        `location.pathname===${JSON.stringify(current)} && document.readyState==='complete' && !!document.querySelector('h1')`,
      );
      if (ready) break;
    }
    assert.ok(ready, `Page ready: ${current}`);
    await evaluate("document.fonts.ready.then(()=>true)");
  }
  async function shot(name) {
    const result = await call("Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: false,
    });
    await writeFile(
      join(out, name + ".png"),
      Buffer.from(result.data, "base64"),
    );
  }
  for (const path of routes.slice(0, 7))
    for (const locale of ["en", "ar"]) {
      await navigate(path, locale);
      for (const width of [390, 768, 1440]) {
        await call("Emulation.setDeviceMetricsOverride", {
          width,
          height: 1000,
          deviceScaleFactor: 1,
          mobile: false,
        });
        await new Promise((r) => setTimeout(r, 250));
        const state = await evaluate(
          `({route:location.pathname,width:innerWidth,scroll:document.documentElement.scrollWidth,lang:document.documentElement.lang,dir:document.documentElement.dir,h1:document.querySelector('h1').textContent,main:document.querySelectorAll('main').length,images:[...document.images].filter(i=>!i.complete||i.naturalWidth===0).length})`,
        );
        if (state.scroll > width) {
          await shot("overflow-debug");
          console.log(
            await evaluate(
              "[...document.querySelectorAll('main *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).map(e=>({tag:e.tagName,class:e.className,width:e.getBoundingClientRect().width})).slice(0,12)",
            ),
          );
        }
        assert.equal(state.lang, locale);
        assert.equal(state.dir, locale === "ar" ? "rtl" : "ltr");
        assert.equal(state.main, 1);
        assert.ok(
          state.scroll <= width,
          `Overflow ${current} ${locale} ${width}: ${state.scroll}`,
        );
        assert.equal(state.images, 0);
        layouts.push(state);
        if (width === 1440 || (path === "" && width === 390))
          await shot(`${path.slice(1) || "home"}-${locale}-${width}`);
      }
    }
  await navigate("", "en");
  await evaluate(
    "document.querySelector('[aria-label=\"Collapse sidebar\"]').click()",
  );
  assert.equal(
    await evaluate(
      "document.querySelector('.portal').classList.contains('is-collapsed')",
    ),
    true,
  );
  await evaluate(
    "document.querySelector('[aria-label=\"Expand sidebar\"]').click()",
  );
  await evaluate(
    "document.querySelector('[aria-label=\"Switch to dark theme\"]').click()",
  );
  assert.equal(
    await evaluate("document.documentElement.dataset.theme"),
    "dark",
  );
  await shot("home-en-dark");
  await call("Page.reload");
  await new Promise((r) => setTimeout(r, 700));
  assert.equal(
    await evaluate("document.documentElement.dataset.theme"),
    "dark",
  );
  await evaluate("document.querySelector('.language-button').click()");
  for (let i = 0; i < 40; i++) {
    await new Promise((r) => setTimeout(r, 100));
    if (await evaluate("document.documentElement.lang==='ar'")) break;
  }
  assert.equal(await evaluate("document.documentElement.dir"), "rtl");
  await shot("home-ar-dark");
  checks.push(
    "Theme persists through reload; language switch updates HTML direction; sidebar collapses",
  );

  await navigate("/team", "en");
  await evaluate(
    "document.querySelector('.page-heading .primary').focus();document.querySelector('.page-heading .primary').click()",
  );
  assert.equal(
    await evaluate("!!document.querySelector('dialog[open]')"),
    true,
  );
  await evaluate("[...document.querySelectorAll('dialog button:not([disabled])')].at(-1).focus()");
  await call("Input.dispatchKeyEvent", { type: "keyDown", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
  await call("Input.dispatchKeyEvent", { type: "keyUp", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
  assert.equal(await evaluate("document.querySelector('dialog').contains(document.activeElement)"), true);
  await evaluate(
    `(()=>{const el=document.querySelector('textarea');Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(el,'one@example.test, bad-email, one@example.test');el.dispatchEvent(new Event('input',{bubbles:true}));})()`,
  );
  await evaluate("document.querySelector('dialog form').requestSubmit()");
  assert.match(
    await evaluate("document.querySelector('.draft-result').textContent"),
    /bad-email/,
  );
  await call("Input.dispatchKeyEvent", {
    type: "keyDown",
    key: "Escape",
    code: "Escape",
    windowsVirtualKeyCode: 27,
  });
  assert.equal(
    await evaluate("!!document.querySelector('dialog[open]')"),
    false,
  );
  assert.equal(
    await evaluate(
      "document.activeElement===document.querySelector('.page-heading .primary')",
    ),
    true,
  );
  checks.push(
    "Invitation dialog validates drafts without sending; Escape closes and restores focus",
  );
  await navigate("/usage", "en");
  assert.equal(await evaluate("document.querySelector('[role=tab]').getAttribute('aria-controls')===document.querySelector('[role=tabpanel]').id"), true);
  await evaluate(
    "[...document.querySelectorAll('[role=tab]')].find(b=>b.textContent==='Team Members').click()",
  );
  assert.equal(await evaluate("!!document.querySelector('table')"), true);
  await navigate("/settings", "en");
  await evaluate(
    "[...document.querySelectorAll('.settings-nav button')].find(b=>b.textContent==='Data retention').click()",
  );
  assert.match(
    await evaluate("document.querySelector('.panel h2').textContent"),
    /Data retention/,
  );
  await navigate("/billing", "en");
  await evaluate(
    "[...document.querySelectorAll('[role=tab]')].find(b=>b.textContent==='Annual').click()",
  );
  assert.match(
    await evaluate("document.querySelector('[role=tabpanel]').textContent"),
    /Annual plan details unavailable/,
  );
  checks.push(
    "Usage tabs, settings sections and billing presentation switch without backend mutations",
  );
  await navigate("/privacy", "ar", "dark", 390);
  await evaluate("document.querySelector('.mobile-trigger').click()");
  await new Promise(r => setTimeout(r, 250));
  await evaluate("[...document.querySelectorAll('.sidebar a[href],.sidebar button:not([disabled])')].filter(n=>n.getClientRects().length).at(-1).focus()");
  await call("Input.dispatchKeyEvent", { type: "keyDown", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
  await call("Input.dispatchKeyEvent", { type: "keyUp", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
  assert.equal(await evaluate("document.activeElement===[...document.querySelectorAll('.sidebar a[href],.sidebar button:not([disabled])')].filter(n=>n.getClientRects().length)[0]"), true);
  assert.equal(
    await evaluate("document.querySelector('.workspace').inert"),
    true,
  );
  await shot("privacy-ar-dark-mobile-menu");
  await call("Input.dispatchKeyEvent", {
    type: "keyDown",
    key: "Escape",
    code: "Escape",
    windowsVirtualKeyCode: 27,
  });
  assert.equal(
    await evaluate("document.querySelector('.workspace').inert"),
    false,
  );
  assert.equal(
    await evaluate(
      "document.activeElement===document.querySelector('.mobile-trigger')",
    ),
    true,
  );
  checks.push(
    "Mobile RTL menu contains focus, makes content inert, closes with Escape and returns focus",
  );
  await navigate("", "en");
  await evaluate("document.querySelector('[data-popover=organization]').click()");
  assert.match(await evaluate("document.querySelector('#organization-popover').textContent"), /Organization selection is not available yet/);
  await evaluate("document.querySelector('[data-popover=account]').click()");
  assert.equal(await evaluate("document.querySelector('#account-popover a').getAttribute('href')"), "/admin.flow/access");
  await evaluate("document.querySelector('#account-popover a').click()");
  for (let i=0;i<40;i++){await new Promise(r=>setTimeout(r,100));if(await evaluate("location.pathname==='/admin.flow/access'"))break;}
  assert.equal(await evaluate("location.pathname"), "/admin.flow/access");
  checks.push("Organization menu shows no invented memberships; account navigation stays within customer routes");
  await navigate("/orgs/test-org", "en", "light", 1440);
  assert.ok(
    (await evaluate("document.documentElement.scrollWidth")) <= 1440,
    "Overflow on /admin.flow/orgs/test-org",
  );
  await call("Page.navigate", {
    url: `${base}/admin.flow/invitations/accept#token=sample-test-token-12345678`,
  });
  for (let i = 0; i < 80; i++) {
    await new Promise((r) => setTimeout(r, 100));
    const done = await evaluate(
      "location.pathname==='/admin.flow/invitations/accept' && location.hash==='' && document.readyState==='complete' && !document.querySelector('.loading-state')",
    );
    if (done) break;
  }
  assert.equal(
    await evaluate("location.hash"),
    "",
    "Invitation acceptance page must immediately strip #token= from URL hash",
  );
  assert.equal(
    await evaluate(
      "[...document.querySelectorAll('a[href]')].some(a=>/^\\/admin(?:\\/|$)/.test(a.getAttribute('href')))",
    ),
    false,
  );
  await navigate("/invitations/accept", "ar", "dark", 390);
  assert.ok(
    (await evaluate("document.documentElement.scrollWidth")) <= 390,
    "Overflow on /admin.flow/invitations/accept ar 390",
  );
  checks.push("Org slug route and invitation acceptance (#token stripping + EN/LTR & AR/RTL) verified without overflow");
  if (production) {
    const response = await fetch(`${base}/admin.flow/states`);
    assert.equal(response.status, 404, "Internal state review is excluded from production");
    checks.push("Internal state-review route is excluded from production");
  } else {
    await navigate("/states", "en");
    assert.equal(await evaluate("document.querySelectorAll('.panel').length"), 5);
    checks.push("Loading, empty, error, unauthorized and unavailable review states render locally");
  }
  assert.equal(
    forbiddenRequests.length,
    0,
    "No corporate APIs or marketing tracking requested",
  );
  assert.equal(errors.length, 0, JSON.stringify(errors));
  assert.equal(failedRequests.length, 0, JSON.stringify(failedRequests));
} catch (e) {
  errors.push({ route: current, error: e.stack });
  process.exitCode = 1;
} finally {
  socket?.close();
  browser.kill();
  const report = {
    checks,
    layouts,
    errors,
    failedRequests,
    forbiddenRequests,
    scope: "Local W1 shell; no Flow API or authenticated operations tested.",
  };
  await writeFile(join(out, "results.json"), JSON.stringify(report, null, 2));
  console.log(
    JSON.stringify(
      {
        checks,
        layoutChecks: layouts.length,
        errors,
        failedRequests,
        forbiddenRequests,
      },
      null,
      2,
    ),
  );
}
