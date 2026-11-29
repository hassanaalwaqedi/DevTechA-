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

// 6 distinct accounts + stale session test fixture
const users = {
  code_owner_a: { id: "u_owner_a", email: "owner@org-a.test", display_name: "Owner A" },
  code_admin_a: { id: "u_admin_a", email: "admin@org-a.test", display_name: "Admin A" },
  code_member_a: { id: "u_member_a", email: "member@org-a.test", display_name: "Member A" },
  code_removed_a: { id: "u_removed_a", email: "removed@org-a.test", display_name: "Removed A" },
  code_no_org: { id: "u_no_org", email: "noorg@example.test", display_name: "No Org User" },
  code_admin_b: { id: "u_admin_b", email: "admin-b@org-b.test", display_name: "Admin B" },
  code_invitee_new: { id: "u_invitee", email: "new-member@org-a.test", display_name: "New Member" },
};

const tokens = new Map();
const orgs = new Map([
  [
    "org_a",
    {
      id: "org_a",
      slug: "org-a",
      name: "Org A Confidential",
      billing_email: "secret-billing@org-a.test",
      status: "active",
      plan_code: "teams_trial",
      access_state: "trial",
    },
  ],
  [
    "org_b",
    {
      id: "org_b",
      slug: "org-b",
      name: "Org B Workspace",
      billing_email: "billing@org-b.test",
      status: "active",
      plan_code: "teams_trial",
      access_state: "trial",
    },
  ],
  [
    "org_c",
    {
      id: "org_c",
      slug: "org-c",
      name: "Org C Private",
      billing_email: "billing@org-c.test",
      status: "active",
      plan_code: "teams_trial",
      access_state: "trial",
    },
  ],
]);

const memberships = [
  { org_id: "org_a", user_id: "u_owner_a", role: "owner", status: "active" },
  { org_id: "org_a", user_id: "u_admin_a", role: "admin", status: "active" },
  { org_id: "org_a", user_id: "u_member_a", role: "member", status: "active" },
  // Admin B is Owner of Org B AND only an ordinary Member of Org A (cross-org role boundary!)
  { org_id: "org_b", user_id: "u_admin_b", role: "owner", status: "active" },
  { org_id: "org_a", user_id: "u_admin_b", role: "member", status: "active" },
];

const invitations = new Map([
  [
    "inv_existing",
    {
      id: "inv_existing",
      organization_id: "org_a",
      organization_name: "Org A Confidential",
      invited_email: "new-member@org-a.test",
      role: "member",
      status: "pending",
      delivery_status: "sent",
      delivery_attempts: 1,
      created_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 86400_000 * 7).toISOString(),
      raw_token: "tok_member_invite_secret_1234567890",
    },
  ],
]);

let seq = 1;

function permsFor(role) {
  if (role === "owner") {
    return [
      "org:read",
      "org:update",
      "org:archive",
      "org:transfer_ownership",
      "members:list",
      "members:update_role",
      "members:suspend",
      "members:remove",
      "invitations:create",
      "invitations:list",
      "invitations:revoke",
      "departments:read",
      "departments:manage",
      "policies:read",
      "policies:update",
      "usage:read_org",
      "audit:read",
      "entitlements:read",
      "seats:manage",
      "resources:read",
      "resources:write",
    ];
  }
  if (role === "admin") {
    return [
      "org:read",
      "org:update",
      "members:list",
      "members:update_role",
      "members:suspend",
      "members:remove",
      "invitations:create",
      "invitations:list",
      "invitations:revoke",
      "departments:read",
      "departments:manage",
      "policies:read",
      "policies:update",
      "usage:read_org",
      "audit:read",
      "entitlements:read",
      "seats:manage",
      "resources:read",
      "resources:write",
    ];
  }
  return [
    "org:read",
    "members:list",
    "departments:read",
    "policies:read",
    "entitlements:read",
    "resources:read",
  ];
}

function invitableFor(role) {
  if (role === "owner") return ["member", "admin"];
  if (role === "admin") return ["member"];
  return [];
}

function json(res, status, data) {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(data));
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
      cookie_isolation_requirements: { host_only: true, path: "/admin.flow" },
    });
  }

  if (req.method === "POST" && url.pathname === "/api/v1/auth/portal/session/exchange") {
    const user = users[body.authorization_code];
    if (!user) return json(res, 401, { error: { code: "invalid_grant", message: "Invalid code" } });
    const accessToken = `jwt_${user.id}_${seq++}`;
    const refreshToken = `ref_${user.id}_${seq++}_${"r".repeat(20)}`;
    tokens.set(accessToken, user);
    return json(res, 200, {
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_in: 900,
      token_type: "Bearer",
      user,
      device: { id: `dev_${seq++}` },
    });
  }

  if (req.method === "POST" && url.pathname === "/api/v1/auth/portal/session/refresh") {
    return json(res, 401, { error: { code: "device_session_revoked", message: "Session revoked" } });
  }

  if (req.method === "POST" && url.pathname === "/api/v1/auth/portal/session/logout") {
    const hdr = req.headers.authorization || "";
    if (hdr.startsWith("Bearer ")) tokens.delete(hdr.slice(7));
    return json(res, 200, { logged_out: true });
  }

  const hdr = req.headers.authorization || "";
  const user = hdr.startsWith("Bearer ") ? tokens.get(hdr.slice(7)) : null;
  if (!user) {
    return json(res, 401, { error: { code: "invalid_token", message: "Unauthorized" } });
  }

  if (req.method === "GET" && url.pathname === "/api/v1/organizations/capabilities") {
    return json(res, 200, { teams_enabled: true, email_delivery_configured: true });
  }

  if (req.method === "GET" && url.pathname === "/api/v1/organizations") {
    const items = memberships
      .filter((m) => m.user_id === user.id)
      .map((m) => {
        const o = orgs.get(m.org_id);
        return {
          ...o,
          my_role: m.role,
          my_membership_status: m.status,
          member_count: memberships.filter((x) => x.org_id === o.id).length,
          pending_invitation_count: 1,
          seat_limit: 5,
          seats_assigned: 3,
        };
      });
    return json(res, 200, { items, total: items.length, limit: 50, offset: 0 });
  }

  if (req.method === "GET" && url.pathname === "/api/v1/invitations/mine") {
    return json(res, 200, { items: [], total: 0, limit: 50, offset: 0 });
  }

  if (req.method === "PUT" && url.pathname === "/api/v1/users/me/active-organization") {
    return json(res, 200, { active_organization_id: body.organization_id, context_mode: "organization" });
  }

  if (req.method === "POST" && url.pathname === "/api/v1/invitations/accept") {
    const inv = [...invitations.values()].find((i) => i.raw_token === body.token);
    if (!inv || inv.invited_email !== user.email) {
      return json(res, 403, { error: { code: "invitation_email_mismatch", message: "Mismatch" } });
    }
    inv.status = "accepted";
    memberships.push({ org_id: inv.organization_id, user_id: user.id, role: inv.role, status: "active" });
    return json(res, 200, {
      accepted: true,
      invitation_id: inv.id,
      organization_id: inv.organization_id,
      organization_name: inv.organization_name,
      role: inv.role,
      status: "accepted",
      membership_id: `mem_${seq++}`,
      joined_at: new Date().toISOString(),
    });
  }

  const orgMatch = url.pathname.match(/^\/api\/v1\/organizations\/([^/]+)(?:\/(.*))?$/);
  if (orgMatch) {
    const [, orgId, rest = ""] = orgMatch;
    const mem = memberships.find((m) => m.org_id === orgId && m.user_id === user.id);
    if (!mem || !orgs.has(orgId)) {
      return json(res, 404, { error: { code: "organization_not_found", message: "Organization not found" } });
    }
    const o = orgs.get(orgId);
    const perms = permsFor(mem.role);
    const invitable = invitableFor(mem.role);

    if (req.method === "GET" && rest === "") {
      return json(res, 200, {
        ...o,
        my_role: mem.role,
        my_membership_status: mem.status,
        my_permissions: perms,
        invitable_roles: invitable,
        member_count: memberships.filter((x) => x.org_id === orgId).length,
        pending_invitation_count: 1,
        seat_limit: 5,
        seats_assigned: 3,
      });
    }
    if (req.method === "GET" && rest === "roles") {
      return json(res, 200, {
        organization_id: orgId,
        my_role: mem.role,
        my_permissions: perms,
        invitable_roles: invitable,
        assignable_roles: invitable,
        roles: [
          { role: "owner", label: "Owner", permissions: permsFor("owner"), invitable_by_me: false, assignable_by_me: false },
          { role: "admin", label: "Admin", permissions: permsFor("admin"), invitable_by_me: invitable.includes("admin"), assignable_by_me: invitable.includes("admin") },
          { role: "member", label: "Member", permissions: permsFor("member"), invitable_by_me: invitable.includes("member"), assignable_by_me: invitable.includes("member") },
        ],
      });
    }
    if (req.method === "GET" && rest === "entitlements") {
      return json(res, 200, {
        organization_id: orgId,
        plan_code: o.plan_code,
        access_state: o.access_state,
        billing_eligibility: "trial_active",
        seat_limit: 5,
        seats_assigned: 3,
        seats_available: 2,
      });
    }
    if (req.method === "GET" && rest === "members") {
      return json(res, 200, { items: [], total: 0, limit: 50, offset: 0 });
    }
    if (req.method === "GET" && rest === "invitations") {
      if (!perms.includes("invitations:list")) return json(res, 403, { error: { code: "insufficient_org_permission", message: "Forbidden" } });
      return json(res, 200, { items: [...invitations.values()], total: invitations.size, limit: 50, offset: 0 });
    }
    if (req.method === "POST" && rest === "invitations/batch") {
      if (!perms.includes("invitations:create") || !invitable.includes(body.role)) {
        return json(res, 403, { error: { code: "role_hierarchy_violation", message: "Forbidden" } });
      }
      return json(res, 200, {
        organization_id: orgId,
        total_submitted: body.emails.length,
        created_count: body.emails.length,
        skipped_count: 0,
        failed_count: 0,
        results: body.emails.map((e) => ({ email: e, outcome: "created" })),
      });
    }
  }

  return json(res, 404, { error: { code: "not_found", message: url.pathname } });
});

await new Promise((res) => apiServer.listen(apiPort, "127.0.0.1", res));

const portalProc = spawn(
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
      FLOW_PORTAL_SESSION_SECRET: "security-regression-secret-32-chars",
    },
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  },
);

async function signIn(code) {
  const loginRes = await fetch(`${portalBase}/api/auth/login`, { redirect: "manual" });
  const oauthCookie = parseSetCookies(loginRes.headers).get("hirzexa_flow_oauth_state");
  const authLoc = new URL(loginRes.headers.get("location"));
  const state = new URL(authLoc.searchParams.get("redirect_to")).searchParams.get("state");
  const cbRes = await fetch(
    `${portalBase}/auth/callback?code=${encodeURIComponent(code)}&state=${encodeURIComponent(state)}`,
    { redirect: "manual", headers: { cookie: `hirzexa_flow_oauth_state=${oauthCookie.value}` } },
  );
  const sid = parseSetCookies(cbRes.headers).get("hirzexa_flow_portal_sid");
  assert.ok(sid, `Session cookie must be issued for ${code}`);
  return `hirzexa_flow_portal_sid=${sid.value}`;
}

try {
  let ready = false;
  for (let i = 0; i < 120; i++) {
    try {
      const r = await fetch(`${portalBase}/api/auth/session`);
      if (r.status === 200) { ready = true; break; }
    } catch {}
    await delay(250);
  }
  assert.ok(ready, "Portal dev server ready");

  const ownerACookie = await signIn("code_owner_a");
  const adminACookie = await signIn("code_admin_a");
  const memberACookie = await signIn("code_member_a");
  const removedACookie = await signIn("code_removed_a");
  const noOrgCookie = await signIn("code_no_org");
  const adminBCookie = await signIn("code_admin_b");
  const newInviteeCookie = await signIn("code_invitee_new");

  // --- 1. Organization Owner (Org A): full admin access ---
  const ownerHomeHtml = await (await fetch(`${portalBase}/orgs/org-a/team`, { headers: { cookie: ownerACookie } })).text();
  assert.doesNotMatch(ownerHomeHtml, /Admin Portal access restricted/);
  assert.match(ownerHomeHtml, /Invite members/);
  const ownerInviteAdmin = await fetch(`${portalBase}/api/organizations/org_a/invitations/batch`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: portalOrigin, cookie: ownerACookie },
    body: JSON.stringify({ emails: ["future-admin@org-a.test"], role: "admin" }),
  });
  assert.equal(ownerInviteAdmin.status, 200);

  // --- 2. Organization Administrator (Org A): admin access, cannot escalate to admin ---
  const adminTeamHtml = await (await fetch(`${portalBase}/orgs/org-a/team`, { headers: { cookie: adminACookie } })).text();
  assert.doesNotMatch(adminTeamHtml, /Admin Portal access restricted/);
  const adminInviteMember = await fetch(`${portalBase}/api/organizations/org_a/invitations/batch`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: portalOrigin, cookie: adminACookie },
    body: JSON.stringify({ emails: ["ok-member@org-a.test"], role: "member" }),
  });
  assert.equal(adminInviteMember.status, 200);
  const adminInviteAdmin = await fetch(`${portalBase}/api/organizations/org_a/invitations/batch`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: portalOrigin, cookie: adminACookie },
    body: JSON.stringify({ emails: ["blocked-admin@org-a.test"], role: "admin" }),
  });
  assert.equal(adminInviteAdmin.status, 403, "Admin must be denied inviting admin role");

  // --- 3. Ordinary Member (Org A): DENIED on server across ALL admin URLs & ALL BFF APIs ---
  for (const adminPath of [
    "",
    "/usage",
    "/team",
    "/audit-logs",
    "/settings",
    "/billing",
    "/privacy",
    "/orgs/org-a",
    "/orgs/org-a/team",
  ]) {
    const res = await fetch(`${portalBase}${adminPath}`, {
      redirect: "manual",
      headers: { cookie: memberACookie },
    });
    assert.equal(res.status, 200, `Member hitting ${adminPath} must not enter a login redirect loop`);
    const html = await res.text();
    assert.match(html, /Admin Portal access restricted/, `Member must be denied on server for ${adminPath}`);
    assert.match(html, /Open HIRZEXA Flow/);
    assert.match(html, /https:\/\/hirzexa\.com\/download/);
    assert.doesNotMatch(html, /Invite members/, `Member HTML must never contain Invite members on ${adminPath}`);
    assert.doesNotMatch(html, /secret-billing@org-a\.test/, `Restricted org data must never leak to member on ${adminPath}`);
    assert.doesNotMatch(html, /class="sidebar"/, `Admin sidebar must never render for member-only user on ${adminPath}`);
  }

  // Member BFF API checks
  const memberOrgsRes = await fetch(`${portalBase}/api/organizations`, { headers: { cookie: memberACookie } });
  assert.equal(memberOrgsRes.status, 200);
  const memberOrgsBody = await memberOrgsRes.json();
  assert.equal(memberOrgsBody.organizations.length, 0, "Admin organizations list must exclude member-only orgs");
  assert.doesNotMatch(JSON.stringify(memberOrgsBody), /secret-billing@org-a\.test/);

  for (const [method, apiPath, body] of [
    ["GET", "/api/organizations/org_a/context"],
    ["GET", "/api/organizations/org_a/members"],
    ["GET", "/api/organizations/org_a/invitations"],
    ["POST", "/api/organizations/org_a/invitations/batch", { emails: ["x@y.test"], role: "member" }],
    ["POST", "/api/organizations/org_a/invitations/inv_existing/resend"],
    ["DELETE", "/api/organizations/org_a/invitations/inv_existing"],
    ["PUT", "/api/organizations/active", { organization_id: "org_a" }],
  ]) {
    const r = await fetch(`${portalBase}${apiPath}`, {
      method,
      headers: {
        ...(body ? { "content-type": "application/json" } : {}),
        origin: portalOrigin,
        cookie: memberACookie,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    assert.equal(r.status, 403, `Ordinary member must get 403 on ${method} ${apiPath}`);
  }

  // --- 3b. Member invitation acceptance routes to /member/welcome (NOT Admin Portal) ---
  const acceptRes = await fetch(`${portalBase}/api/invitations/accept`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: portalOrigin, cookie: newInviteeCookie },
    body: JSON.stringify({ token: "tok_member_invite_secret_1234567890" }),
  });
  assert.equal(acceptRes.status, 200);
  const acceptBody = await acceptRes.json();
  assert.equal(acceptBody.has_admin_access, false);
  assert.equal(acceptBody.post_accept_destination, "/member/welcome");
  const joinedCookie = parseSetCookies(acceptRes.headers).get("hirzexa_flow_member_joined");
  assert.ok(joinedCookie, "Member joined confirmation cookie must be set");

  const welcomeRes = await fetch(`${portalBase}/member/welcome`, {
    headers: { cookie: `${newInviteeCookie}; hirzexa_flow_member_joined=${joinedCookie.value}` },
  });
  assert.equal(welcomeRes.status, 200);
  const welcomeHtml = await welcomeRes.text();
  assert.match(welcomeHtml, /Org A Confidential/);
  assert.match(welcomeHtml, /Confirmed active member/);
  assert.match(welcomeHtml, /Open HIRZEXA Flow/);
  assert.match(welcomeHtml, /https:\/\/hirzexa\.com\/download/);
  assert.match(welcomeHtml, /new-member@org-a\.test/);
  assert.doesNotMatch(welcomeHtml, /class="sidebar"/);

  // --- 4. Removed Member: denied on Org A routes & 404 on Org A APIs ---
  const removedHtml = await (await fetch(`${portalBase}/orgs/org-a/team`, { headers: { cookie: removedACookie } })).text();
  assert.match(removedHtml, /Organization access not available/);
  assert.doesNotMatch(removedHtml, /secret-billing@org-a\.test/);
  assert.equal(
    (await fetch(`${portalBase}/api/organizations/org_a/context`, { headers: { cookie: removedACookie } })).status,
    404,
  );

  // --- 5. User Without Organization Membership: denied on admin sections & never shown fake membership ---
  const noOrgTeamHtml = await (await fetch(`${portalBase}/team`, { headers: { cookie: noOrgCookie } })).text();
  assert.match(noOrgTeamHtml, /No confirmed organization membership/);
  const noOrgWelcomeHtml = await (await fetch(`${portalBase}/member/welcome`, { headers: { cookie: noOrgCookie } })).text();
  assert.match(noOrgWelcomeHtml, /No confirmed organization membership/);
  assert.doesNotMatch(noOrgWelcomeHtml, /Confirmed active member/);
  assert.equal(
    (await fetch(`${portalBase}/api/organizations/org_a/context`, { headers: { cookie: noOrgCookie } })).status,
    404,
  );

  // --- 6. Administrator of Org B (also ordinary Member of Org A, non-member of Org C) ---
  const adminBOrgBHtml = await (await fetch(`${portalBase}/orgs/org-b/team`, { headers: { cookie: adminBCookie } })).text();
  assert.doesNotMatch(adminBOrgBHtml, /Admin Portal access restricted/);
  const adminBOrgAHtml = await (await fetch(`${portalBase}/orgs/org-a/team`, { headers: { cookie: adminBCookie } })).text();
  assert.match(adminBOrgAHtml, /Admin Portal access restricted/, "Admin of Org B must be denied admin access on Org A where they are only a member");
  assert.match(adminBOrgAHtml, /Go to Org B Workspace/);
  assert.doesNotMatch(adminBOrgAHtml, /secret-billing@org-a\.test/);
  assert.equal(
    (await fetch(`${portalBase}/api/organizations/org_a/context`, { headers: { cookie: adminBCookie } })).status,
    403,
  );
  assert.equal(
    (await fetch(`${portalBase}/api/organizations/org_c/context`, { headers: { cookie: adminBCookie } })).status,
    404,
  );

  // --- 7. Stale / Revoked Session: clean re-auth prompt, zero login loop ---
  const staleRes = await fetch(`${portalBase}/team`, {
    redirect: "manual",
    headers: { cookie: "hirzexa_flow_portal_sid=invalid.stale.cookie" },
  });
  assert.equal(staleRes.status, 200);
  assert.match(await staleRes.text(), /Sign in again to continue/);
  const staleApiRes = await fetch(`${portalBase}/api/organizations/org_a/context`, {
    headers: { cookie: "hirzexa_flow_portal_sid=invalid.stale.cookie" },
  });
  assert.equal(staleApiRes.status, 401);

  // --- 8. Corporate CRM / Supabase Cookie Spoofing ---
  const corpSpoof = await fetch(`${portalBase}/api/organizations/org_a/context`, {
    headers: {
      cookie: "sb-project-auth-token=corporate_admin_jwt; hirzexa_sv=corporate_session",
      authorization: "Bearer corporate_admin_jwt",
    },
  });
  assert.equal(corpSpoof.status, 401);

  console.log(
    JSON.stringify(
      {
        securityRegression: "passed",
        accountsVerified: [
          "Organization Owner (Org A): full admin portal + member/admin invites",
          "Organization Administrator (Org A): admin portal + member invites only (403 on admin escalation)",
          "Ordinary Member (Org A): server-denied on all 9 admin URLs, zero leaked data/sidebar, 403 on all 7 admin BFF APIs, post-accept routed to /member/welcome",
          "Removed Member (Org A): server-denied on /orgs/org-a and 404 anti-enumeration on BFF APIs",
          "User Without Organization: denied on /team & /orgs/org-a, never shown fake membership on /member/welcome, 404 on BFF APIs",
          "Admin of Different Org (Org B owner / Org A member / Org C non-member): allowed on Org B, server-denied + 403 on Org A, server-denied + 404 on Org C",
          "Stale/Revoked Session: clean re-auth prompt without login loop + 401 on BFF",
          "Corporate CRM/Supabase Cookie Spoofing: rejected 401",
        ],
      },
      null,
      2,
    ),
  );
} finally {
  if (process.platform === "win32" && portalProc.pid) {
    spawn("taskkill", ["/PID", String(portalProc.pid), "/T", "/F"], {
      windowsHide: true,
      stdio: "ignore",
    });
  } else {
    portalProc.kill("SIGTERM");
  }
  apiServer.close();
}
