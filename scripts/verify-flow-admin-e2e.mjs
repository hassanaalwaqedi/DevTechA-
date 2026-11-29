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

// Contract-faithful Flow API v1.2.0 test server exercising the real compiled Next.js BFF.
const users = {
  code_owner: { id: "u_owner", email: "owner@acme.test", display_name: "Owner Alice" },
  code_invitee: { id: "u_member", email: "member@acme.test", display_name: "Member Bob" },
  code_outsider: { id: "u_outsider", email: "outsider@other.test", display_name: "Outsider Eve" },
};
const tokens = new Map();
const orgs = new Map();
const memberships = []; // { org_id, user_id, role, status }
const invitations = new Map();
let idCounter = 1;

function authUser(req) {
  const hdr = req.headers.authorization || "";
  if (!hdr.startsWith("Bearer ")) return null;
  return tokens.get(hdr.slice(7)) || null;
}

function getMembership(orgId, userId) {
  return memberships.find((m) => m.org_id === orgId && m.user_id === userId) || null;
}

function rolePermissions(role) {
  if (role === "owner") {
    return [
      "org:read",
      "members:list",
      "members:update_role",
      "invitations:create",
      "invitations:list",
      "invitations:revoke",
      "entitlements:read",
    ];
  }
  if (role === "admin") {
    return [
      "org:read",
      "members:list",
      "invitations:create",
      "invitations:list",
      "invitations:revoke",
      "entitlements:read",
    ];
  }
  return ["org:read", "members:list", "entitlements:read"];
}

function invitableRoles(role) {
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
  for await (const chunk of req) chunks.push(chunk);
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
    if (!user || !body.code_verifier || body.redirect_uri !== `${portalBase}/auth/callback`) {
      return json(res, 401, { error: { code: "invalid_grant", message: "Invalid code" } });
    }
    const accessToken = `jwt_${user.id}_${idCounter++}`;
    const refreshToken = `ref_${user.id}_${idCounter++}_${"x".repeat(20)}`;
    tokens.set(accessToken, user);
    return json(res, 200, {
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_in: 900,
      token_type: "Bearer",
      user,
      device: { id: `dev_${idCounter++}` },
    });
  }

  if (req.method === "POST" && url.pathname === "/api/v1/auth/portal/session/logout") {
    const hdr = req.headers.authorization || "";
    if (hdr.startsWith("Bearer ")) tokens.delete(hdr.slice(7));
    return json(res, 200, { logged_out: true });
  }

  const user = authUser(req);
  if (!user) {
    return json(res, 401, { error: { code: "invalid_token", message: "Unauthorized" } });
  }

  if (req.method === "GET" && url.pathname === "/api/v1/organizations/capabilities") {
    return json(res, 200, {
      teams_enabled: true,
      email_delivery_configured: true,
      portal_configured: true,
      portal_url: portalBase,
      supported_roles: ["owner", "admin", "member"],
      reserved_future_roles: ["it_admin", "billing_admin"],
    });
  }

  if (req.method === "GET" && url.pathname === "/api/v1/organizations") {
    const items = memberships
      .filter((m) => m.user_id === user.id)
      .map((m) => {
        const org = orgs.get(m.org_id);
        return {
          ...org,
          my_role: m.role,
          my_membership_status: m.status,
          member_count: memberships.filter((x) => x.org_id === org.id).length,
          pending_invitation_count: [...invitations.values()].filter(
            (i) => i.organization_id === org.id && i.status === "pending",
          ).length,
          seat_limit: 5,
          seats_assigned: memberships.filter((x) => x.org_id === org.id).length,
          plan_code: "teams_trial",
          access_state: "trial",
        };
      });
    return json(res, 200, { items, total: items.length, limit: 50, offset: 0 });
  }

  if (req.method === "POST" && url.pathname === "/api/v1/organizations") {
    const id = `org_${idCounter++}`;
    const slug = body.slug || body.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const org = { id, name: body.name, slug, status: "active", default_locale: body.default_locale || "en" };
    orgs.set(id, org);
    memberships.push({ org_id: id, user_id: user.id, role: "owner", status: "active" });
    return json(res, 201, {
      ...org,
      my_role: "owner",
      my_membership_status: "active",
      my_permissions: rolePermissions("owner"),
      invitable_roles: invitableRoles("owner"),
      member_count: 1,
      pending_invitation_count: 0,
      seat_limit: 5,
      seats_assigned: 1,
      plan_code: "teams_trial",
      access_state: "trial",
    });
  }

  if (req.method === "PUT" && url.pathname === "/api/v1/users/me/active-organization") {
    if (body.organization_id && !getMembership(body.organization_id, user.id)) {
      return json(res, 404, { error: { code: "organization_not_found", message: "Not found" } });
    }
    return json(res, 200, { active_organization_id: body.organization_id, context_mode: "organization" });
  }

  if (req.method === "GET" && url.pathname === "/api/v1/invitations/mine") {
    const items = [...invitations.values()].filter(
      (i) => i.invited_email === user.email && i.status === "pending",
    );
    return json(res, 200, { items, total: items.length, limit: 50, offset: 0 });
  }

  if (req.method === "POST" && url.pathname === "/api/v1/invitations/inspect") {
    const inv = [...invitations.values()].find((i) => i.raw_token === body.token);
    if (!inv) {
      return json(res, 404, { error: { code: "invitation_not_found", message: "Invalid token" } });
    }
    const org = orgs.get(inv.organization_id);
    return json(res, 200, {
      id: inv.id,
      organization_id: inv.organization_id,
      organization_name: org.name,
      organization_slug: org.slug,
      role: inv.role,
      invited_email: inv.invited_email,
      status: inv.status,
      expires_at: inv.expires_at,
      email_matches_current_user: inv.invited_email === user.email,
    });
  }

  if (req.method === "POST" && url.pathname === "/api/v1/invitations/accept") {
    const inv = [...invitations.values()].find((i) => i.raw_token === body.token);
    if (!inv || inv.status !== "pending") {
      return json(res, 409, { error: { code: "invitation_already_used", message: "Not pending" } });
    }
    if (inv.invited_email !== user.email) {
      return json(res, 403, { error: { code: "invitation_email_mismatch", message: "Email mismatch" } });
    }
    inv.status = "accepted";
    memberships.push({ org_id: inv.organization_id, user_id: user.id, role: inv.role, status: "active" });
    return json(res, 200, {
      accepted: true,
      invitation_id: inv.id,
      organization_id: inv.organization_id,
      organization_name: orgs.get(inv.organization_id).name,
      role: inv.role,
      status: "accepted",
      membership_id: `mem_${idCounter++}`,
      joined_at: new Date().toISOString(),
    });
  }

  const orgMatch = url.pathname.match(/^\/api\/v1\/organizations\/([^/]+)(?:\/(.*))?$/);
  if (orgMatch) {
    const [, orgId, rest = ""] = orgMatch;
    const mem = getMembership(orgId, user.id);
    // Anti-enumeration cross-tenant isolation
    if (!mem || !orgs.has(orgId)) {
      return json(res, 404, { error: { code: "organization_not_found", message: "Organization not found" } });
    }
    const org = orgs.get(orgId);
    const invitable = invitableRoles(mem.role);
    const perms = rolePermissions(mem.role);

    if (req.method === "GET" && rest === "") {
      return json(res, 200, {
        ...org,
        my_role: mem.role,
        my_membership_status: mem.status,
        my_permissions: perms,
        invitable_roles: invitable,
        member_count: memberships.filter((m) => m.org_id === orgId).length,
        pending_invitation_count: [...invitations.values()].filter(
          (i) => i.organization_id === orgId && i.status === "pending",
        ).length,
        seat_limit: 5,
        seats_assigned: memberships.filter((m) => m.org_id === orgId).length,
        plan_code: "teams_trial",
        access_state: "trial",
      });
    }

    if (req.method === "GET" && rest === "roles") {
      return json(res, 200, {
        organization_id: orgId,
        my_role: mem.role,
        my_permissions: perms,
        invitable_roles: invitable,
        assignable_roles: invitable,
        reserved_future_roles: ["it_admin", "billing_admin"],
        roles: [
          { role: "owner", label: "Owner", permissions: rolePermissions("owner"), invitable_by_me: false, assignable_by_me: false },
          { role: "admin", label: "Admin", permissions: rolePermissions("admin"), invitable_by_me: invitable.includes("admin"), assignable_by_me: invitable.includes("admin") },
          { role: "member", label: "Member", permissions: rolePermissions("member"), invitable_by_me: invitable.includes("member"), assignable_by_me: invitable.includes("member") },
        ],
      });
    }

    if (req.method === "GET" && rest === "entitlements") {
      const assigned = memberships.filter((m) => m.org_id === orgId).length;
      return json(res, 200, {
        organization_id: orgId,
        plan_code: "teams_trial",
        access_state: "trial",
        billing_eligibility: "trial_active",
        seat_limit: 5,
        seats_assigned: assigned,
        seats_available: 5 - assigned,
      });
    }

    if (req.method === "GET" && rest === "members") {
      const items = memberships
        .filter((m) => m.org_id === orgId)
        .map((m) => {
          const u = Object.values(users).find((x) => x.id === m.user_id);
          return {
            membership_id: `mem_${m.user_id}`,
            user_id: m.user_id,
            email: u.email,
            display_name: u.display_name,
            role: m.role,
            status: m.status,
            seat_status: "assigned",
            joined_at: new Date().toISOString(),
            departments: [],
          };
        });
      return json(res, 200, { items, total: items.length, limit: 50, offset: 0 });
    }

    if (req.method === "GET" && rest === "invitations") {
      if (!perms.includes("invitations:list")) {
        return json(res, 403, { error: { code: "insufficient_org_permission", message: "Forbidden" } });
      }
      const statusFilter = url.searchParams.get("status");
      const items = [...invitations.values()].filter(
        (i) => i.organization_id === orgId && (!statusFilter || i.status === statusFilter),
      );
      return json(res, 200, { items, total: items.length, limit: 50, offset: 0 });
    }

    if (req.method === "POST" && rest === "invitations/batch") {
      if (!perms.includes("invitations:create") || !invitable.includes(body.role)) {
        return json(res, 403, { error: { code: "insufficient_org_permission", message: "Role not permitted" } });
      }
      const results = [];
      let created = 0;
      for (const email of body.emails) {
        const invId = `inv_${idCounter++}`;
        const rawToken = `tok_${invId}_${"a".repeat(24)}`;
        const record = {
          id: invId,
          organization_id: orgId,
          organization_name: org.name,
          invited_email: email,
          role: body.role,
          status: "pending",
          delivery_status: "sent",
          delivery_attempts: 1,
          delivery_error_code: null,
          created_at: new Date().toISOString(),
          expires_at: new Date(Date.now() + 86400_000 * 7).toISOString(),
          raw_token: rawToken,
        };
        invitations.set(invId, record);
        created += 1;
        results.push({ email, outcome: "created", invitation: record });
      }
      return json(res, 200, {
        organization_id: orgId,
        total_submitted: body.emails.length,
        created_count: created,
        skipped_count: 0,
        failed_count: 0,
        results,
      });
    }

    const resendMatch = rest.match(/^invitations\/([^/]+)\/resend$/);
    if (req.method === "POST" && resendMatch) {
      if (!perms.includes("invitations:create")) {
        return json(res, 403, { error: { code: "insufficient_org_permission", message: "Forbidden" } });
      }
      const inv = invitations.get(resendMatch[1]);
      if (!inv || inv.organization_id !== orgId) {
        return json(res, 404, { error: { code: "invitation_not_found", message: "Not found" } });
      }
      inv.raw_token = `tok_rotated_${idCounter++}_${"b".repeat(24)}`;
      inv.delivery_attempts += 1;
      inv.delivery_status = "sent";
      return json(res, 200, inv);
    }

    const revokeMatch = rest.match(/^invitations\/([^/]+)$/);
    if (req.method === "DELETE" && revokeMatch) {
      if (!perms.includes("invitations:revoke")) {
        return json(res, 403, { error: { code: "insufficient_org_permission", message: "Forbidden" } });
      }
      const inv = invitations.get(revokeMatch[1]);
      if (!inv || inv.organization_id !== orgId) {
        return json(res, 404, { error: { code: "invitation_not_found", message: "Not found" } });
      }
      inv.status = "revoked";
      return json(res, 200, inv);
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
      FLOW_PORTAL_SESSION_SECRET: "test-e2e-portal-session-secret-32-chars",
    },
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  },
);
let portalStderr = "";
portalProc.stderr.on("data", (chunk) => {
  portalStderr += chunk.toString();
});

async function signInAs(code) {
  const loginRes = await fetch(`${portalBase}/api/auth/login`, { redirect: "manual" });
  assert.equal(loginRes.status, 302);
  const cookies1 = parseSetCookies(loginRes.headers);
  const oauthCookie = cookies1.get("hirzexa_flow_oauth_state");
  assert.ok(oauthCookie, "OAuth state cookie must be set");
  assert.match(oauthCookie.raw, /Path=\/admin\.flow/i);
  assert.match(oauthCookie.raw, /HttpOnly/i);
  assert.doesNotMatch(oauthCookie.raw, /Domain=/i);

  const authLoc = new URL(loginRes.headers.get("location"));
  const redirectTo = new URL(authLoc.searchParams.get("redirect_to"));
  const state = redirectTo.searchParams.get("state");
  assert.ok(state, "CSRF state must be carried in redirect_to");

  const cbRes = await fetch(
    `${portalBase}/auth/callback?code=${encodeURIComponent(code)}&state=${encodeURIComponent(state)}`,
    {
      redirect: "manual",
      headers: { cookie: `hirzexa_flow_oauth_state=${oauthCookie.value}` },
    },
  );
  assert.equal(cbRes.status, 302);
  assert.equal(cbRes.headers.get("location"), portalBase);
  const cookies2 = parseSetCookies(cbRes.headers);
  const sidCookie = cookies2.get("hirzexa_flow_portal_sid");
  assert.ok(sidCookie, "Portal BFF session cookie must be set");
  assert.match(sidCookie.raw, /Path=\/admin\.flow/i);
  assert.match(sidCookie.raw, /HttpOnly/i);
  assert.doesNotMatch(sidCookie.raw, /Domain=/i);
  return `hirzexa_flow_portal_sid=${sidCookie.value}`;
}

try {
  // Wait for portal readiness
  let ready = false;
  for (let i = 0; i < 120; i++) {
    assert.equal(portalProc.exitCode, null, `Portal exited early: ${portalStderr}`);
    try {
      const r = await fetch(`${portalBase}/api/auth/session`);
      if (r.status === 200) {
        ready = true;
        break;
      }
    } catch {}
    await delay(250);
  }
  assert.ok(ready, `Portal did not become ready: ${portalStderr}`);

  // 1. Flow OAuth PKCE authentication as Owner
  const ownerCookie = await signInAs("code_owner");
  const sessionRes = await fetch(`${portalBase}/api/auth/session`, {
    headers: { cookie: ownerCookie },
  });
  const sessionBody = await sessionRes.json();
  assert.equal(sessionBody.authenticated, true);
  assert.equal(sessionBody.user.email, "owner@acme.test");
  assert.equal(sessionBody.access_token, undefined, "Never leak raw JWT to browser");

  // 2. Create organization
  const createOrgRes = await fetch(`${portalBase}/api/organizations`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: portalOrigin,
      cookie: ownerCookie,
    },
    body: JSON.stringify({ name: "Acme Voice", default_locale: "en" }),
  });
  assert.equal(createOrgRes.status, 201);
  const org = await createOrgRes.json();
  assert.equal(org.name, "Acme Voice");

  // 3. Select organization & retrieve authoritative roles + permissions
  const switchRes = await fetch(`${portalBase}/api/organizations/active`, {
    method: "PUT",
    headers: { "content-type": "application/json", origin: portalOrigin, cookie: ownerCookie },
    body: JSON.stringify({ organization_id: org.id }),
  });
  assert.equal(switchRes.status, 200);

  const ctxRes = await fetch(`${portalBase}/api/organizations/${org.id}/context`, {
    headers: { cookie: ownerCookie },
  });
  assert.equal(ctxRes.status, 200);
  const ctx = await ctxRes.json();
  assert.deepEqual(ctx.roles_info.invitable_roles, ["member", "admin"]);

  // 4. Send batch invitation & verify Resend delivery status
  const inviteRes = await fetch(`${portalBase}/api/organizations/${org.id}/invitations/batch`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: portalOrigin, cookie: ownerCookie },
    body: JSON.stringify({ emails: ["member@acme.test"], role: "member", locale: "en" }),
  });
  assert.equal(inviteRes.status, 200);
  const batch = await inviteRes.json();
  assert.equal(batch.created_count, 1);
  assert.equal(batch.results[0].invitation.delivery_status, "sent");
  const invId = batch.results[0].invitation.id;

  // 5. Resend invitation (rotates token)
  const resendRes = await fetch(
    `${portalBase}/api/organizations/${org.id}/invitations/${invId}/resend`,
    { method: "POST", headers: { origin: portalOrigin, cookie: ownerCookie } },
  );
  assert.equal(resendRes.status, 200);
  const resent = await resendRes.json();
  assert.equal(resent.delivery_attempts, 2);
  const rotatedToken = invitations.get(invId).raw_token;

  // 6. Invitee authenticates, inspects (verified email match), and accepts invitation
  const memberCookie = await signInAs("code_invitee");
  const inspectRes = await fetch(`${portalBase}/api/invitations/inspect`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: portalOrigin, cookie: memberCookie },
    body: JSON.stringify({ token: rotatedToken }),
  });
  assert.equal(inspectRes.status, 200);
  const inspected = await inspectRes.json();
  assert.equal(inspected.email_matches_current_user, true);
  assert.equal(inspected.organization_name, "Acme Voice");

  const acceptRes = await fetch(`${portalBase}/api/invitations/accept`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: portalOrigin, cookie: memberCookie },
    body: JSON.stringify({ token: rotatedToken, invitation_id: inspected.id }),
  });
  assert.equal(acceptRes.status, 200);
  assert.equal((await acceptRes.json()).accepted, true);

  // 7. Membership synchronization check
  const membersRes = await fetch(`${portalBase}/api/organizations/${org.id}/members`, {
    headers: { cookie: ownerCookie },
  });
  assert.equal(membersRes.status, 200);
  assert.equal((await membersRes.json()).total, 2);

  // 8. Role-based authorization: ordinary member is denied admin context AND cannot invite
  const memberCtxRes = await fetch(
    `${portalBase}/api/organizations/${org.id}/context`,
    { headers: { cookie: memberCookie } },
  );
  assert.equal(memberCtxRes.status, 403, "Ordinary member must be denied 403 on admin /context");
  const forbiddenInvite = await fetch(
    `${portalBase}/api/organizations/${org.id}/invitations/batch`,
    {
      method: "POST",
      headers: { "content-type": "application/json", origin: portalOrigin, cookie: memberCookie },
      body: JSON.stringify({ emails: ["someone@acme.test"], role: "member", locale: "en" }),
    },
  );
  assert.equal(forbiddenInvite.status, 403);

  // 9. Cross-tenant isolation: outsider receives 404 anti-enumeration
  const outsiderCookie = await signInAs("code_outsider");
  const crossCtx = await fetch(`${portalBase}/api/organizations/${org.id}/context`, {
    headers: { cookie: outsiderCookie },
  });
  assert.equal(crossCtx.status, 404);
  const crossMembers = await fetch(`${portalBase}/api/organizations/${org.id}/members`, {
    headers: { cookie: outsiderCookie },
  });
  assert.equal(crossMembers.status, 404);

  // 10. Revoke invitation
  const invite2 = await (
    await fetch(`${portalBase}/api/organizations/${org.id}/invitations/batch`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: portalOrigin, cookie: ownerCookie },
      body: JSON.stringify({ emails: ["revoke-me@acme.test"], role: "member", locale: "en" }),
    })
  ).json();
  const inv2Id = invite2.results[0].invitation.id;
  const revokeRes = await fetch(
    `${portalBase}/api/organizations/${org.id}/invitations/${inv2Id}`,
    { method: "DELETE", headers: { origin: portalOrigin, cookie: ownerCookie } },
  );
  assert.equal(revokeRes.status, 200);
  assert.equal((await revokeRes.json()).status, "revoked");

  // 11. Logout clears portal cookie
  const logoutRes = await fetch(`${portalBase}/api/auth/logout`, {
    method: "POST",
    headers: { origin: portalOrigin, cookie: ownerCookie },
  });
  assert.equal(logoutRes.status, 200);
  assert.match(logoutRes.headers.get("set-cookie") || "", /Max-Age=0/i);

  console.log(
    JSON.stringify(
      {
        e2e: "passed",
        verified: [
          "Flow OAuth2 PKCE login + CSRF state round-trip + host-only Path=/admin.flow HttpOnly cookie",
          "Organization creation (POST /api/v1/organizations)",
          "Organization selection + authoritative RBAC role discovery (GET /roles)",
          "Batch invitation creation + Resend delivery_status reporting",
          "Invitation resend (token rotation) and revoke",
          "Invitation inspect + verified email match + accept + membership sync",
          "Role-based authorization (member denied 403 on invite)",
          "Cross-tenant isolation (outsider denied 404 anti-enumeration)",
          "Portal logout clears session cookie",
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
