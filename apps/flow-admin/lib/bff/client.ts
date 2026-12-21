import { randomUUID } from "node:crypto";
import type { NextResponse } from "next/server";
import { hasAdminPortalAccess, hasAnyPermission } from "./authorization";
import {
  getFlowApiBaseUrl,
  PORTAL_BASE_PATH,
  PORTAL_INVITE_CONTINUATION_COOKIE,
  PORTAL_INVITE_CONTINUATION_MAX_AGE_SECONDS,
  PORTAL_INVITE_CONTINUATION_PATH,
  PORTAL_MEMBER_JOINED_COOKIE,
  PORTAL_MEMBER_JOINED_MAX_AGE_SECONDS,
  PORTAL_OAUTH_STATE_COOKIE,
  PORTAL_SESSION_COOKIE,
  PORTAL_SESSION_MAX_AGE_SECONDS,
  shouldUseSecureCookie,
} from "./config";
import { isValidPortalAccessToken, sealPayload, unsealPayload } from "./crypto";

export interface PortalAuthConfig {
  environment: string;
  teams_enabled: boolean;
  portal_base_url: string;
  auth_provider_mode: "supabase" | "oidc" | "unconfigured";
  oidc_issuer_url: string | null;
  oidc_client_id: string | null;
  supabase_google_authorize_url: string | null;
  supabase_email_auth_enabled: boolean;
  supabase_magic_link_enabled?: boolean;
  supabase_email_otp_enabled?: boolean;
  invitation_preview_endpoint?: string;
  portal_email_auth_endpoint?: string;
  portal_magic_link_start_endpoint?: string;
  portal_magic_link_verify_endpoint?: string;
  allowed_portal_redirect_uris: string[];
  token_audience: string;
  access_token_ttl_seconds: number;
  refresh_token_ttl_days: number;
  cookie_isolation_requirements: Record<string, unknown>;
}

export type InviteContinuationIntent = "view" | "accept" | "decline";

export interface SealedInviteContinuation {
  token: string;
  intent: InviteContinuationIntent;
  issued_at_ms: number;
}

export interface PortalSessionUser {
  id: string;
  email: string;
  display_name: string;
  avatar_url?: string | null;
  auth_provider?: string | null;
}

export interface SealedPortalSession {
  access_token: string;
  refresh_token: string;
  session_fingerprint: string;
  expires_at_ms: number;
  user: PortalSessionUser;
}

export interface SealedOAuthState {
  state: string;
  nonce: string;
  code_verifier: string;
  redirect_uri: string;
  return_to: string;
  issued_at_ms: number;
}

export interface FlowApiCallResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  error: {
    code: string;
    message: string;
    correlation_id?: string;
    details?: Record<string, unknown>;
  } | null;
  correlationId: string;
  retryAfterSeconds?: number;
}

const ALLOWED_FLOW_API_PREFIX = "/api/v1/";

export function extractEdgeGeoHeaders(request: Request): Record<string, string> {
  const out: Record<string, string> = {};
  const allow = [
    "cf-ipcountry",
    "x-vercel-ip-country",
    "cf-connecting-ip",
    "x-forwarded-for",
  ];
  for (const name of allow) {
    const val = request.headers.get(name)?.trim();
    if (val) out[name] = val;
  }
  return out;
}

export async function flowApiRequest<T>(
  path: string,
  options: {
    method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
    accessToken?: string;
    body?: unknown;
    idempotencyKey?: string;
    extraHeaders?: Record<string, string>;
    timeoutMs?: number;
  } = {},
): Promise<FlowApiCallResult<T>> {
  if (!path.startsWith(ALLOWED_FLOW_API_PREFIX) || path.includes("..")) {
    throw new Error(`Disallowed Flow API path: ${path}`);
  }
  const baseUrl = getFlowApiBaseUrl();
  const correlationId = randomUUID();
  const headers: Record<string, string> = {
    Accept: "application/json",
    "X-Correlation-Id": correlationId,
    ...(options.extraHeaders || {}),
  };
  if (options.accessToken) {
    headers.Authorization = `Bearer ${options.accessToken}`;
  }
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (options.idempotencyKey) {
    headers["Idempotency-Key"] = options.idempotencyKey;
  }

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      method: options.method || "GET",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(options.timeoutMs || 15000),
    });

    const text = await response.text();
    let parsed: unknown = null;
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = null;
      }
    }

    if (response.ok) {
      return {
        ok: true,
        status: response.status,
        data: parsed as T,
        error: null,
        correlationId,
      };
    }

    const retryAfterRaw = response.headers.get("retry-after");
    const retryAfterParsed = retryAfterRaw ? Number.parseInt(retryAfterRaw, 10) : NaN;
    const retryAfterSeconds =
      Number.isFinite(retryAfterParsed) && retryAfterParsed > 0
        ? retryAfterParsed
        : undefined;

    const envelope = (parsed as { error?: { code?: string; message?: string; correlation_id?: string; details?: Record<string, unknown> } } | null)?.error;
    return {
      ok: false,
      status: response.status,
      data: null,
      error: {
        code: envelope?.code || `http_${response.status}`,
        message:
          envelope?.message ||
          "The Flow service could not complete this request.",
        correlation_id: envelope?.correlation_id || correlationId,
        details: envelope?.details,
      },
      correlationId,
      retryAfterSeconds,
    };
  } catch {
    return {
      ok: false,
      status: 503,
      data: null,
      error: {
        code: "upstream_unavailable",
        message: "HIRZEXA Flow backend is temporarily unreachable.",
        correlation_id: correlationId,
      },
      correlationId,
    };
  }
}

export function readCookieFromRequest(request: Request, name: string): string | undefined {
  const header = request.headers.get("cookie") || "";
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    if (key === name) {
      return part.slice(idx + 1).trim();
    }
  }
  return undefined;
}

export function setPortalSessionCookie(
  response: NextResponse,
  session: SealedPortalSession,
  request: Request,
): void {
  // Strictly host-only (no Domain attribute), Path=/admin.flow, HttpOnly, Secure, SameSite=Lax.
  response.cookies.set({
    name: PORTAL_SESSION_COOKIE,
    value: sealPayload(session),
    httpOnly: true,
    secure: shouldUseSecureCookie(request),
    sameSite: "lax",
    path: PORTAL_BASE_PATH,
    maxAge: PORTAL_SESSION_MAX_AGE_SECONDS,
  });
}

export function clearPortalSessionCookie(
  response: NextResponse,
  request: Request,
): void {
  response.cookies.set({
    name: PORTAL_SESSION_COOKIE,
    value: "",
    httpOnly: true,
    secure: shouldUseSecureCookie(request),
    sameSite: "lax",
    path: PORTAL_BASE_PATH,
    maxAge: 0,
  });
}

export function clearOAuthStateCookie(
  response: NextResponse,
  request: Request,
): void {
  response.cookies.set({
    name: PORTAL_OAUTH_STATE_COOKIE,
    value: "",
    httpOnly: true,
    secure: shouldUseSecureCookie(request),
    sameSite: "lax",
    path: PORTAL_BASE_PATH,
    maxAge: 0,
  });
}

export function setMemberJoinedCookie(
  response: NextResponse,
  payload: {
    organization_id: string;
    organization_name: string;
    organization_slug?: string;
    invited_email?: string;
    role: string;
    joined_at: string;
    user_id: string;
  },
  request: Request,
): void {
  response.cookies.set({
    name: PORTAL_MEMBER_JOINED_COOKIE,
    value: sealPayload(payload),
    httpOnly: true,
    secure: shouldUseSecureCookie(request),
    sameSite: "lax",
    path: PORTAL_BASE_PATH,
    maxAge: PORTAL_MEMBER_JOINED_MAX_AGE_SECONDS,
  });
}

export function clearMemberJoinedCookie(
  response: NextResponse,
  request: Request,
): void {
  response.cookies.set({
    name: PORTAL_MEMBER_JOINED_COOKIE,
    value: "",
    httpOnly: true,
    secure: shouldUseSecureCookie(request),
    sameSite: "lax",
    path: PORTAL_BASE_PATH,
    maxAge: 0,
  });
}

/**
 * Short-lived server-side invitation continuation cookie (encrypted AES-256-GCM,
 * HttpOnly, host-only, Path=/admin.flow/api/invitations, 10-minute TTL).
 * Keeps raw invitation tokens out of browser storage, URLs, and logs across auth redirects.
 */
export function readInviteContinuationCookie(
  request: Request,
): SealedInviteContinuation | null {
  const raw = readCookieFromRequest(request, PORTAL_INVITE_CONTINUATION_COOKIE);
  const parsed = unsealPayload<SealedInviteContinuation>(raw);
  if (!parsed || typeof parsed.token !== "string" || parsed.token.length < 8) {
    return null;
  }
  const ageMs = Date.now() - (typeof parsed.issued_at_ms === "number" ? parsed.issued_at_ms : 0);
  if (ageMs < 0 || ageMs > PORTAL_INVITE_CONTINUATION_MAX_AGE_SECONDS * 1000) {
    return null;
  }
  const intent: InviteContinuationIntent =
    parsed.intent === "accept" || parsed.intent === "decline" ? parsed.intent : "view";
  return {
    token: parsed.token,
    intent,
    issued_at_ms: parsed.issued_at_ms,
  };
}

export function setInviteContinuationCookie(
  response: NextResponse,
  payload: { token: string; intent: InviteContinuationIntent },
  request: Request,
): void {
  const sealed: SealedInviteContinuation = {
    token: payload.token,
    intent: payload.intent,
    issued_at_ms: Date.now(),
  };
  response.cookies.set({
    name: PORTAL_INVITE_CONTINUATION_COOKIE,
    value: sealPayload(sealed),
    httpOnly: true,
    secure: shouldUseSecureCookie(request),
    sameSite: "lax",
    path: PORTAL_INVITE_CONTINUATION_PATH,
    maxAge: PORTAL_INVITE_CONTINUATION_MAX_AGE_SECONDS,
  });
}

export function clearInviteContinuationCookie(
  response: NextResponse,
  request: Request,
): void {
  response.cookies.set({
    name: PORTAL_INVITE_CONTINUATION_COOKIE,
    value: "",
    httpOnly: true,
    secure: shouldUseSecureCookie(request),
    sameSite: "lax",
    path: PORTAL_INVITE_CONTINUATION_PATH,
    maxAge: 0,
  });
}

/**
 * Validates same-origin CSRF protection for state-mutating BFF routes.
 */
export function verifyMutationOrigin(request: Request): boolean {
  const expectedOrigin = new URL(request.url).origin;
  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto");
  const publicOrigin =
    forwardedHost && forwardedProto
      ? `${forwardedProto}://${forwardedHost}`
      : expectedOrigin;

  const origin = request.headers.get("origin");
  if (origin) {
    return origin === expectedOrigin || origin === publicOrigin;
  }
  const referer = request.headers.get("referer");
  if (referer) {
    try {
      const refOrigin = new URL(referer).origin;
      return refOrigin === expectedOrigin || refOrigin === publicOrigin;
    } catch {
      return false;
    }
  }
  // Require Fetch Metadata same-origin signal if Origin/Referer are absent.
  const secFetchSite = request.headers.get("sec-fetch-site");
  return secFetchSite === "same-origin";
}

/**
 * Resolves the active Flow portal session from the HttpOnly cookie, performing
 * at most one silent refresh via POST /api/v1/auth/portal/session/refresh if
 * the 15-minute access token is within 60 seconds of expiry.
 */
export async function resolvePortalSession(request: Request): Promise<{
  session: SealedPortalSession | null;
  refreshed: boolean;
  invalidated: boolean;
}> {
  const raw = readCookieFromRequest(request, PORTAL_SESSION_COOKIE);
  const current = unsealPayload<SealedPortalSession>(raw);
  if (
    !current ||
    !current.access_token ||
    !current.refresh_token ||
    !isValidPortalAccessToken(current.access_token)
  ) {
    return { session: null, refreshed: false, invalidated: Boolean(raw) };
  }

  const now = Date.now();
  if (current.expires_at_ms - now > 60_000) {
    return { session: current, refreshed: false, invalidated: false };
  }

  const refreshResult = await flowApiRequest<{
    access_token: string;
    refresh_token: string;
    expires_in: number;
    user: PortalSessionUser;
  }>("/api/v1/auth/portal/session/refresh", {
    method: "POST",
    body: {
      refresh_token: current.refresh_token,
      session_fingerprint: current.session_fingerprint,
    },
  });

  if (
    !refreshResult.ok ||
    !refreshResult.data ||
    !isValidPortalAccessToken(refreshResult.data.access_token)
  ) {
    return { session: null, refreshed: false, invalidated: true };
  }

  const updated: SealedPortalSession = {
    access_token: refreshResult.data.access_token,
    refresh_token: refreshResult.data.refresh_token,
    session_fingerprint: current.session_fingerprint,
    expires_at_ms: Date.now() + refreshResult.data.expires_in * 1000,
    user: refreshResult.data.user,
  };
  return { session: updated, refreshed: true, invalidated: false };
}

const SAFE_UUID_OR_ID = /^[A-Za-z0-9_-]{4,64}$/;

export function isValidPathId(value: string | undefined): value is string {
  return Boolean(value && SAFE_UUID_OR_ID.test(value));
}

export async function flowAuthedRequest<T>(
  session: SealedPortalSession,
  path: string,
  options: {
    method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
    body?: unknown;
    idempotencyKey?: string;
    extraHeaders?: Record<string, string>;
    timeoutMs?: number;
  } = {},
): Promise<{
  result: FlowApiCallResult<T>;
  session: SealedPortalSession;
  refreshed: boolean;
  invalidated: boolean;
}> {
  const first = await flowApiRequest<T>(path, {
    ...options,
    accessToken: session.access_token,
  });
  if (first.status !== 401) {
    return { result: first, session, refreshed: false, invalidated: false };
  }

  // Attempt one silent refresh per AUTH_CONTRACT.md §4.3.
  const refresh = await flowApiRequest<{
    access_token: string;
    refresh_token: string;
    expires_in: number;
    user: PortalSessionUser;
  }>("/api/v1/auth/portal/session/refresh", {
    method: "POST",
    body: {
      refresh_token: session.refresh_token,
      session_fingerprint: session.session_fingerprint,
    },
  });
  if (
    !refresh.ok ||
    !refresh.data ||
    !isValidPortalAccessToken(refresh.data.access_token)
  ) {
    return { result: first, session, refreshed: false, invalidated: true };
  }

  const nextSession: SealedPortalSession = {
    access_token: refresh.data.access_token,
    refresh_token: refresh.data.refresh_token,
    session_fingerprint: session.session_fingerprint,
    expires_at_ms: Date.now() + refresh.data.expires_in * 1000,
    user: refresh.data.user,
  };
  const retried = await flowApiRequest<T>(path, {
    ...options,
    accessToken: nextSession.access_token,
  });
  return {
    result: retried,
    session: nextSession,
    refreshed: true,
    invalidated: retried.status === 401,
  };
}

export interface FlowRawCallResult {
  ok: boolean;
  status: number;
  body: ArrayBuffer | null;
  contentType: string;
  contentDisposition: string | null;
  error: { code: string; message: string; correlation_id?: string } | null;
}

async function fetchFlowRaw(
  path: string,
  accessToken: string,
  timeoutMs = 25000,
): Promise<FlowRawCallResult> {
  if (!path.startsWith(ALLOWED_FLOW_API_PREFIX) || path.includes("..")) {
    throw new Error(`Disallowed Flow API path: ${path}`);
  }
  const baseUrl = getFlowApiBaseUrl();
  const correlationId = randomUUID();
  try {
    const response = await fetch(`${baseUrl}${path}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "X-Correlation-Id": correlationId,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (response.ok) {
      return {
        ok: true,
        status: response.status,
        body: await response.arrayBuffer(),
        contentType:
          response.headers.get("content-type") || "application/octet-stream",
        contentDisposition: response.headers.get("content-disposition"),
        error: null,
      };
    }
    const text = await response.text();
    let envelope: { code?: string; message?: string; correlation_id?: string } | undefined;
    try {
      envelope = (JSON.parse(text) as { error?: typeof envelope })?.error;
    } catch {
      envelope = undefined;
    }
    return {
      ok: false,
      status: response.status,
      body: null,
      contentType: "application/json",
      contentDisposition: null,
      error: {
        code: envelope?.code || `http_${response.status}`,
        message: envelope?.message || "Unable to export organization report.",
        correlation_id: envelope?.correlation_id || correlationId,
      },
    };
  } catch {
    return {
      ok: false,
      status: 503,
      body: null,
      contentType: "application/json",
      contentDisposition: null,
      error: {
        code: "upstream_unavailable",
        message: "HIRZEXA Flow backend is temporarily unreachable.",
        correlation_id: correlationId,
      },
    };
  }
}

export async function flowAuthedRawRequest(
  session: SealedPortalSession,
  path: string,
  timeoutMs = 25000,
): Promise<{
  result: FlowRawCallResult;
  session: SealedPortalSession;
  refreshed: boolean;
  invalidated: boolean;
}> {
  const first = await fetchFlowRaw(path, session.access_token, timeoutMs);
  if (first.status !== 401) {
    return { result: first, session, refreshed: false, invalidated: false };
  }
  const refresh = await flowApiRequest<{
    access_token: string;
    refresh_token: string;
    expires_in: number;
    user: PortalSessionUser;
  }>("/api/v1/auth/portal/session/refresh", {
    method: "POST",
    body: {
      refresh_token: session.refresh_token,
      session_fingerprint: session.session_fingerprint,
    },
  });
  if (
    !refresh.ok ||
    !refresh.data ||
    !isValidPortalAccessToken(refresh.data.access_token)
  ) {
    return { result: first, session, refreshed: false, invalidated: true };
  }
  const nextSession: SealedPortalSession = {
    access_token: refresh.data.access_token,
    refresh_token: refresh.data.refresh_token,
    session_fingerprint: session.session_fingerprint,
    expires_at_ms: Date.now() + refresh.data.expires_in * 1000,
    user: refresh.data.user,
  };
  const retried = await fetchFlowRaw(path, nextSession.access_token, timeoutMs);
  return {
    result: retried,
    session: nextSession,
    refreshed: true,
    invalidated: retried.status === 401,
  };
}

export interface VerifiedOrgAdminAuthz {
  ok: true;
  session: SealedPortalSession;
  refreshed: boolean;
  rolesInfo: {
    organization_id: string;
    my_role: string;
    my_permissions: string[];
    invitable_roles: string[];
    assignable_roles: string[];
    roles: unknown[];
  };
}

export interface DeniedOrgAdminAuthz {
  ok: false;
  status: number;
  error: { code: string; message: string };
  invalidated: boolean;
  refreshed: boolean;
  session: SealedPortalSession;
}

/**
 * Authoritative server-side BFF guard for every `/admin.flow/api/organizations/[orgId]/*` endpoint.
 * Verifies live organization membership + administrative permissions directly against
 * `GET /api/v1/organizations/{orgId}/roles` before returning any admin data or forwarding mutations.
 *
 * - Non-members / removed members -> 404 organization_not_found (anti-enumeration)
 * - Suspended members -> 403 membership_suspended
 * - Ordinary members / callers lacking required admin permission -> 403 admin_access_required
 */
export async function verifyOrgAdminAuthorization(
  session: SealedPortalSession,
  orgId: string,
  requiredAnyPermissions?: readonly string[],
): Promise<VerifiedOrgAdminAuthz | DeniedOrgAdminAuthz> {
  const rolesCall = await flowAuthedRequest<{
    organization_id: string;
    my_role: string;
    my_permissions: string[];
    invitable_roles: string[];
    assignable_roles: string[];
    roles: unknown[];
  }>(session, `/api/v1/organizations/${encodeURIComponent(orgId)}/roles`);

  if (!rolesCall.result.ok || !rolesCall.result.data) {
    return {
      ok: false,
      status: rolesCall.result.status,
      error: rolesCall.result.error || {
        code: "organization_not_found",
        message: "Organization not found.",
      },
      invalidated: rolesCall.invalidated,
      refreshed: rolesCall.refreshed,
      session: rolesCall.session,
    };
  }

  const perms = rolesCall.result.data.my_permissions || [];
  if (!hasAdminPortalAccess(perms, "active")) {
    return {
      ok: false,
      status: 403,
      error: {
        code: "admin_access_required",
        message:
          "Organization administrator permissions are required to access the Admin Portal.",
      },
      invalidated: false,
      refreshed: rolesCall.refreshed,
      session: rolesCall.session,
    };
  }

  if (
    requiredAnyPermissions &&
    requiredAnyPermissions.length > 0 &&
    !hasAnyPermission(perms, requiredAnyPermissions)
  ) {
    return {
      ok: false,
      status: 403,
      error: {
        code: "insufficient_org_permission",
        message: "You do not have permission to perform this administrative action.",
      },
      invalidated: false,
      refreshed: rolesCall.refreshed,
      session: rolesCall.session,
    };
  }

  return {
    ok: true,
    session: rolesCall.session,
    refreshed: rolesCall.refreshed,
    rolesInfo: rolesCall.result.data,
  };
}
