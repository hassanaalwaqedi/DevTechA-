import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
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

function makeFakeJwt(claims) {
  const h = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const p = Buffer.from(JSON.stringify(claims)).toString("base64url");
  return `${h}.${p}.mock_signature_${claims.jti || "1"}`;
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
  plan_code: "team_trial",
  access_state: "trial",
};

const orgOther = {
  id: "org_beta",
  slug: "beta",
  name: "Beta Labs Private",
  billing_email: "billing@beta.test",
  status: "active",
  plan_code: "team_trial",
  access_state: "trial",
};

const usersByCode = {
  code_already: { id: "u_already", email: "already@acme.test", display_name: "Already SignedIn" },
  code_oauth_cont: { id: "u_oauth_cont", email: "oauth-cont@acme.test", display_name: "OAuth Continuation" },
  code_intruder: { id: "u_intruder", email: "intruder@forwarded.test", display_name: "Forwarded Intruder" },
  code_expired: { id: "u_expired", email: "expired@acme.test", display_name: "Expired Invitee" },
  code_revoked: { id: "u_revoked", email: "revoked@acme.test", display_name: "Revoked Invitee" },
  code_race: { id: "u_race", email: "race@acme.test", display_name: "Race Invitee" },
  code_decline: { id: "u_decline", email: "decline@acme.test", display_name: "Decline Invitee" },
  code_admin_inv: { id: "u_admin_inv", email: "newadmin@acme.test", display_name: "New Admin" },
};

const accountsByEmail = new Map([
  [
    "existing@acme.test",
    {
      id: "u_existing",
      email: "existing@acme.test",
      password: "Password123!",
      display_name: "Existing User",
      providers: ["email"],
    },
  ],
  [
    "otp-existing@acme.test",
    {
      id: "u_otp_existing",
      email: "otp-existing@acme.test",
      password: "Password123!",
      display_name: "OTP Existing",
      providers: ["email", "google"],
    },
  ],
  [
    "wrong-user@other.test",
    {
      id: "u_wrong",
      email: "wrong-user@other.test",
      password: "Password123!",
      display_name: "Wrong User",
      providers: ["email"],
    },
  ],
  [
    "target@acme.test",
    {
      id: "u_target",
      email: "target@acme.test",
      password: "Password123!",
      display_name: "Target User",
      providers: ["email"],
    },
  ],
  [
    "oauth-cont@acme.test",
    {
      id: "u_oauth_cont",
      email: "oauth-cont@acme.test",
      password: "Password123!",
      display_name: "OAuth Continuation",
      providers: ["google"],
    },
  ],
]);

// Issued OTP codes: email -> { code, expiresAt, createUser, displayName }
const activeOtps = new Map();
// token -> { user, aud }
const tokens = new Map();
const memberships = [];
let acceptCalls = 0;
let legacyEmailCalls = 0;
let legacyLogoutCalls = 0;
let portalEmailCalls = 0;
let portalLogoutCalls = 0;
let meAccessCalls = 0;
let seq = 1;

const invitations = new Map([
  [
    "tok_existing_1234567890",
    {
      id: "inv_existing",
      organization_id: org.id,
      organization_name: org.name,
      organization_slug: org.slug,
      organization_status: "active",
      invited_email: "existing@acme.test",
      role: "member",
      role_label: "Member",
      status: "pending",
      expires_at: new Date(Date.now() + 86400_000 * 7).toISOString(),
    },
  ],
  [
    "tok_otp_existing_1234567890",
    {
      id: "inv_otp_existing",
      organization_id: org.id,
      organization_name: org.name,
      organization_slug: org.slug,
      organization_status: "active",
      invited_email: "otp-existing@acme.test",
      role: "member",
      role_label: "Member",
      status: "pending",
      expires_at: new Date(Date.now() + 86400_000 * 7).toISOString(),
    },
  ],
  [
    "tok_otp_new_1234567890",
    {
      id: "inv_otp_new",
      organization_id: org.id,
      organization_name: org.name,
      organization_slug: org.slug,
      organization_status: "active",
      invited_email: "otp-new@acme.test",
      role: "member",
      role_label: "Member",
      status: "pending",
      expires_at: new Date(Date.now() + 86400_000 * 7).toISOString(),
    },
  ],
  [
    "tok_oauth_cont_1234567890",
    {
      id: "inv_oauth_cont",
      organization_id: org.id,
      organization_name: org.name,
      organization_slug: org.slug,
      organization_status: "active",
      invited_email: "oauth-cont@acme.test",
      role: "member",
      role_label: "Member",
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
      organization_status: "active",
      invited_email: "already@acme.test",
      role: "member",
      role_label: "Member",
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
      organization_status: "active",
      invited_email: "instant-new@acme.test",
      role: "member",
      role_label: "Member",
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
      organization_status: "active",
      invited_email: "target@acme.test",
      role: "member",
      role_label: "Member",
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
      organization_status: "active",
      invited_email: "recipient@acme.test",
      role: "member",
      role_label: "Member",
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
      organization_status: "active",
      invited_email: "expired@acme.test",
      role: "member",
      role_label: "Member",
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
      organization_status: "active",
      invited_email: "revoked@acme.test",
      role: "member",
      role_label: "Member",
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
      organization_status: "active",
      invited_email: "race@acme.test",
      role: "member",
      role_label: "Member",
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
      organization_status: "active",
      invited_email: "decline@acme.test",
      role: "member",
      role_label: "Member",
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
      organization_status: "active",
      invited_email: "newadmin@acme.test",
      role: "admin",
      role_label: "Admin",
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

function sampleEntitlement(orgId) {
  const now = new Date().toISOString();
  const future = new Date(Date.now() + 86400_000 * 14).toISOString();
  return {
    organization_id: orgId,
    plan_code: "team_trial",
    access_state: "trial",
    billing_eligibility: "trial_eligible",
    seat_limit: 5,
    seats_assigned: memberships.filter((m) => m.org_id === orgId).length,
    seats_available: Math.max(0, 5 - memberships.filter((m) => m.org_id === orgId).length),
    monthly_audio_minutes_per_seat: 600,
    daily_audio_minutes_per_seat: 120,
    max_shared_dictionary_terms: 500,
    max_shared_snippets: 200,
    max_shared_styles: 50,
    max_shared_transforms: 50,
    max_departments: 25,
    allow_gemini_live_smart: true,
    trial_starts_at: now,
    trial_ends_at: future,
    period_start_at: now,
    period_end_at: future,
    updated_at: now,
  };
}

function json(res, status, data, extraHeaders = {}) {
  res.writeHead(status, {
    "content-type": "application/json",
    "cache-control": "no-store",
    "referrer-policy": "no-referrer",
    ...extraHeaders,
  });
  res.end(JSON.stringify(data));
}

function issueTokens(user, aud = "hirzexa-flow-portal") {
  const jti = String(seq++);
  const accessToken = makeFakeJwt({
    iss: "hirzexa-flow-api",
    aud,
    sub: user.id,
    email: user.email,
    jti,
  });
  const refreshToken = `ref_${user.id}_${seq++}_${"r".repeat(20)}`;
  tokens.set(accessToken, { user, aud });
  return {
    access_token: accessToken,
    refresh_token: refreshToken,
    expires_in: 900,
    token_type: "Bearer",
    user: {
      id: user.id,
      email: user.email,
      display_name: user.display_name,
      avatar_url: null,
      is_active: true,
      created_at: new Date().toISOString(),
    },
    device: {
      id: `dev_${jti}`,
      user_id: user.id,
      device_fingerprint: "fp_test",
      device_name: "HIRZEXA Flow Web Portal",
      platform: "web_portal",
      app_version: "1.4.0",
      is_revoked: false,
      last_seen_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
    },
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
      supabase_magic_link_enabled: true,
      supabase_email_otp_enabled: true,
      invitation_preview_endpoint: "/api/v1/invitations/preview",
      portal_email_auth_endpoint: "/api/v1/auth/portal/session/email",
      portal_magic_link_start_endpoint: "/api/v1/auth/portal/session/magic-link/start",
      portal_magic_link_verify_endpoint: "/api/v1/auth/portal/session/magic-link/verify",
      allowed_portal_redirect_uris: [`${portalBase}/auth/callback`],
      token_audience: "hirzexa-flow-portal",
      access_token_ttl_seconds: 900,
      refresh_token_ttl_days: 7,
      cookie_isolation_requirements: { host_only: true, path: "/admin.flow" },
    });
  }

  // Legacy endpoints must NEVER be called in v1.4.0
  if (url.pathname === "/api/v1/auth/supabase/email") {
    legacyEmailCalls += 1;
    return json(res, 410, { error: { code: "legacy_endpoint", message: "Use /api/v1/auth/portal/session/email" } });
  }
  if (url.pathname === "/api/v1/auth/logout") {
    legacyLogoutCalls += 1;
    return json(res, 410, { error: { code: "legacy_endpoint", message: "Use /api/v1/auth/portal/session/logout" } });
  }

  // Scanner safety: GET /api/v1/invitations/preview returns 405
  if (req.method === "GET" && url.pathname === "/api/v1/invitations/preview") {
    return json(res, 405, { detail: "Method Not Allowed" }, { allow: "POST" });
  }

  // v1.4.0 Scanner-safe optional-auth read-only preview
  if (req.method === "POST" && url.pathname === "/api/v1/invitations/preview") {
    const inv = invitations.get(body.token);
    if (!inv) {
      return json(res, 404, { error: { code: "invitation_not_found", message: "Invitation not found" } });
    }
    const hdr = req.headers.authorization || "";
    const entry = hdr.startsWith("Bearer ") ? tokens.get(hdr.slice(7)) : null;
    const caller = entry && entry.aud === "hirzexa-flow-portal" ? entry.user : null;

    const isActionable = inv.status === "pending" && inv.organization_status === "active";
    const acct = accountsByEmail.get(inv.invited_email.toLowerCase());
    let authState = "unauthenticated";
    let recommendedAuthAction = "none";
    let emailMatches = false;

    if (caller) {
      emailMatches = caller.email.toLowerCase() === inv.invited_email.toLowerCase();
      authState = emailMatches ? "authenticated_match" : "authenticated_mismatch";
      if (isActionable) {
        recommendedAuthAction = emailMatches ? "accept_directly" : "switch_account";
      }
    } else if (isActionable) {
      recommendedAuthAction = acct ? "sign_in" : "create_account";
    }

    const isAdmin = inv.role === "admin" || inv.role === "owner";
    return json(res, 200, {
      status: inv.status,
      is_actionable: isActionable,
      organization_name: inv.organization_name,
      organization_slug: inv.organization_slug,
      organization_status: inv.organization_status,
      invited_email: inv.invited_email,
      role: inv.role,
      role_label: inv.role_label,
      expires_at: inv.expires_at,
      auth_state: authState,
      current_user_email: caller ? caller.email : null,
      email_matches_current_user: emailMatches,
      can_accept_directly: isActionable && emailMatches,
      recommended_auth_action: recommendedAuthAction,
      account_exists: !caller && isActionable ? Boolean(acct) : null,
      existing_auth_providers: !caller && isActionable && acct ? acct.providers : [],
      auth_options: {
        google_oauth_enabled: true,
        google_authorize_url: "https://example.supabase.co/auth/v1/authorize?provider=google",
        email_password_enabled: true,
        magic_link_enabled: true,
        email_otp_enabled: true,
      },
      admin_portal_eligible_on_accept: isAdmin,
      expected_post_accept_destination: isAdmin ? "admin_portal" : "member_onboarding",
      native_app_deep_link: `hirzexa-flow://team?org=${encodeURIComponent(inv.organization_slug)}`,
    });
  }

  if (req.method === "POST" && url.pathname === "/api/v1/auth/portal/session/exchange") {
    const user = usersByCode[body.authorization_code];
    if (!user) return json(res, 401, { error: { code: "invalid_grant", message: "Invalid code" } });
    return json(res, 200, issueTokens(user, "hirzexa-flow-portal"));
  }

  // v1.4.0 Portal-specific Email+Password auth (strict schema!)
  if (req.method === "POST" && url.pathname === "/api/v1/auth/portal/session/email") {
    portalEmailCalls += 1;
    // Assert legacy fields are NOT sent
    assert.equal(body.platform, undefined, "v1.4.0 PortalEmailAuthRequest must not send legacy platform field");
    assert.equal(body.device_fingerprint, undefined, "v1.4.0 PortalEmailAuthRequest must use session_fingerprint");
    assert.ok(body.redirect_uri, "redirect_uri required");
    assert.ok(body.session_fingerprint, "session_fingerprint required");

    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    // Negative fixture: returns a native-client JWT (aud=hirzexa-flow-client) to prove BFF rejects it
    if (email === "bad-aud@acme.test") {
      return json(res, 200, {
        status: "authenticated",
        email,
        message: "Authenticated",
        token_bundle: issueTokens(
          { id: "u_bad_aud", email, display_name: "Bad Aud" },
          "hirzexa-flow-client",
        ),
      });
    }

    if (body.mode === "sign_in") {
      const acct = accountsByEmail.get(email);
      if (!acct || acct.password !== password) {
        return json(res, 401, { error: { code: "invalid_credentials", message: "Invalid email or password" } });
      }
      return json(res, 200, {
        status: "authenticated",
        email: acct.email,
        message: "Authenticated",
        token_bundle: issueTokens(acct, "hirzexa-flow-portal"),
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
        providers: ["email"],
      };
      accountsByEmail.set(email, created);
      return json(res, 200, {
        status: "authenticated",
        email: created.email,
        message: "Account created",
        token_bundle: issueTokens(created, "hirzexa-flow-portal"),
      });
    }
    return json(res, 422, { error: { code: "invalid_mode", message: "Invalid mode" } });
  }

  // v1.4.0 Passwordless 6-digit Email OTP start
  if (req.method === "POST" && url.pathname === "/api/v1/auth/portal/session/magic-link/start") {
    assert.ok(body.email && body.redirect_uri, "email and redirect_uri required");
    const email = String(body.email).trim().toLowerCase();
    if (email === "ratelimit@acme.test") {
      return json(
        res,
        429,
        { error: { code: "rate_limit_exceeded", message: "Too many OTP requests" } },
        { "retry-after": "45" },
      );
    }
    const code = "482913";
    activeOtps.set(email, {
      code,
      expiresAt: Date.now() + 600_000,
      createUser: body.create_user !== false,
      displayName: body.display_name || "OTP User",
    });
    return json(res, 200, {
      sent: true,
      email,
      message: "Verification code sent",
      delivery_methods: ["email_otp", "magic_link"],
    });
  }

  // v1.4.0 Passwordless 6-digit Email OTP verify
  if (req.method === "POST" && url.pathname === "/api/v1/auth/portal/session/magic-link/verify") {
    assert.ok(body.redirect_uri && body.session_fingerprint, "redirect_uri and session_fingerprint required");
    const email = String(body.email || "").trim().toLowerCase();
    const code = String(body.otp_code || "");

    if (email === "bad-aud-otp@acme.test") {
      return json(
        res,
        200,
        issueTokens({ id: "u_bad_otp", email, display_name: "Bad OTP Aud" }, "hirzexa-flow-client"),
      );
    }
    if (code === "000000") {
      return json(res, 401, { error: { code: "otp_expired", message: "Verification code has expired" } });
    }
    const pending = activeOtps.get(email);
    if (!pending || pending.code !== code) {
      return json(res, 401, { error: { code: "invalid_otp", message: "Invalid verification code" } });
    }
    activeOtps.delete(email);
    let acct = accountsByEmail.get(email);
    if (!acct) {
      acct = {
        id: `u_otp_new_${seq++}`,
        email,
        password: "",
        display_name: pending.displayName,
        providers: ["email"],
      };
      accountsByEmail.set(email, acct);
    }
    return json(res, 200, issueTokens(acct, "hirzexa-flow-portal"));
  }

  if (req.method === "POST" && url.pathname === "/api/v1/auth/portal/session/logout") {
    portalLogoutCalls += 1;
    const hdr = req.headers.authorization || "";
    const tok = hdr.startsWith("Bearer ") ? hdr.slice(7) : "";
    const entry = tokens.get(tok);
    if (!entry) return json(res, 401, { error: { code: "invalid_token", message: "Unauthorized" } });
    if (entry.aud !== "hirzexa-flow-portal") {
      return json(res, 403, { error: { code: "portal_session_required", message: "Portal audience required" } });
    }
    tokens.delete(tok);
    return json(res, 200, { logged_out: true });
  }

  const hdr = req.headers.authorization || "";
  const entry = hdr.startsWith("Bearer ") ? tokens.get(hdr.slice(7)) : null;
  if (!entry || entry.aud !== "hirzexa-flow-portal") {
    return json(res, 401, { error: { code: "invalid_token", message: "Unauthorized" } });
  }
  const user = entry.user;

  // Authoritative v1.3.0 / v1.4.0 access context endpoint
  if (req.method === "GET" && url.pathname === "/api/v1/organizations/me/access") {
    meAccessCalls += 1;
    const myMemberships = memberships.filter((m) => m.user_id === user.id && m.status === "active");
    const workspaces = myMemberships.map((m) => {
      const targetOrg = m.org_id === orgOther.id ? orgOther : org;
      const perms = permsFor(m.role);
      const isAdmin = m.role === "owner" || m.role === "admin";
      return {
        organization_id: targetOrg.id,
        name: targetOrg.name,
        slug: targetOrg.slug,
        status: targetOrg.status,
        membership_id: `mem_${m.user_id}_${m.org_id}`,
        role: m.role,
        membership_status: m.status,
        seat_status: "assigned",
        permission_version: 1,
        is_active_context: true,
        admin_portal_eligible: isAdmin,
        effective_permissions: perms,
        admin_permissions: isAdmin ? perms : [],
        productivity_permissions: permsFor("member"),
        invitable_roles: isAdmin ? ["member"] : [],
        member_count: memberships.filter((x) => x.org_id === targetOrg.id).length,
        billing_email: isAdmin ? targetOrg.billing_email : null,
        entitlement: sampleEntitlement(targetOrg.id),
        policy: { organization_id: targetOrg.id, enforce_zero_data_training: true },
        native_app_deep_link: `hirzexa-flow://team?org=${encodeURIComponent(targetOrg.slug)}`,
      };
    });
    const hasAnyAdmin = workspaces.some((w) => w.admin_portal_eligible);
    return json(res, 200, {
      user: { id: user.id, email: user.email, display_name: user.display_name, avatar_url: null },
      teams_enabled: true,
      shared_resources_enabled: true,
      email_delivery_configured: true,
      active_organization_id: workspaces[0]?.organization_id || null,
      context_mode: workspaces.length > 0 ? "organization" : "personal",
      has_any_organization: workspaces.length > 0,
      has_any_admin_portal_access: hasAnyAdmin,
      portal_url: portalBase,
      recommended_web_destination: hasAnyAdmin
        ? "admin_portal"
        : workspaces.length > 0
          ? "member_onboarding"
          : "create_team",
      native_app: {
        windows_protocol: "hirzexa-flow",
        team_deep_link: "hirzexa-flow://team",
        supported_platforms: ["windows"],
        supported_routes: ["team"],
      },
      workspaces,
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
      accepted: true,
      invitation_id: inv.id,
      organization_id: inv.organization_id,
      organization_name: inv.organization_name,
      organization_slug: inv.organization_slug,
      invited_email: inv.invited_email,
      membership_id: `mem_${user.id}_${inv.organization_id}`,
      role: inv.role,
      status: "accepted",
      joined_at: new Date().toISOString(),
      admin_portal_eligible: isAdmin,
      recommended_next_step: isAdmin ? "admin_portal" : "member_onboarding",
      native_app_deep_link: `hirzexa-flow://team?org=${encodeURIComponent(inv.organization_slug)}`,
      entitlement: sampleEntitlement(inv.organization_id),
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
      FLOW_PORTAL_SESSION_SECRET: "onboarding_v140_test_secret_at_least_32_chars_long",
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
  cookieHeader(requestPath) {
    const pairs = [];
    for (const [k, v] of this.cookies.entries()) {
      // Simulate real browser path scoping for hirzexa_flow_invite_ctx
      if (k === "hirzexa_flow_invite_ctx" && !requestPath.startsWith("/api/invitations")) {
        continue;
      }
      pairs.push(`${k}=${v}`);
    }
    return pairs.join("; ");
  }
  async req(path, opts = {}) {
    const headers = {
      ...(opts.method && opts.method !== "GET" && opts.method !== "HEAD" ? { origin: portalOrigin } : {}),
      ...(opts.headers || {}),
    };
    const ch = this.cookieHeader(path);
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
  async oauthSignIn(code, query = "returnTo=/admin.flow/invitations/accept") {
    const { res: loginRes } = await this.req(`/api/auth/login?${query}`);
    assert.equal(loginRes.status, 302);
    const redirectLoc = new URL(loginRes.headers.get("location"));
    const redirectTo = new URL(redirectLoc.searchParams.get("redirect_to"));
    const state = redirectTo.searchParams.get("state");
    assert.ok(state, "OAuth state missing");
    const { res: cbRes } = await this.req(
      `/auth/callback?code=${encodeURIComponent(code)}&state=${encodeURIComponent(state)}`,
    );
    assert.equal(cbRes.status, 302);
    return { loginLocation: redirectLoc, callbackLocation: cbRes.headers.get("location") };
  }
}

try {
  // Static check: zero sessionStorage / localStorage for invitation tokens
  const inviteComponentSrc = await readFile(
    fileURLToPath(new URL("../apps/flow-admin/components/pages/invitation-accept.tsx", import.meta.url)),
    "utf8",
  );
  assert.ok(
    !/\b(?:sessionStorage|localStorage)\s*\./.test(inviteComponentSrc),
    "invitation-accept.tsx must NOT access sessionStorage or localStorage for invitation tokens",
  );

  await waitForReady();

  console.log("[1/16] Automated email security scanner safety (GET / HEAD never activate, no Admin sidebar)");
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
      assert.ok(!html.includes('class="sidebar"'), "Invitation page must not render Admin Portal sidebar");
      assert.ok(html.includes("HIRZEXA"), "Invitation page must include HIRZEXA branding");
      const head1 = await fetch(`${portalBase}/invitations/accept`, { method: "HEAD", headers: { "user-agent": ua } });
      assert.equal(head1.status, 200);
    }
    assert.equal(acceptCalls, beforeAccepts);
    assert.equal(memberships.length, beforeMembers);
  }

  console.log("[2/16] Origin CSRF & unauthenticated token guard (invitation token is never an auth credential)");
  {
    const anon = new ClientSession();
    for (const route of ["/api/auth/email", "/api/auth/otp/start", "/api/auth/otp/verify", "/api/invitations/preview", "/api/invitations/accept"]) {
      const { res } = await anon.req(route, {
        method: "POST",
        headers: { "content-type": "application/json", origin: "https://evil.attacker.test" },
        body: JSON.stringify({}),
      });
      assert.equal(res.status, 403, `Cross-origin POST to ${route} must be rejected 403`);
    }
    const { res: unauthAccept } = await anon.req("/api/invitations/accept", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_existing_1234567890" }),
    });
    assert.equal(unauthAccept.status, 401);
    assert.equal(invitations.get("tok_existing_1234567890").status, "pending");
  }

  console.log("[3/16] v1.4.0 Pre-auth invitation preview + server-side HttpOnly continuation cookie");
  {
    const client = new ClientSession();
    const sess = await client.fetchSession();
    assert.equal(sess.authenticated, false);
    assert.equal(sess.portal_config.supabase_email_otp_enabled, true);
    assert.equal(sess.portal_config.magic_link_ui_enabled, false, "Magic Link UI stays gated unless explicitly verified");

    const { res: previewRes, setCookies } = await client.req("/api/invitations/preview", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_otp_existing_1234567890" }),
    });
    assert.equal(previewRes.status, 200);
    const p = await previewRes.json();
    assert.equal(p.organization_name, "Acme Engineering");
    assert.equal(p.organization_slug, "acme");
    assert.equal(p.invited_email, "otp-existing@acme.test");
    assert.equal(p.role_label, "Member");
    assert.equal(p.status, "pending");
    assert.equal(p.is_actionable, true);
    assert.equal(p.auth_state, "unauthenticated");
    assert.equal(p.recommended_auth_action, "sign_in");
    assert.equal(p.auth_options.email_otp_enabled, true);
    assert.equal(p.pending_intent, "view");

    // Verify encrypted server-side continuation cookie attributes
    const ctxCookie = setCookies.get("hirzexa_flow_invite_ctx");
    assert.ok(ctxCookie, "hirzexa_flow_invite_ctx cookie must be set");
    assert.ok(ctxCookie.raw.includes("HttpOnly"));
    assert.ok(ctxCookie.raw.includes("Path=/admin.flow/api/invitations"));
    assert.ok(ctxCookie.raw.includes("Max-Age=600"));
    assert.ok(!/Domain=/i.test(ctxCookie.raw), "Continuation cookie must be host-only");
    assert.ok(!ctxCookie.value.includes("tok_otp_existing"), "Raw token must be AES-GCM encrypted, never plaintext");
  }

  console.log("[4/16] Existing-user 6-digit OTP sign-in: NO automatic acceptance without explicit user intent");
  {
    const client = new ClientSession();
    const { res: p1 } = await client.req("/api/invitations/preview", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_otp_existing_1234567890" }),
    });
    assert.equal(p1.status, 200);
    assert.equal((await p1.json()).pending_intent, "view");

    // Send 6-digit OTP
    const { res: startRes } = await client.req("/api/auth/otp/start", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "otp-existing@acme.test", create_user: true }),
    });
    assert.equal(startRes.status, 200);
    assert.equal((await startRes.json()).sent, true);

    // Verify 6-digit OTP
    const { res: verifyRes, setCookies } = await client.req("/api/auth/otp/verify", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "otp-existing@acme.test", otp_code: "482913" }),
    });
    assert.equal(verifyRes.status, 200);
    assert.ok(setCookies.get("hirzexa_flow_portal_sid"));

    // Post-auth preview using server continuation cookie (NO body token!)
    const { res: p2 } = await client.req("/api/invitations/preview", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({}),
    });
    assert.equal(p2.status, 200);
    const p2Json = await p2.json();
    assert.equal(p2Json.auth_state, "authenticated_match");
    assert.equal(p2Json.recommended_auth_action, "accept_directly");
    assert.equal(p2Json.pending_intent, "view", "Intent stays 'view' when user did not click Accept first");
    assert.equal(invitations.get("tok_otp_existing_1234567890").status, "pending", "Must NOT auto-accept!");

    // Now explicit acceptance via server continuation cookie (empty body!)
    const { res: acceptRes, setCookies: acceptCookies } = await client.req("/api/invitations/accept", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({}),
    });
    assert.equal(acceptRes.status, 200);
    const acc = await acceptRes.json();
    assert.equal(acc.organization_slug, "acme");
    assert.equal(acc.invited_email, "otp-existing@acme.test");
    assert.equal(acc.admin_portal_eligible, false);
    assert.equal(acc.recommended_next_step, "member_onboarding");
    assert.equal(acc.post_accept_destination, "/member/welcome");
    assert.ok(acc.entitlement && acc.entitlement.plan_code === "team_trial", "entitlement must be returned");
    assert.ok(!client.cookies.has("hirzexa_flow_invite_ctx"), "Continuation cookie must be cleared after accept");
    assert.ok(acceptCookies.get("hirzexa_flow_member_joined"));
  }

  console.log("[5/16] New-user passwordless 6-digit OTP onboarding + explicit intent='accept' continuation");
  {
    const client = new ClientSession();
    const { res: p1 } = await client.req("/api/invitations/preview", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_otp_new_1234567890" }),
    });
    const p1Json = await p1.json();
    assert.equal(p1Json.account_exists, false);
    assert.equal(p1Json.recommended_auth_action, "create_account");

    // User clicks Accept explicitly before authenticating -> records intent="accept"
    const { res: intentRes } = await client.req("/api/invitations/preview", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ intent: "accept" }),
    });
    assert.equal((await intentRes.json()).pending_intent, "accept");

    // Start & verify OTP (creates new Flow account passwordlessly)
    const { res: startRes } = await client.req("/api/auth/otp/start", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "otp-new@acme.test", create_user: true, display_name: "New OTP Employee" }),
    });
    assert.equal(startRes.status, 200);

    const { res: verifyRes } = await client.req("/api/auth/otp/verify", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "otp-new@acme.test", otp_code: "482913" }),
    });
    assert.equal(verifyRes.status, 200);

    // Continuation preview confirms intent="accept" + authenticated_match
    const { res: p2 } = await client.req("/api/invitations/preview", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({}),
    });
    const p2Json = await p2.json();
    assert.equal(p2Json.auth_state, "authenticated_match");
    assert.equal(p2Json.pending_intent, "accept");

    const { res: acceptRes } = await client.req("/api/invitations/accept", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({}),
    });
    assert.equal(acceptRes.status, 200);
    assert.equal((await acceptRes.json()).post_accept_destination, "/member/welcome");
  }

  console.log("[6/16] Invalid OTP, expired OTP, and 429 rate-limit Retry-After handling");
  {
    const client = new ClientSession();
    const { res: rlRes } = await client.req("/api/auth/otp/start", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "ratelimit@acme.test" }),
    });
    assert.equal(rlRes.status, 429);
    assert.equal(rlRes.headers.get("retry-after"), "45");
    assert.equal((await rlRes.json()).retry_after_seconds, 45);

    const { res: invalidOtp } = await client.req("/api/auth/otp/verify", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "existing@acme.test", otp_code: "999999" }),
    });
    assert.equal(invalidOtp.status, 401);
    assert.ok(!client.cookies.has("hirzexa_flow_portal_sid"));

    const { res: expiredOtp } = await client.req("/api/auth/otp/verify", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "existing@acme.test", otp_code: "000000" }),
    });
    assert.equal(expiredOtp.status, 401);
    assert.equal((await expiredOtp.json()).error.code, "otp_expired");
    assert.ok(!client.cookies.has("hirzexa_flow_portal_sid"));
  }

  console.log("[7/16] Portal-scoped JWT audience enforcement (native-client JWT aud='hirzexa-flow-client' rejected)");
  {
    const client = new ClientSession();
    const { res: badEmailAud } = await client.req("/api/auth/email", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ mode: "sign_in", email: "bad-aud@acme.test", password: "Password123!" }),
    });
    assert.equal(badEmailAud.status, 502);
    assert.equal((await badEmailAud.json()).error.code, "invalid_portal_token_audience");
    assert.ok(!client.cookies.has("hirzexa_flow_portal_sid"), "Native-client JWT must NEVER be sealed");

    const { res: badOtpAud } = await client.req("/api/auth/otp/verify", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "bad-aud-otp@acme.test", otp_code: "482913" }),
    });
    assert.equal(badOtpAud.status, 502);
    assert.equal((await badOtpAud.json()).error.code, "invalid_portal_token_audience");
    assert.ok(!client.cookies.has("hirzexa_flow_portal_sid"));
  }

  console.log("[8/16] Portal-specific email auth (POST /api/v1/auth/portal/session/email): sign_in, confirmation_required, sign_up");
  {
    const client = new ClientSession();
    const { res: emailRes } = await client.req("/api/auth/email", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ mode: "sign_in", email: "existing@acme.test", password: "Password123!" }),
    });
    assert.equal(emailRes.status, 200);
    assert.ok(portalEmailCalls > 0);
    assert.equal(legacyEmailCalls, 0, "Legacy /api/v1/auth/supabase/email must NEVER be called");

    const { res: acceptRes } = await client.req("/api/invitations/accept", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_existing_1234567890" }),
    });
    assert.equal(acceptRes.status, 200);

    // New user confirmation_required -> no session cookie
    const newClient = new ClientSession();
    const { res: confirmRes, setCookies: cCookies } = await newClient.req("/api/auth/email", {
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
    assert.equal((await confirmRes.json()).status, "confirmation_required");
    assert.ok(!cCookies.get("hirzexa_flow_portal_sid"));

    // Instant sign_up -> authenticated + accept
    const { res: signupRes } = await newClient.req("/api/auth/email", {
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
    const { res: accNew } = await newClient.req("/api/invitations/accept", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_new_user_1234567890" }),
    });
    assert.equal(accNew.status, 200);
    assert.equal((await accNew.json()).post_accept_destination, "/member/welcome");
  }

  console.log("[9/16] Existing authenticated user: direct accept + /member/welcome via /me/access + Windows deep link hygiene");
  {
    const client = new ClientSession();
    await client.oauthSignIn("code_already");

    const { res: pRes } = await client.req("/api/invitations/preview", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_already_1234567890" }),
    });
    const pJson = await pRes.json();
    assert.equal(pJson.auth_state, "authenticated_match");
    assert.equal(pJson.can_accept_directly, true);

    const { res: acceptRes } = await client.req("/api/invitations/accept", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({}),
    });
    assert.equal(acceptRes.status, 200);
    assert.equal((await acceptRes.json()).post_accept_destination, "/member/welcome");

    const beforeMeAccess = meAccessCalls;
    const { res: welcomeRes } = await client.req("/member/welcome");
    assert.equal(welcomeRes.status, 200);
    assert.ok(meAccessCalls > beforeMeAccess, "/member/welcome must consume GET /api/v1/organizations/me/access");

    const html = await welcomeRes.text();
    assert.ok(!html.includes('class="sidebar"'));
    assert.ok(html.includes("Acme Engineering"));
    assert.ok(html.includes("already@acme.test"));
    assert.ok(html.includes("https://hirzexa.com/download"));
    assert.ok(
      html.includes("hirzexa-flow://team?org=acme&amp;account=already%40acme.test") ||
        html.includes("hirzexa-flow://team?org=acme&account=already%40acme.test"),
    );
    const deepLinks = html.match(/hirzexa-flow:\/\/[^"'<\s]+/g) || [];
    assert.ok(deepLinks.length > 0);
    for (const uri of deepLinks) {
      assert.ok(!uri.includes("#"));
      assert.ok(!/(token|jwt|secret|code|role|is_admin|permissions|session|cookie)=/i.test(uri));
    }

    // Ordinary member denied Admin Portal routes on Org A AND unrelated Org B (cross-tenant isolation)
    for (const deniedPath of ["/orgs/acme", "/orgs/beta"]) {
      const { res: adminRes } = await client.req(deniedPath);
      const adminHtml = await adminRes.text();
      assert.ok(!adminHtml.includes('class="sidebar"'), `Ordinary member must not receive sidebar on ${deniedPath}`);
    }
  }

  console.log("[10/16] Mismatched authenticated account + switching via portal logout only (zero legacy logout fallback)");
  {
    const client = new ClientSession();
    await client.req("/api/invitations/preview", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_switch_1234567890" }),
    });
    await client.req("/api/auth/email", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ mode: "sign_in", email: "wrong-user@other.test", password: "Password123!" }),
    });

    const { res: mismatchPreview } = await client.req("/api/invitations/preview", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({}),
    });
    const mJson = await mismatchPreview.json();
    assert.equal(mJson.auth_state, "authenticated_mismatch");
    assert.equal(mJson.recommended_auth_action, "switch_account");

    const { res: blocked } = await client.req("/api/invitations/accept", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({}),
    });
    assert.equal(blocked.status, 403);

    // Logout must use /api/v1/auth/portal/session/logout ONLY (zero legacy fallback) and preserve invite continuation
    const beforePortalLogouts = portalLogoutCalls;
    const { res: logoutRes } = await client.req("/api/auth/logout", { method: "POST" });
    assert.equal(logoutRes.status, 200);
    assert.equal(portalLogoutCalls, beforePortalLogouts + 1);
    assert.equal(legacyLogoutCalls, 0, "Legacy /api/v1/auth/logout must NEVER be called");
    assert.ok(client.cookies.has("hirzexa_flow_invite_ctx"), "Continuation cookie survives account switch logout");

    // Re-authenticate as target@acme.test via OTP & accept using server cookie
    await client.req("/api/auth/otp/start", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "target@acme.test" }),
    });
    await client.req("/api/auth/otp/verify", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "target@acme.test", otp_code: "482913" }),
    });
    const { res: accRes } = await client.req("/api/invitations/accept", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({}),
    });
    assert.equal(accRes.status, 200);
    assert.equal((await accRes.json()).post_accept_destination, "/member/welcome");
  }

  console.log("[11/16] Google OAuth login_hint + prompt=select_account + server continuation across callback");
  {
    const client = new ClientSession();
    await client.req("/api/invitations/preview", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_oauth_cont_1234567890", intent: "accept" }),
    });
    const { loginLocation } = await client.oauthSignIn(
      "code_oauth_cont",
      "returnTo=/admin.flow/invitations/accept&loginHint=oauth-cont%40acme.test&prompt=select_account",
    );
    assert.equal(loginLocation.searchParams.get("login_hint"), "oauth-cont@acme.test");
    assert.equal(loginLocation.searchParams.get("prompt"), "select_account");

    // After OAuth redirect, preview resumes from HttpOnly server cookie with intent="accept"
    const { res: resumed } = await client.req("/api/invitations/preview", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({}),
    });
    const resumedJson = await resumed.json();
    assert.equal(resumedJson.auth_state, "authenticated_match");
    assert.equal(resumedJson.pending_intent, "accept");

    const { res: acc } = await client.req("/api/invitations/accept", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({}),
    });
    assert.equal(acc.status, 200);
  }

  console.log("[12/16] Forwarded invitation blocked for non-recipient account");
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

  console.log("[13/16] Expired & Revoked invitations rejected with zero membership & cleared continuation");
  {
    const expiredClient = new ClientSession();
    await expiredClient.oauthSignIn("code_expired");
    const { res: expPreview } = await expiredClient.req("/api/invitations/preview", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_expired_1234567890" }),
    });
    const expJson = await expPreview.json();
    assert.equal(expJson.status, "expired");
    assert.equal(expJson.is_actionable, false);
    assert.ok(!expiredClient.cookies.has("hirzexa_flow_invite_ctx"));
    const { res: expAccept } = await expiredClient.req("/api/invitations/accept", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_expired_1234567890" }),
    });
    assert.equal(expAccept.status, 409);

    const revokedClient = new ClientSession();
    await revokedClient.oauthSignIn("code_revoked");
    const { res: revPreview } = await revokedClient.req("/api/invitations/preview", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_revoked_1234567890" }),
    });
    const revJson = await revPreview.json();
    assert.equal(revJson.status, "revoked");
    assert.equal(revJson.is_actionable, false);
    const { res: revAccept } = await revokedClient.req("/api/invitations/accept", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_revoked_1234567890" }),
    });
    assert.equal(revAccept.status, 409);
  }

  console.log("[14/16] Concurrent & Duplicate acceptance requests + Decline via server continuation");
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
    assert.deepEqual([r1.res.status, r2.res.status].sort((a, b) => a - b), [200, 409]);
    assert.equal(memberships.filter((m) => m.user_id === "u_race").length, 1);

    const { res: r3 } = await raceClient.req("/api/invitations/accept", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_race_1234567890" }),
    });
    assert.equal(r3.status, 409);

    const declineClient = new ClientSession();
    await declineClient.oauthSignIn("code_decline");
    await declineClient.req("/api/invitations/preview", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "tok_decline_1234567890" }),
    });
    const { res: decRes } = await declineClient.req("/api/invitations/reject", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({}),
    });
    assert.equal(decRes.status, 200);
    assert.equal(invitations.get("tok_decline_1234567890").status, "rejected");
    assert.ok(!declineClient.cookies.has("hirzexa_flow_invite_ctx"));
  }

  console.log("[15/16] Admin role invitation routes to /orgs/acme while member invitations route to /member/welcome");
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

  console.log("[16/16] Zero legacy /supabase/email or /auth/logout calls across entire suite");
  assert.equal(legacyEmailCalls, 0);
  assert.equal(legacyLogoutCalls, 0);

  console.log("ALL 16 v1.4.0 INVITATION ONBOARDING ACCEPTANCE SCENARIOS PASSED.");
} finally {
  child.kill();
  await new Promise((res) => apiServer.close(res));
}
