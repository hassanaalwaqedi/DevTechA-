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

const users = {
  code_owner: { id: "u_owner", email: "owner@acme.test", display_name: "Owner Alice" },
  code_admin: { id: "u_admin", email: "admin@acme.test", display_name: "Admin Bob" },
  code_member: { id: "u_member", email: "member@acme.test", display_name: "Member Carol" },
};
const tokens = new Map();
let seq = 1;
let lastBillingHeaders = {};
let lastCheckoutBody = null;

function permsFor(role) {
  if (role === "owner") {
    return [
      "admin_portal:access",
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
    ];
  }
  if (role === "admin") {
    return [
      "admin_portal:access",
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
    ];
  }
  return ["org:read", "members:list", "entitlements:read", "policies:read"];
}

function roleForUser(userId) {
  if (userId === "u_owner") return "owner";
  if (userId === "u_admin") return "admin";
  return "member";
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
    if (!user) return json(res, 401, { error: { code: "invalid_grant", message: "Bad code" } });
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

  // Public billing catalog
  if (req.method === "GET" && url.pathname === "/api/v1/billing/plans") {
    lastBillingHeaders = { ...req.headers };
    const isTR = (req.headers["cf-ipcountry"] || req.headers["x-vercel-ip-country"]) === "TR";
    return json(res, 200, {
      provider: "polar",
      billing_enabled: true,
      selected_currency: isTR ? "TRY" : "USD",
      detected_country: isTR ? "TR" : "US",
      refund_policy_days: 14,
      terms_url: "https://hirzexa.com/terms#billing",
      refund_policy_url: "https://hirzexa.com/terms#cancellation",
      plans: [
        {
          plan_code: "team",
          display_name: "HIRZEXA Flow Team",
          tagline: "Built for teams",
          currency: isTR ? "TRY" : "USD",
          monthly_price_usd: 15,
          annual_monthly_price_usd: 12,
          annual_total_usd: 144,
          display_monthly_price: isTR ? 450 : 15,
          display_annual_monthly_price: isTR ? 360 : 12,
          display_annual_total: isTR ? 4320 : 144,
          annual_savings_percent: 20,
          per_seat: true,
          daily_audio_minutes: 180,
          monthly_audio_minutes: 1200,
          max_session_minutes: 120,
          max_dictionary_terms: 2000,
          checkout_available: true,
          monthly_checkout_available: true,
          annual_checkout_available: true,
          highlights: ["Shared dictionary", "Team leaderboard"],
        },
      ],
    });
  }

  const hdr = req.headers.authorization || "";
  const user = hdr.startsWith("Bearer ") ? tokens.get(hdr.slice(7)) : null;
  if (!user) return json(res, 401, { error: { code: "invalid_token", message: "Unauthorized" } });

  const role = roleForUser(user.id);
  const perms = permsFor(role);

  if (req.method === "GET" && url.pathname === "/api/v1/organizations/me/access") {
    return json(res, 200, {
      user,
      teams_enabled: true,
      has_any_organization: true,
      has_any_admin_portal_access: role !== "member",
      recommended_web_destination: role !== "member" ? "admin_portal" : "member_onboarding",
      workspaces: [
        {
          organization_id: "org_a",
          name: "Acme Flow",
          slug: "org-a",
          status: "active",
          role,
          membership_status: "active",
          is_active_context: true,
          admin_portal_eligible: role !== "member",
          effective_permissions: perms,
          invitable_roles: role === "owner" ? ["member", "admin"] : role === "admin" ? ["member"] : [],
        },
      ],
    });
  }

  if (req.method === "POST" && url.pathname === "/api/v1/billing/checkout") {
    lastBillingHeaders = { ...req.headers };
    lastCheckoutBody = body;
    return json(res, 200, {
      provider: "polar",
      checkout_id: "chk_123",
      checkout_url: "https://polar.sh/checkout/chk_123",
      plan_code: body.plan_code,
      billing_interval: body.billing_interval,
    });
  }

  if (req.method === "POST" && url.pathname === "/api/v1/billing/portal") {
    return json(res, 200, {
      provider: "polar",
      portal_url: "https://polar.sh/portal/org_a",
    });
  }

  const orgMatch = url.pathname.match(/^\/api\/v1\/organizations\/org_a(?:\/(.*))?$/);
  if (orgMatch) {
    const rest = orgMatch[1] || "";

    if (req.method === "GET" && rest === "roles") {
      return json(res, 200, {
        organization_id: "org_a",
        my_role: role,
        my_permissions: perms,
        invitable_roles: role === "owner" ? ["member", "admin"] : role === "admin" ? ["member"] : [],
        assignable_roles: role === "owner" ? ["member", "admin"] : role === "admin" ? ["member"] : [],
        roles: [
          { role: "owner", label: "Owner", permissions: permsFor("owner"), invitable_by_me: false, assignable_by_me: false },
          { role: "admin", label: "Admin", permissions: permsFor("admin"), invitable_by_me: role === "owner", assignable_by_me: role === "owner" },
          { role: "member", label: "Member", permissions: permsFor("member"), invitable_by_me: role !== "member", assignable_by_me: role !== "member" },
        ],
      });
    }

    if (req.method === "GET" && rest === "") {
      return json(res, 200, {
        id: "org_a",
        slug: "org-a",
        name: "Acme Flow",
        status: "active",
        billing_email: "billing@acme.test",
        default_locale: "en",
        my_role: role,
        my_membership_status: "active",
        member_count: 3,
        pending_invitation_count: 1,
        seat_limit: 5,
        seats_assigned: 3,
        plan_code: "team_trial",
        access_state: "trial",
      });
    }

    if (req.method === "PATCH" && rest === "") {
      return json(res, 200, {
        id: "org_a",
        slug: body.slug || "org-a",
        name: body.name || "Acme Flow",
        status: "active",
        billing_email: body.billing_email ?? "billing@acme.test",
        default_locale: body.default_locale || "en",
        my_role: role,
        my_membership_status: "active",
      });
    }

    if (req.method === "POST" && rest === "archive") {
      return json(res, 200, { id: "org_a", slug: "org-a", name: "Acme Flow", status: "archived", my_role: role, my_membership_status: "active" });
    }

    if (req.method === "POST" && rest === "ownership/transfer") {
      return json(res, 200, { organization_id: "org_a", new_owner_user_id: body.target_user_id });
    }

    if (req.method === "GET" && rest === "entitlements") {
      return json(res, 200, {
        organization_id: "org_a",
        plan_code: "team_trial",
        access_state: "trial",
        billing_eligibility: "trial_eligible",
        billing_interval: null,
        cancel_at_period_end: false,
        has_active_subscription: false,
        seat_limit: 5,
        seats_assigned: 3,
        seats_available: 2,
        monthly_audio_minutes_per_seat: 1200,
        daily_audio_minutes_per_seat: 180,
      });
    }

    if (req.method === "GET" && rest === "policies") {
      return json(res, 200, {
        organization_id: "org_a",
        allow_member_dictionary_edits: true,
        allow_member_snippet_edits: true,
        allow_member_style_edits: true,
        allow_member_transform_edits: true,
        allow_external_meeting_sharing: true,
        enforce_zero_data_training: true,
        require_verified_email_for_invites: true,
        allowed_email_domains: ["acme.test"],
        audit_retention_days: 365,
        policy_version: 2,
        updated_at: new Date().toISOString(),
      });
    }

    if (req.method === "PATCH" && rest === "policies") {
      return json(res, 200, {
        organization_id: "org_a",
        allow_member_dictionary_edits: body.allow_member_dictionary_edits ?? true,
        allow_member_snippet_edits: true,
        allow_member_style_edits: true,
        allow_member_transform_edits: true,
        allow_external_meeting_sharing: body.allow_external_meeting_sharing ?? true,
        enforce_zero_data_training: true,
        require_verified_email_for_invites: true,
        allowed_email_domains: body.allowed_email_domains ?? ["acme.test"],
        audit_retention_days: body.audit_retention_days ?? 365,
        policy_version: 3,
        updated_at: new Date().toISOString(),
      });
    }

    if (req.method === "GET" && rest === "usage/summary") {
      return json(res, 200, {
        organization_id: "org_a",
        from_utc: "2026-11-21T00:00:00Z",
        to_utc: "2026-12-21T00:00:00Z",
        total_sessions: 42,
        total_words: 12840,
        total_audio_minutes: 84.5,
        total_meetings: 6,
        total_meeting_minutes: 210,
        average_wpm: 152,
        estimated_time_saved_minutes: 315,
        active_members_count: 3,
        total_members_count: 3,
        daily_series: [
          { date_utc: "2026-12-20", sessions: 10, words: 3200, audio_minutes: 21, meetings: 2, meeting_minutes: 60 },
        ],
        department_breakdown: [
          { department_id: "dept_1", department_name: "Engineering", sessions: 30, words: 9000, audio_minutes: 60, meetings: 4, meeting_minutes: 150, active_members_count: 2 },
        ],
        member_breakdown: [
          { user_id: "u_owner", display_name: "Owner Alice", email: "owner@acme.test", role: "owner", departments: [{ id: "dept_1", name: "Engineering" }], sessions: 20, words: 7000, audio_minutes: 45, meetings: 3, meeting_minutes: 110, average_wpm: 155, streak_days: 5, estimated_time_saved_minutes: 180, last_active_at: new Date().toISOString() },
        ],
      });
    }

    if (req.method === "GET" && rest === "usage/leaderboard") {
      return json(res, 200, {
        organization_id: "org_a",
        organization_name: "Acme Flow",
        period: url.searchParams.get("period") || "30d",
        sort_by: url.searchParams.get("sort_by") || "words",
        from_utc: "2026-11-21T00:00:00Z",
        to_utc: "2026-12-21T00:00:00Z",
        totals: { total_words: 12840, total_sessions: 42, total_audio_minutes: 84.5, total_meetings: 6, total_meeting_minutes: 210, average_wpm: 152, estimated_time_saved_minutes: 315, active_members_count: 3, total_members_count: 3 },
        my_rank: 1,
        my_entry: null,
        entries: [
          { rank: 1, user_id: "u_owner", display_name: "Owner Alice", role: "owner", departments: [], is_current_user: true, words: 7000, sessions: 20, audio_minutes: 45, meetings: 3, meeting_minutes: 110, average_wpm: 155, streak_days: 5, estimated_time_saved_minutes: 180 },
        ],
      });
    }

    if (req.method === "GET" && rest === "usage/export") {
      res.writeHead(200, {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": 'attachment; filename="hirzexa-usage-org-a.csv"',
      });
      res.end("\ufeffRank,Name,Words\n1,Owner Alice,7000\n");
      return;
    }

    if (req.method === "GET" && rest === "audit-events") {
      return json(res, 200, {
        total: 1,
        limit: 30,
        offset: 0,
        items: [
          {
            id: "evt_1",
            organization_id: "org_a",
            actor_user_id: "u_owner",
            actor_display_name: "Owner Alice",
            actor_email: "owner@acme.test",
            actor_role: "owner",
            event_type: "policy.updated",
            target_type: "organization_policy",
            target_id: "org_a",
            outcome: "succeeded",
            summary_en: "Updated organization governance policy",
            summary_ar: "تم تحديث سياسة حوكمة المؤسسة",
            correlation_id: "corr_1",
            metadata: {},
            created_at: new Date().toISOString(),
          },
        ],
      });
    }

    if (req.method === "GET" && rest === "audit-events/export") {
      const fmt = url.searchParams.get("format") === "json" ? "json" : "csv";
      if (fmt === "json") {
        res.writeHead(200, {
          "content-type": "application/json; charset=utf-8",
          "content-disposition": 'attachment; filename="hirzexa-audit-org-a.json"',
        });
        res.end(JSON.stringify([{ id: "evt_1" }]));
        return;
      }
      res.writeHead(200, {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": 'attachment; filename="hirzexa-audit-org-a.csv"',
      });
      res.end("\ufeffTimestamp,Event,Actor\n2026-12-21,policy.updated,Owner Alice\n");
      return;
    }

    if (req.method === "GET" && rest === "departments") {
      return json(res, 200, {
        total: 1,
        limit: 100,
        offset: 0,
        items: [{ id: "dept_1", organization_id: "org_a", name: "Engineering", description: "Core", member_count: 2, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }],
      });
    }
    if (req.method === "POST" && rest === "departments") {
      return json(res, 201, { id: "dept_2", organization_id: "org_a", name: body.name, description: body.description || "", member_count: 0, created_at: new Date().toISOString(), updated_at: new Date().toISOString() });
    }
    if (req.method === "PATCH" && rest === "departments/dept_1") {
      return json(res, 200, { id: "dept_1", organization_id: "org_a", name: body.name || "Engineering", description: body.description || "", member_count: 2, created_at: new Date().toISOString(), updated_at: new Date().toISOString() });
    }
    if (req.method === "DELETE" && rest === "departments/dept_1") {
      res.writeHead(204);
      res.end();
      return;
    }
    if ((req.method === "PUT" || req.method === "DELETE") && rest === "departments/dept_1/members/mem_1") {
      if (req.method === "DELETE") { res.writeHead(204); res.end(); return; }
      return json(res, 200, { id: "dm_1", organization_id: "org_a", department_id: "dept_1", membership_id: "mem_1", user_id: "u_member", created_at: new Date().toISOString() });
    }
    if (req.method === "PATCH" && rest === "members/mem_1") {
      return json(res, 200, { membership_id: "mem_1", organization_id: "org_a", user_id: "u_member", email: "member@acme.test", display_name: "Member Carol", role: body.role || "member", status: body.status || "active", seat_status: "assigned", joined_at: new Date().toISOString(), departments: [] });
    }
    if (req.method === "DELETE" && rest === "members/mem_1") {
      return json(res, 200, { removed: true, membership_id: "mem_1", organization_id: "org_a", user_id: "u_member", removed_at: new Date().toISOString() });
    }
    if (req.method === "POST" && (rest === "seats/assign" || rest === "seats/release")) {
      return json(res, 200, { id: "seat_1", membership_id: body.membership_id, status: rest === "seats/assign" ? "assigned" : "released" });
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
      FLOW_PORTAL_SESSION_SECRET: "live-features-test-secret-32-chars",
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
  assert.ok(ready, "Built Next.js production server ready");

  const ownerCookie = await signIn("code_owner");
  const adminCookie = await signIn("code_admin");
  const memberCookie = await signIn("code_member");

  const authHeaders = (cookie, extra = {}) => ({
    cookie,
    origin: portalOrigin,
    "content-type": "application/json",
    ...extra,
  });

  // 1. Context includes live policy + entitlement
  const ctxRes = await fetch(`${portalBase}/api/organizations/org_a/context`, { headers: { cookie: ownerCookie } });
  assert.equal(ctxRes.status, 200);
  const ctxData = await ctxRes.json();
  assert.equal(ctxData.policy.enforce_zero_data_training, true);
  assert.equal(ctxData.policy.audit_retention_days, 365);

  // 2. Usage, Leaderboard & CSV export
  const usageRes = await fetch(`${portalBase}/api/organizations/org_a/usage`, { headers: { cookie: ownerCookie } });
  assert.equal(usageRes.status, 200);
  const usageData = await usageRes.json();
  assert.equal(usageData.total_words, 12840);
  assert.equal(usageData.total_meetings, 6);

  const lbRes = await fetch(`${portalBase}/api/organizations/org_a/usage/leaderboard?period=30d&sort_by=words`, { headers: { cookie: ownerCookie } });
  assert.equal(lbRes.status, 200);
  assert.equal((await lbRes.json()).entries[0].rank, 1);

  const usageCsv = await fetch(`${portalBase}/api/organizations/org_a/usage/export`, { headers: { cookie: ownerCookie } });
  assert.equal(usageCsv.status, 200);
  assert.match(usageCsv.headers.get("content-type") || "", /text\/csv/);
  assert.match(usageCsv.headers.get("content-disposition") || "", /hirzexa-usage-org-a\.csv/);
  assert.match(await usageCsv.text(), /Owner Alice,7000/);

  // 3. Audit logs + CSV & JSON exports
  const auditRes = await fetch(`${portalBase}/api/organizations/org_a/audit-events`, { headers: { cookie: ownerCookie } });
  assert.equal(auditRes.status, 200);
  assert.equal((await auditRes.json()).items[0].actor_display_name, "Owner Alice");

  const auditCsv = await fetch(`${portalBase}/api/organizations/org_a/audit-events/export?format=csv`, { headers: { cookie: ownerCookie } });
  assert.equal(auditCsv.status, 200);
  assert.match(auditCsv.headers.get("content-type") || "", /text\/csv/);

  const auditJson = await fetch(`${portalBase}/api/organizations/org_a/audit-events/export?format=json`, { headers: { cookie: ownerCookie } });
  assert.equal(auditJson.status, 200);
  assert.match(auditJson.headers.get("content-type") || "", /application\/json/);

  // 4. Org Profile, Policies, Departments, Members, Seats
  assert.equal((await fetch(`${portalBase}/api/organizations/org_a`, { method: "PATCH", headers: authHeaders(ownerCookie), body: JSON.stringify({ name: "Acme Renamed", default_locale: "ar" }) })).status, 200);
  assert.equal((await fetch(`${portalBase}/api/organizations/org_a/policies`, { method: "PATCH", headers: authHeaders(ownerCookie), body: JSON.stringify({ allow_external_meeting_sharing: false, audit_retention_days: 730 }) })).status, 200);
  assert.equal((await fetch(`${portalBase}/api/organizations/org_a/departments`, { method: "POST", headers: authHeaders(ownerCookie), body: JSON.stringify({ name: "Sales" }) })).status, 201);
  assert.equal((await fetch(`${portalBase}/api/organizations/org_a/departments/dept_1`, { method: "PATCH", headers: authHeaders(ownerCookie), body: JSON.stringify({ name: "Core Eng" }) })).status, 200);
  assert.equal((await fetch(`${portalBase}/api/organizations/org_a/departments/dept_1/members/mem_1`, { method: "PUT", headers: authHeaders(ownerCookie) })).status, 200);
  assert.equal((await fetch(`${portalBase}/api/organizations/org_a/departments/dept_1/members/mem_1`, { method: "DELETE", headers: authHeaders(ownerCookie) })).status, 200);
  assert.equal((await fetch(`${portalBase}/api/organizations/org_a/departments/dept_1`, { method: "DELETE", headers: authHeaders(ownerCookie) })).status, 200);
  assert.equal((await fetch(`${portalBase}/api/organizations/org_a/members/mem_1`, { method: "PATCH", headers: authHeaders(ownerCookie), body: JSON.stringify({ role: "admin" }) })).status, 200);
  assert.equal((await fetch(`${portalBase}/api/organizations/org_a/seats`, { method: "POST", headers: authHeaders(ownerCookie), body: JSON.stringify({ action: "assign", membership_id: "mem_1" }) })).status, 200);
  assert.equal((await fetch(`${portalBase}/api/organizations/org_a/members/mem_1`, { method: "DELETE", headers: authHeaders(ownerCookie) })).status, 200);

  // 5. Billing: Geo header forwarding + anti-currency-spoofing
  const plansTR = await fetch(`${portalBase}/api/billing/plans`, { headers: { "cf-ipcountry": "TR" } });
  assert.equal(plansTR.status, 200);
  assert.equal((await plansTR.json()).selected_currency, "TRY");

  const checkoutRes = await fetch(`${portalBase}/api/billing/checkout`, {
    method: "POST",
    headers: authHeaders(ownerCookie, { "cf-ipcountry": "US" }),
    body: JSON.stringify({ organization_id: "org_a", billing_interval: "annual", seats: 10, currency: "TRY" }),
  });
  assert.equal(checkoutRes.status, 200);
  assert.equal((await checkoutRes.json()).checkout_url, "https://polar.sh/checkout/chk_123");
  assert.equal(lastCheckoutBody.currency, undefined, "Client-supplied currency MUST be stripped by BFF");
  assert.equal(lastBillingHeaders["cf-ipcountry"], "US");

  const portalRes = await fetch(`${portalBase}/api/billing/portal`, {
    method: "POST",
    headers: authHeaders(ownerCookie),
    body: JSON.stringify({ organization_id: "org_a" }),
  });
  assert.equal(portalRes.status, 200);
  assert.equal((await portalRes.json()).portal_url, "https://polar.sh/portal/org_a");

  // 6. Owner-only Danger Zone endpoints reject Admins with 403
  assert.equal((await fetch(`${portalBase}/api/organizations/org_a/archive`, { method: "POST", headers: authHeaders(adminCookie), body: JSON.stringify({ confirm_slug: "org-a" }) })).status, 403);
  assert.equal((await fetch(`${portalBase}/api/organizations/org_a/ownership/transfer`, { method: "POST", headers: authHeaders(adminCookie), body: JSON.stringify({ target_user_id: "u_member", confirm_org_slug: "org-a" }) })).status, 403);
  assert.equal((await fetch(`${portalBase}/api/organizations/org_a/archive`, { method: "POST", headers: authHeaders(ownerCookie), body: JSON.stringify({ confirm_slug: "org-a" }) })).status, 200);

  // 7. Ordinary Member denied 403 on ALL new BFF endpoints
  for (const [method, path, body] of [
    ["GET", "/api/organizations/org_a/usage"],
    ["GET", "/api/organizations/org_a/usage/leaderboard"],
    ["GET", "/api/organizations/org_a/usage/export"],
    ["GET", "/api/organizations/org_a/audit-events"],
    ["GET", "/api/organizations/org_a/audit-events/export?format=csv"],
    ["GET", "/api/organizations/org_a/departments"],
    ["POST", "/api/organizations/org_a/departments", { name: "Hacked" }],
    ["PATCH", "/api/organizations/org_a", { name: "Hacked" }],
    ["GET", "/api/organizations/org_a/policies"],
    ["PATCH", "/api/organizations/org_a/policies", { allow_external_meeting_sharing: false }],
    ["PATCH", "/api/organizations/org_a/members/mem_1", { role: "admin" }],
    ["DELETE", "/api/organizations/org_a/members/mem_1"],
    ["POST", "/api/organizations/org_a/seats", { action: "assign", membership_id: "mem_1" }],
    ["POST", "/api/billing/checkout", { organization_id: "org_a", billing_interval: "annual", seats: 5 }],
    ["POST", "/api/billing/portal", { organization_id: "org_a" }],
  ]) {
    const r = await fetch(`${portalBase}${path}`, {
      method,
      headers: authHeaders(memberCookie),
      body: body ? JSON.stringify(body) : undefined,
    });
    assert.equal(r.status, 403, `Member must receive 403 on ${method} ${path}`);
  }

  // 8. CSRF cross-origin protection on mutations
  for (const [method, path, body] of [
    ["PATCH", "/api/organizations/org_a", { name: "Evil" }],
    ["PATCH", "/api/organizations/org_a/policies", { allow_external_meeting_sharing: false }],
    ["POST", "/api/billing/checkout", { organization_id: "org_a", billing_interval: "annual", seats: 5 }],
    ["POST", "/api/organizations/org_a/archive", { confirm_slug: "org-a" }],
  ]) {
    const r = await fetch(`${portalBase}${path}`, {
      method,
      headers: { cookie: ownerCookie, origin: "https://evil.example", "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    assert.equal(r.status, 403, `Cross-origin ${method} ${path} must be blocked with 403`);
  }

  // 9. SSR Pages render cleanly with zero legacy placeholder copy
  for (const p of [
    "/orgs/org-a",
    "/orgs/org-a/usage",
    "/orgs/org-a/team",
    "/orgs/org-a/audit-logs",
    "/orgs/org-a/settings",
    "/orgs/org-a/billing",
    "/orgs/org-a/privacy",
  ]) {
    const res = await fetch(`${portalBase}${p}`, { headers: { cookie: ownerCookie } });
    assert.equal(res.status, 200, `Page ${p} must return 200`);
    const html = await res.text();
    assert.doesNotMatch(html, /Payments are not enabled/, `${p} must not show old billing placeholder`);
    assert.doesNotMatch(html, /Audit history is not connected/, `${p} must not show old audit placeholder`);
    assert.doesNotMatch(html, /Not enabled in current contract/, `${p} must not show old join requests placeholder`);
    assert.doesNotMatch(html, /No changes can be saved/, `${p} must not show old settings placeholder`);
    if (p.endsWith("/usage") || p.endsWith("/audit-logs")) {
      assert.match(html, /Export PDF/, `${p} must expose Export PDF primary button`);
    }
  }

  console.log(
    JSON.stringify(
      {
        liveFeaturesRegression: "passed",
        verifiedRoutes: 17,
        verifiedPages: 7,
        antiCurrencySpoofing: "passed",
        rbacAndCsrf: "passed",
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
