import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { createServer as createTcpServer } from "node:net";
import { setTimeout as delay } from "node:timers/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const nextBin = require.resolve("next/dist/bin/next");

async function freePort() {
  const s = createTcpServer();
  await new Promise((res, rej) => {
    s.once("error", rej);
    s.listen(0, "127.0.0.1", res);
  });
  const port = s.address().port;
  await new Promise((res) => s.close(res));
  return port;
}

function parseSetCookies(headers) {
  const list =
    typeof headers.getSetCookie === "function"
      ? headers.getSetCookie()
      : [headers.get("set-cookie")].filter(Boolean);
  const map = new Map();
  for (const raw of list) {
    const [pair] = raw.split(";");
    const idx = pair.indexOf("=");
    if (idx > 0) {
      map.set(pair.slice(0, idx).trim(), {
        value: pair.slice(idx + 1).trim(),
        raw,
      });
    }
  }
  return map;
}

const apiPort = await freePort();
const portalPort = await freePort();
const portalOrigin = `http://127.0.0.1:${portalPort}`;
const portalBase = `${portalOrigin}/admin.flow`;

const org = {
  id: "org_acme",
  slug: "acme",
  name: "Acme Engineering",
  billing_email: "billing@acme.test",
  status: "active",
  plan_code: "teams_trial",
  access_state: "trial",
};

const usersByCode = {
  code_already: { id: "u_already", email: "already@acme.test", display_name: "Already SignedIn" },
  code_intruder: { id: "u_intruder", email: "intruder@forwarded.test", display_name: "Forwarded Intruder" },
  code_expired: { id: "u_expired", email: "expired@acme.test", display_name: "Expired Invitee" },
  code_revoked: { id: "u_revoked", email: "revoked@acme.test", display_name: "Revoked Invitee" },
  code_race: { id: "u_race", email: "race@acme.test", display_name: "Race Invitee" },
  code_decline: { id: "u_decline", email: "decline@acme.test", display_name: "Decline Invitee" },
  code_admin_inv: { id: "u_admin_inv", email: "newadmin@acme.test", display_name: "New Admin" },
};

const emailAccounts = new Map([
  [
    "existing@acme.test",
    { id: "u_existing", email: "existing@acme.test", password: "Password123!", display_name: "Existing User" },
  ],
  [
    "wrong-user@other.test",
    { id: "u_wrong", email: "wrong-user@other.test", password: "Password123!", display_name: "Wrong User" },
  ],
  [
    "target@acme.test",
    { id: "u_target", email: "target@acme.test", password: "Password123!", display_name: "Target User" },
  ],
]);

// token -> { user, aud }
const tokens = new Map();
const memberships = [];
let acceptCalls = 0;
let logoutFallbackCalls = 0;
let seq = 1;

const invitations = new Map([
  [
    "tok_existing_1234567890",
    {
      id: "inv_existing",
      organization_id: org.id,
      organization_name: org.name,
      organization_slug: org.slug,
      invited_email: "existing@acme.test",
      role: "member",
      status: "pending",
      expires_at: new Date(Date.now() + 86400_000 * 7).toISOString(),
    },
  ],
  [
    "tok_already_1234567890",
    {
      id: "inv_already",
      organization_id: org.id,
      organization_name: org.name,
      organization_slug: org.slug,
      invited_email: "already@acme.test",
      role: "member",
      status: "pending",
      expires_at: new Date(Date.now() + 86400_000 * 7).toISOString(),
    },
  ],
  [
    "tok_new_user_1234567890",
    {
      id: "inv_new_user",
      organization_id: org.id,
      organization_name: org.name,
      organization_slug: org.slug,
      invited_email: "instant-new@acme.test",
      role: "member",
      status: "pending",
      expires_at: new Date(Date.now() + 86400_000 * 7).toISOString(),
    },
  ],
  [
    "tok_switch_1234567890",
    {
      id: "inv_switch",
      organization_id: org.id,
      organization_name: org.name,
      organization_slug: org.slug,
      invited_email: "target@acme.test",
      role: "member",
      status: "pending",
      expires_at: new Date(Date.now() + 86400_000 * 7).toISOString(),
    },
  ],
  [
    "tok_forwarded_1234567890",
    {
      id: "inv_forwarded",
      organization_id: org.id,
      organization_name: org.name,
      organization_slug: org.slug,
      invited_email: "recipient@acme.test",
      role: "member",
      status: "pending",
      expires_at: new Date(Date.now() + 86400_000 * 7).toISOString(),
    },
  ],
  [
    "tok_expired_1234567890",
    {
      id: "inv_expired",
      organization_id: org.id,
      organization_name: org.name,
      organization_slug: org.slug,
      invited_email: "expired@acme.test",
      role: "member",
      status: "expired",
      expires_at: new Date(Date.now() - 3600_000).toISOString(),
    },
  ],
  [
    "tok_revoked_1234567890",
    {
      id: "inv_revoked",
      organization_id: org.id,
      organization_name: org.name,
      organization_slug: org.slug,
      invited_email: "revoked@acme.test",
      role: "member",
      status: "revoked",
      expires_at: new Date(Date.now() + 86400_000).toISOString(),
    },
  ],
  [
    "tok_race_1234567890",
    {
      id: "inv_race",
      organization_id: org.id,
      organization_name: org.name,
      organization_slug: org.slug,
      invited_email: "race@acme.test",
      role: "member",
      status: "pending",
      expires_at: new Date(Date.now() + 86400_000 * 7).toISOString(),
    },
  ],
  [
    "tok_decline_1234567890",
    {
      id: "inv_decline",
      organization_id: org.id,
      organization_name: org.name,
      organization_slug: org.slug,
      invited_email: "decline@acme.test",
      role: "member",
      status: "pending",
      expires_at: new Date(Date.now() + 86400_000 * 7).toISOString(),
    },
  ],
  [
    "tok_admin_1234567890",
    {
      id: "inv_admin",
      organization_id: org.id,
      organization_name: org.name,
      organization_slug: org.slug,
      invited_email: "newadmin@acme.test",
      role: "admin",
      status: "pending",
      expires_at: new Date(Date.now() + 86400_000 * 7).toISOString(),
    },
  ],
]);

function permsFor(role) {
  if (role === "admin" || role === "owner") {
    return [
      "admin_portal:access",
      "org:read",
      "org:update",
      "members:list",
      "invitations:create",
      "invitations:list",
      "invitations:revoke",
      "usage:read_org",
      "audit:read",
    ];
  }
  return ["org:read", "members:list", "departments:read", "policies:read", "entitlements:read"];
}

function json(res, status, data) {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(data));
}

function issueTokens(user, aud) {
  const accessToken = `jwt_${user.id}_${seq++}`;
  const refreshToken = `ref_${user.id}_${seq++}_${"r".repeat(20)}`;
  tokens.set(accessToken, { user, aud });
  return {
    access_token: accessToken,
    refresh_token: refreshToken,
    expires_in: 900,
    token_type: "Bearer",
    user,
    device: { id: `dev_${seq++}` },
  };
}

const apiServer = createServer(async (req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${apiPort}`);
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const bodyText = Buffer.concat(chunks).toString("utf8");
  const body = bodyText ? JSON.parse(bodyText) : {};

  if (req.method === "GET" && url.pathname === "/api/v1/auth/portal/config") {
    return json(res, 200, {
      environment: "staging",
      teams_enabled: true,
      portal_base_url: portalBase,
      auth_provider_mode: "supabase",
      oidc_issuer_url: "https://example.supabase.co/auth/v1",
      oidc_client_id: "supabase-auth",
      supabase_google_authorize_url: "https://example.supabase.co/auth/v1/authorize?provider=google",
      supabase_email_auth_enabled: true,
      allowed_portal_redirect_uris: [`${portalBase}/auth/callback`],
      token_audience: "hirzexa-flow-portal",
      access_token_ttl_seconds: 900,
      refresh_token_ttl_days: 7,
      native_app_launch: {
        supported_platforms: ["windows"],
        windows_protocol_scheme: "hirzexa-flow",
        team_deep_link: "hirzexa-flow://team",
        download_url: "https://hirzexa.com/download",
      },
      cookie_isolation_requirements: { host_only: true, path: "/admin.flow" },
    });
  }

  // Optional unauthenticated non-consuming preview endpoint
  if (req.method === "POST" && url.pathname === "/api/v1/invitations/preview") {
    const inv = invitations.get(body.token);
    if (!inv) {
      return json(res, 404, { error: { code: "invitation_not_found", message: "Invitation not found" } });
    }
    return json(res, 200, {
      invitation_id: inv.id,
      organization_name: inv.organization_name,
      organization_slug: inv.organization_slug,
      invited_email: inv.invited_email,
      role: inv.role,
      status: inv.status,
      expires_at: inv.expires_at,
    });
  }

  if (req.method === "POST" && url.pathname === "/api/v1/auth/portal/session/exchange") {
    const user = usersByCode[body.authorization_code];
    if (!user) return json(res, 401, { error: { code: "invalid_grant", message: "Invalid code" } });
    return json(res, 200, issueTokens(user, "hirzexa-flow-portal"));
  }

  if (req.method === "POST" && url.pathname === "/api/v1/auth/supabase/email") {
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (body.mode === "sign_in") {
      const acct = emailAccounts.get(email);
      if (!acct || acct.password !== password) {
        return json(res, 401, { error: { code: "invalid_credentials", message: "Invalid email or password" } });
      }
      // Deliberately issue client audience like Flow backend's current /auth/supabase/email
      return json(res, 200, {
        status: "authenticated",
        token_bundle: issueTokens(
          { id: acct.id, email: acct.email, display_name: acct.display_name },
          "hirzexa-flow-client",
        ),
      });
    }
    if (body.mode === "sign_up") {
      if (email === "confirm-new@acme.test") {
        return json(res, 200, {
          status: "confirmation_required",
          email,
          message: "Check your email to confirm your account.",
        });
      }
      const created = {
        id: `u_signup_${seq++}`,
        email,
        password,
        display_name: body.display_name || "New User",
      };
      emailAccounts.set(email, created);
      return json(res, 200, {
        status: "authenticated",
        token_bundle: issueTokens(
          { id: created.id, email: created.email, display_name: created.display_name },
          "hirzexa-flow-client",
        ),
      });
    }
    return json(res, 422, { error: { code: "invalid_mode", message: "Invalid mode" } });
  }

  if (req.method === "POST" && url.pathname === "/api/v1/auth/portal/session/logout") {
    const hdr = req.headers.authorization || "";
    const tok = hdr.startsWith("Bearer ") ? hdr.slice(7) : "";
    const entry = tokens.get(tok);
    if (!entry) return json(res, 401, { error: { code: "invalid_token", message: "Unauthorized" } });
    // Mirror Flow backend behavior: portal logout requires aud=hirzexa-flow-portal
    if (entry.aud !== "hirzexa-flow-portal") {
      return json(res, 403, { error: { code: "forbidden_audience", message: "Portal audience required" } });
    }
    tokens.delete(tok);
    return json(res, 200, { logged_out: true });
  }

  if (req.method === "POST" && url.pathname === "/api/v1/auth/logout") {
    const hdr = req.headers.authorization || "";
    const tok = hdr.startsWith("Bearer ") ? hdr.slice(7) : "";
    tokens.delete(tok);
    logoutFallbackCalls += 1;
    return json(res, 200, { logged_out: true });
  }

  const hdr = req.headers.authorization || "";
  const entry = hdr.startsWith("Bearer ") ? tokens.get(hdr.slice(7)) : null;
  if (!entry) {
    return json(res, 401, { error: { code: "invalid_token", message: "Unauthorized" } });
  }
  const user = entry.user;

  if (req.method === "GET" && url.pathname === "/api/v1/organizations/capabilities") {
    return json(res, 200, { teams_enabled: true, email_delivery_configured: true });
  }

  if (req.method === "GET" && url.pathname === "/api/v1/organizations") {
    const items = memberships
      .filter((m) => m.user_id === user.id && m.status === "active")
      .map((m) => ({
        ...org,
        my_role: m.role,
        my_membership_status: m.status,
      }));
    return json(res, 200, { items, total: items.length });
  }

  const rolesMatch = url.pathname.match(/^\/api\/v1\/organizations\/([^/]+)\/roles$/);
  if (req.method === "GET" && rolesMatch) {
    const mem = memberships.find((m) => m.org_id === rolesMatch[1] && m.user_id === user.id);
    if (!mem) return json(res, 403, { error: { code: "forbidden", message: "No membership" } });
    const perms = permsFor(mem.role);
    return json(res, 200, {
      organization_id: org.id,
      my_role: mem.role,
      admin_portal_eligible: mem.role === "owner" || mem.role === "admin",
      my_permissions: perms,
      invitable_roles: mem.role === "admin" ? ["member"] : [],
      assignable_roles: mem.role === "admin" ? ["member"] : [],
    });
  }

  if (req.method === "POST" && url.pathname === "/api/v1/invitations/inspect") {
    const inv = invitations.get(body.token);
    if (!inv) {
      return json(res, 404, { error: { code: "invitation_not_found", message: "Invitation not found" } });
    }
    return json(res, 200, {
      invitation_id: inv.id,
      organization_id: inv.organization_id,
      organization_name: inv.organization_name,
      organization_slug: inv.organization_slug,
      invited_email: inv.invited_email,
      role: inv.role,
      status: inv.status,
      expires_at: inv.expires_at,
      email_matches_current_user: user.email.toLowerCase() === inv.invited_email.toLowerCase(),
    });
  }

  if (req.method === "POST" && url.pathname === "/api/v1/invitations/accept") {
    acceptCalls += 1;
    const inv = invitations.get(body.token);
    if (!inv) {
      return json(res, 404, { error: { code: "invitation_not_found", message: "Invitation not found" } });
    }
    if (inv.status === "expired") {
      return json(res, 409, { error: { code: "invitation_expired", message: "Invitation has expired" } });
    }
    if (inv.status === "revoked") {
      return json(res, 409, { error: { code: "invitation_revoked", message: "Invitation has been revoked" } });
    }
    if (inv.status !== "pending") {
      return json(res, 409, { error: { code: "invitation_already_used", message: "Invitation already used" } });
    }
    if (user.email.toLowerCase() !== inv.invited_email.toLowerCase()) {
      return json(res, 403, { error: { code: "invitation_email_mismatch", message: "Email does not match invitation" } });
    }
    // Atomic single-winner transition (concurrency safe)
    inv.status = "accepted";
    if (!memberships.some((m) => m.org_id === inv.organization_id && m.user_id === user.id)) {
      memberships.push({
        org_id: inv.organization_id,
        user_id: user.id,
        role: inv.role,
        status: "active",
      });
    }
    const isAdmin = inv.role === "admin" || inv.role === "owner";
    return json(res, 200, {
      invitation_id: inv.id,
      organization_id: inv.organization_id,
      organization_name: inv.organization_name,
      organization_slug: inv.organization_slug,
      role: inv.role,
      status: "accepted",
      admin_portal_eligible: isAdmin,
      recommended_next_step: isAdmin ? "admin_portal" : "member_welcome",
      native_app_deep_link: `hirzexa-flow://team?org=${encodeURIComponent(inv.organization_slug)}&account=${encodeURIComponent(user.email)}`,
    });
  }

  if (req.method === "POST" && url.pathname === "/api/v1/invitations/reject") {
    const inv = invitations.get(body.token);
    if (!inv) {
      return json(res, 404, { error: { code: "invitation_not_found", message: "Invitation not found" } });
    }
    if (user.email.toLowerCase() !== inv.invited_email.toLowerCase()) {
      return json(res, 403, { error: { code: "invitation_email_mismatch", message: "Email does not match invitation" } });
    }
    if (inv.status !== "pending") {
      return json(res, 409, { error: { code: "invitation_already_used", message: "Invitation already processed" } });
    }
    inv.status = "rejected";
    return json(res, 200, {
      invitation_id: inv.id,
      organization_id: inv.organization_id,
      organization_name: inv.organization_name,
      role: inv.role,
      status: "rejected",
    });
  }

  return json(res, 404, { error: { code: "not_found", message: `Unhandled ${req.method} ${url.pathname}` } });
});

await new Promise((res) => apiServer.listen(apiPort, "127.0.0.1", res));

const child = spawn(
  process.execPath,
  [nextBin, "dev", "--hostname", "127.0.0.1", "--port", String(portalPort)],
  {
    cwd: fileURLToPath(new URL("../apps/flow-admin/", import.meta.url)),
    env: {
      PATH: process.env.PATH,
      SYSTEMROOT: process.env.SYSTEMROOT,
      WINDIR: process.env.WINDIR,
      NODE_ENV: "development",
      NEXT_TELEMETRY_DISABLED: "1",
      FLOW_API_BASE_URL: `http://127.0.0.1:${apiPort}`,
      FLOW_ADMIN_PORTAL_URL: portalBase,
      FLOW_PORTAL_SESSION_SECRET: "onboarding_test_secret_at_least_32_characters_long_1234",
    },
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  },
);

let stderr = "";
child.stderr.on("data", (d) => {
  stderr += d.toString();
});

async function waitForReady() {
  const deadline = Date.now() + 45_000;
  while (Date.now() < deadline) {
    try {
      const r = await fetch(`${portalBase}/api/auth/session`);
      if (r.status === 200) return;
    } catch {}
    await delay(250);
  }
  throw new Error(`Portal failed to start.\n${stderr}`);
}

class ClientSession {
  constructor() {
    this.cookies = new Map();
  }
  applySetCookies(headers) {
    const parsed = parseSetCookies(headers);
    for (const [k, v] of parsed.entries()) {
      if (v.value === "" || /Max-Age=0/i.test(v.raw)) {
        this.cookies.delete(k);
      } else {
        this.cookies.set(k, v.value);
      }
    }
    return parsed;
  }
  cookieHeader() {
    return [...this.cookies.entries()].map(([k, v]) => `${k}=${v}`).join("; ");
  }
  async req(path, opts = {}) {
    const headers = {
      ...(opts.method && opts.method !== "GET" && opts.method !== "HEAD" ? { origin: portalOrigin } : {}),
      ...(opts.headers || {}),
    };
    const ch = this.cookieHeader();
    if (ch) headers.cookie = ch;
    const res = await fetch(`${portalBase}${path}`, {
      redirect: "manual",
      ...opts,
      headers,
    });
    const setCookies = this.applySetCookies(res.headers);
    return { res, setCookies };
  }
  async fetchSession() {
    const { res } = await this.req("/api/auth/session");
    assert.equal(res.status, 200);
    return await res.json();
  }
  async oauthSignIn(code) {
    const { res: loginRes } = await this.req("/api/auth/login?next=/admin.flow/invitations/accept");
    assert.equal(loginRes.status, 302);
    const redirectLoc = new URL(loginRes.headers.get("location"));
    const redirectTo = new URL(redirectLoc.searchParams.get("redirect_to"));
    const state = redirectTo.searchParams.get("state");
    assert.ok(state, "OAuth state missing");
    const { res: cbRes } = await this.req(
      `/auth/callback?code=${encodeURIComponent(code)}&state=${encodeURIComponent(state)}`,
    );
    assert.equal(cbRes.status, 302);
    return cbRes.headers.get("location");
  }
}

try {
  await waitForReady();
  console.log("[1/10] Automated email security scanner safety (GET / HEAD never activate)");
  {
    const beforeAccepts = acceptCalls;
    const beforeMembers = memberships.length;
    for (const ua of [
      "Mozilla/5.0 (compatible; Microsoft-SafeLinks/1.0)",
      "Mimecast-Link-Protect/2.0",
      "Proofpoint-URL-Defense/1.0",
    ]) {
      const get1 = await fetch(`${portalBase}/invitations/accept`, { headers: { "user-agent": ua } });
      assert.equal(get1.status, 200);
      const html = await get1.text();
      assert.ok(!html.includes('class="sidebar"'), "Invitation page must be standalone without Admin Portal sidebar");
      assert.ok(html.includes("HIRZEXA"), "Invitation page must include HIRZEXA Flow branding");

      const get2 = await fetch(`${portalBase}/invite/accept`, { headers: { "user-agent": ua } });
      assert.equal(get2.status, 200);

      const head1 = await fetch(`${portalBase}/invitations/accept`, { method: "HEAD", headers: { "user-agent": ua } });
      assert.equal(head1.status, 200);
    }
    assert.equal(acceptCalls, beforeAccepts, "GET/HEAD requests must never trigger accept");
    assert.equal(memberships.length, beforeMembers, "GET/HEAD requests must never create membership");
    assert.equal(invitations.get("tok_existing_1234567890").status, "pending");
  }

  console.log("[2/10] CSRF origin check & unauthenticated token guard (invitation token is never an auth credential)");
  {
    const anon = new ClientSession();
    const { res: badOriginEmail } = await anon.req("/api/auth/email", {
      method: "POST",
      headers: { "content-type": "application/json", origin: "https://evil.attacker.test" },
      body: JSON.stringify({ mode: "sign_in", email: "existing@acme.test", password: "Password123!" }),
    });
    assert.equal(badOriginEmail.status, 403);

    const { res: badOriginAccept } = await anon.req("/api/invitations/accept", {
      method: "POST",
      headers: { "content-type": "application/json", origin: "https://evil.attacker.test" },
      body: JSON.stringify({ token: "tok_existing_1234567890" }),
    });
    assert.equal(badOriginAccept.status, 403);

    const { res: unauthAccept } = await anon.req("/api/invitations/accept", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_existing_1234567890" }),
    });
    assert.equal(unauthAccept.status, 401, "Unauthenticated POST accept must return 401 even with valid invitation token");
    assert.equal(invitations.get("tok_existing_1234567890").status, "pending");
  }

  console.log("[3/10] Signed-out existing user: preview + OAuth loginHint + inline email sign-in + accept");
  {
    const client = new ClientSession();
    const sess = await client.fetchSession();
    assert.equal(sess.authenticated, false);

    // Non-consuming preview before auth
    const { res: previewRes } = await client.req("/api/invitations/inspect", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_existing_1234567890" }),
    });
    assert.equal(previewRes.status, 200);
    const previewBody = await previewRes.json();
    assert.equal(previewBody.authenticated, false);
    assert.equal(previewBody.preview_available, true);
    assert.equal(previewBody.preview.organization_name, "Acme Engineering");
    assert.equal(previewBody.preview.invited_email, "existing@acme.test");
    assert.equal(previewBody.preview.role, "member");
    assert.equal(invitations.get("tok_existing_1234567890").status, "pending");

    // Verify Google OAuth login_hint propagation + cookie isolation
    const { res: oauthRes, setCookies: oauthCookies } = await client.req(
      "/api/auth/login?next=/admin.flow/invitations/accept&loginHint=existing%40acme.test",
    );
    assert.equal(oauthRes.status, 302);
    const oauthLoc = new URL(oauthRes.headers.get("location"));
    assert.equal(oauthLoc.searchParams.get("login_hint"), "existing@acme.test");
    assert.ok(oauthCookies.get("hirzexa_flow_oauth_state").raw.includes("Path=/admin.flow"));
    assert.ok(oauthCookies.get("hirzexa_flow_oauth_state").raw.includes("HttpOnly"));
    assert.ok(!/Domain=/i.test(oauthCookies.get("hirzexa_flow_oauth_state").raw), "Cookie must be host-only");

    // Inline email sign-in
    const { res: emailRes, setCookies: emailCookies } = await client.req("/api/auth/email", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        mode: "sign_in",
        email: "existing@acme.test",
        password: "Password123!",
      }),
    });
    assert.equal(emailRes.status, 200);
    const emailJson = await emailRes.json();
    assert.equal(emailJson.status, "authenticated");
    assert.ok(emailCookies.get("hirzexa_flow_portal_sid"), "Session cookie must be sealed on email sign-in");
    assert.ok(emailCookies.get("hirzexa_flow_portal_sid").raw.includes("Path=/admin.flow"));
    assert.ok(emailCookies.get("hirzexa_flow_portal_sid").raw.includes("HttpOnly"));

    // Accept invitation
    const { res: acceptRes } = await client.req("/api/invitations/accept", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_existing_1234567890" }),
    });
    assert.equal(acceptRes.status, 200);
    const acceptJson = await acceptRes.json();
    assert.equal(acceptJson.post_accept_destination, "/member/welcome");
    assert.equal(acceptJson.admin_portal_eligible, false);
  }

  console.log("[4/10] Existing authenticated user (matching email): direct accept + welcome page + deep link hygiene");
  {
    const client = new ClientSession();
    await client.oauthSignIn("code_already");
    const sess = await client.fetchSession();
    assert.equal(sess.authenticated, true);
    assert.equal(sess.user.email, "already@acme.test");

    const { res: inspectRes } = await client.req("/api/invitations/inspect", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_already_1234567890" }),
    });
    assert.equal(inspectRes.status, 200);
    const inspected = await inspectRes.json();
    assert.equal(inspected.email_matches_current_user, true);

    const { res: acceptRes } = await client.req("/api/invitations/accept", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_already_1234567890" }),
    });
    assert.equal(acceptRes.status, 200);
    const accepted = await acceptRes.json();
    assert.equal(accepted.post_accept_destination, "/member/welcome");

    const { res: welcomeRes } = await client.req("/member/welcome");
    assert.equal(welcomeRes.status, 200);
    const html = await welcomeRes.text();
    assert.ok(!html.includes('class="sidebar"'), "Member welcome must NOT render Admin Portal sidebar");
    assert.ok(html.includes("Acme Engineering"), "Welcome page must display organization name");
    assert.ok(html.includes("already@acme.test"), "Welcome page must instruct signing in with invited account");
    assert.ok(html.includes("https://hirzexa.com/download"), "Welcome page must include verified download URL");
    assert.ok(
      html.includes("hirzexa-flow://team?org=acme&amp;account=already%40acme.test") ||
        html.includes("hirzexa-flow://team?org=acme&account=already%40acme.test"),
      "Welcome page must embed approved native launch deep link",
    );
    // Deep-link hygiene: ensure no forbidden auth parameters appear inside any hirzexa-flow:// URI
    const deepLinks = html.match(/hirzexa-flow:\/\/[^"'<\s]+/g) || [];
    assert.ok(deepLinks.length > 0, "At least one hirzexa-flow:// link expected");
    for (const uri of deepLinks) {
      assert.ok(!uri.includes("#"), `Deep link must not contain fragments: ${uri}`);
      assert.ok(
        !/(token|jwt|secret|code|role|is_admin|permissions|session|cookie)=/i.test(uri),
        `Deep link contains forbidden param: ${uri}`,
      );
    }

    // Ordinary member must NEVER gain Admin Portal access (SSR denies with zero admin sidebar/nav)
    const { res: adminRes } = await client.req("/orgs/acme");
    const adminHtml = await adminRes.text();
    assert.ok(!adminHtml.includes('class="sidebar"'), "Ordinary member must NOT see Admin Portal sidebar on /orgs/acme");
    assert.ok(
      adminHtml.includes("Admin Portal access restricted") || adminRes.status === 403,
      "Ordinary member must be explicitly denied on /orgs/acme",
    );
  }

  console.log("[5/10] New user without account: confirmation_required AND instant sign_up + accept");
  {
    const client = new ClientSession();

    // Case A: email confirmation required -> must NOT issue session cookie
    const { res: confirmRes, setCookies: confirmCookies } = await client.req("/api/auth/email", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        mode: "sign_up",
        email: "confirm-new@acme.test",
        password: "Password123!",
        display_name: "Confirm New",
      }),
    });
    assert.equal(confirmRes.status, 200);
    const confirmData = await confirmRes.json();
    assert.equal(confirmData.status, "confirmation_required");
    assert.ok(!confirmCookies.get("hirzexa_flow_portal_sid"), "No session cookie before email confirmation");

    // Case B: instant sign_up authenticated -> accepts invitation -> /member/welcome
    const { res: signupRes, setCookies: signupCookies } = await client.req("/api/auth/email", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        mode: "sign_up",
        email: "instant-new@acme.test",
        password: "Password123!",
        display_name: "Instant New",
      }),
    });
    assert.equal(signupRes.status, 200);
    const signupData = await signupRes.json();
    assert.equal(signupData.status, "authenticated");
    assert.ok(signupCookies.get("hirzexa_flow_portal_sid"));

    const { res: acceptRes } = await client.req("/api/invitations/accept", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_new_user_1234567890" }),
    });
    assert.equal(acceptRes.status, 200);
    const accepted = await acceptRes.json();
    assert.equal(accepted.post_accept_destination, "/member/welcome");
  }

  console.log("[6/10] Mismatched authenticated account + clean account switching (including logout fallback)");
  {
    const client = new ClientSession();

    // Sign in as wrong-user@other.test (issues client-audience JWT)
    const { res: wrongLogin } = await client.req("/api/auth/email", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        mode: "sign_in",
        email: "wrong-user@other.test",
        password: "Password123!",
      }),
    });
    assert.equal(wrongLogin.status, 200);

    // Inspect target@acme.test's invitation -> email_matches_current_user: false
    const { res: inspectRes } = await client.req("/api/invitations/inspect", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_switch_1234567890" }),
    });
    assert.equal(inspectRes.status, 200);
    const inspected = await inspectRes.json();
    assert.equal(inspected.email_matches_current_user, false);

    // Direct accept must be blocked with 403
    const { res: blockedAccept } = await client.req("/api/invitations/accept", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_switch_1234567890" }),
    });
    assert.equal(blockedAccept.status, 403);
    assert.equal(invitations.get("tok_switch_1234567890").status, "pending");

    // Sign out (must fall back to /api/v1/auth/logout cleanly for email-auth session)
    const beforeFallbacks = logoutFallbackCalls;
    const { res: logoutRes } = await client.req("/api/auth/logout", {
      method: "POST",
    });
    assert.equal(logoutRes.status, 200);
    assert.equal(logoutFallbackCalls, beforeFallbacks + 1, "Logout must fall back to /api/v1/auth/logout on 403");
    assert.ok(!client.cookies.has("hirzexa_flow_portal_sid"));

    // Sign in as target@acme.test and accept
    const { res: rightLogin } = await client.req("/api/auth/email", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        mode: "sign_in",
        email: "target@acme.test",
        password: "Password123!",
      }),
    });
    assert.equal(rightLogin.status, 200);

    const { res: acceptRes } = await client.req("/api/invitations/accept", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_switch_1234567890" }),
    });
    assert.equal(acceptRes.status, 200);
    assert.equal((await acceptRes.json()).post_accept_destination, "/member/welcome");
  }

  console.log("[7/10] Forwarded invitation blocked for non-recipient account");
  {
    const client = new ClientSession();
    await client.oauthSignIn("code_intruder");

    const { res: acceptRes } = await client.req("/api/invitations/accept", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_forwarded_1234567890" }),
    });
    assert.equal(acceptRes.status, 403);
    assert.equal(invitations.get("tok_forwarded_1234567890").status, "pending");
    assert.ok(!memberships.some((m) => m.user_id === "u_intruder"));
  }

  console.log("[8/10] Expired & Revoked invitations rejected with zero membership creation");
  {
    const expiredClient = new ClientSession();
    await expiredClient.oauthSignIn("code_expired");
    const { res: expInspect } = await expiredClient.req("/api/invitations/inspect", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_expired_1234567890" }),
    });
    assert.equal((await expInspect.json()).status, "expired");
    const { res: expAccept } = await expiredClient.req("/api/invitations/accept", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_expired_1234567890" }),
    });
    assert.equal(expAccept.status, 409);
    assert.ok(!memberships.some((m) => m.user_id === "u_expired"));

    const revokedClient = new ClientSession();
    await revokedClient.oauthSignIn("code_revoked");
    const { res: revInspect } = await revokedClient.req("/api/invitations/inspect", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_revoked_1234567890" }),
    });
    assert.equal((await revInspect.json()).status, "revoked");
    const { res: revAccept } = await revokedClient.req("/api/invitations/accept", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_revoked_1234567890" }),
    });
    assert.equal(revAccept.status, 409);
    assert.ok(!memberships.some((m) => m.user_id === "u_revoked"));
  }

  console.log("[9/10] Concurrent & Duplicate acceptance requests + Decline flow");
  {
    const raceClient = new ClientSession();
    await raceClient.oauthSignIn("code_race");

    const [r1, r2] = await Promise.all([
      raceClient.req("/api/invitations/accept", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token: "tok_race_1234567890" }),
      }),
      raceClient.req("/api/invitations/accept", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token: "tok_race_1234567890" }),
      }),
    ]);
    const statuses = [r1.res.status, r2.res.status].sort((a, b) => a - b);
    assert.deepEqual(statuses, [200, 409], `Expected [200, 409] for concurrent accept, got ${statuses}`);
    assert.equal(
      memberships.filter((m) => m.user_id === "u_race").length,
      1,
      "Exactly one membership must exist after concurrent accept",
    );

    // Sequential duplicate replay
    const { res: r3 } = await raceClient.req("/api/invitations/accept", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_race_1234567890" }),
    });
    assert.equal(r3.status, 409);

    // Decline flow
    const declineClient = new ClientSession();
    await declineClient.oauthSignIn("code_decline");
    const { res: declineRes } = await declineClient.req("/api/invitations/reject", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_decline_1234567890" }),
    });
    assert.equal(declineRes.status, 200);
    assert.equal(invitations.get("tok_decline_1234567890").status, "rejected");
    assert.ok(!memberships.some((m) => m.user_id === "u_decline"));

    // Subsequent accept after decline must fail
    const { res: afterDecline } = await declineClient.req("/api/invitations/accept", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_decline_1234567890" }),
    });
    assert.equal(afterDecline.status, 409);
  }

  console.log("[10/10] Admin invitation routes to /orgs/acme while member invitations route to /member/welcome");
  {
    const adminClient = new ClientSession();
    await adminClient.oauthSignIn("code_admin_inv");

    const { res: acceptRes } = await adminClient.req("/api/invitations/accept", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_admin_1234567890" }),
    });
    assert.equal(acceptRes.status, 200);
    const accepted = await acceptRes.json();
    assert.equal(accepted.admin_portal_eligible, true);
    assert.equal(accepted.post_accept_destination, "/orgs/acme");
  }

  console.log("ALL 10 INVITATION ONBOARDING ACCEPTANCE SCENARIOS PASSED.");
} finally {
  child.kill();
  await new Promise((res) => apiServer.close(res));
}
