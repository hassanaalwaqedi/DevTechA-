import { NextResponse } from "next/server";
import {
  flowApiRequest,
  setPortalSessionCookie,
  verifyMutationOrigin,
  type PortalAuthConfig,
  type PortalSessionUser,
  type SealedPortalSession,
} from "@/lib/bff/client";
import { getPortalBaseUrl, portalSecurityHeaders } from "@/lib/bff/config";
import { generateRandomToken, isValidPortalAccessToken } from "@/lib/bff/crypto";

export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface PortalEmailUpstream {
  status: "authenticated" | "confirmation_required";
  email: string;
  message: string;
  token_bundle?: {
    access_token: string;
    refresh_token: string;
    expires_in: number;
    user: PortalSessionUser;
  } | null;
}

/**
 * Portal Email+Password Sign-In / Simplified Sign-Up BFF (Contract v1.4.0).
 *
 * Delegates authentication strictly to Flow's portal-scoped endpoint
 * (`POST /api/v1/auth/portal/session/email`), verifies `aud="hirzexa-flow-portal"`,
 * and seals returned tokens inside the host-only Path=/admin.flow HttpOnly cookie.
 */
export async function POST(request: Request) {
  if (!verifyMutationOrigin(request)) {
    return NextResponse.json(
      { error: { code: "csrf_origin_mismatch", message: "Invalid request origin." } },
      { status: 403, headers: portalSecurityHeaders() },
    );
  }

  let body: {
    mode?: unknown;
    email?: unknown;
    password?: unknown;
    display_name?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: { code: "invalid_json", message: "Invalid JSON payload." } },
      { status: 400, headers: portalSecurityHeaders() },
    );
  }

  const mode = body.mode === "sign_up" ? "sign_up" : "sign_in";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const displayName =
    typeof body.display_name === "string" ? body.display_name.trim() : "";

  if (!EMAIL_RE.test(email) || email.length > 320) {
    return NextResponse.json(
      { error: { code: "validation_error", message: "Enter a valid email address." } },
      { status: 422, headers: portalSecurityHeaders() },
    );
  }
  if (password.length < 8 || password.length > 128) {
    return NextResponse.json(
      {
        error: {
          code: "validation_error",
          message: "Password must be at least 8 characters.",
        },
      },
      { status: 422, headers: portalSecurityHeaders() },
    );
  }

  const portalBase = getPortalBaseUrl(request.url);
  const candidateRedirectUri = `${portalBase}/auth/callback`;
  const configResult = await flowApiRequest<PortalAuthConfig>(
    "/api/v1/auth/portal/config",
    { timeoutMs: 15000 },
  );
  const allowedRedirects = configResult.data?.allowed_portal_redirect_uris || [];
  const redirectUri = allowedRedirects.includes(candidateRedirectUri)
    ? candidateRedirectUri
    : allowedRedirects[0] || candidateRedirectUri;

  const sessionFingerprint = generateRandomToken(24);
  const upstreamPayload: Record<string, string> = {
    mode,
    email,
    password,
    redirect_uri: redirectUri,
    session_fingerprint: sessionFingerprint,
    client_label: "HIRZEXA Flow Web Portal",
  };
  if (mode === "sign_up" && displayName.length >= 1 && displayName.length <= 160) {
    upstreamPayload.display_name = displayName;
  }

  const upstream = await flowApiRequest<PortalEmailUpstream>(
    "/api/v1/auth/portal/session/email",
    {
      method: "POST",
      body: upstreamPayload,
      timeoutMs: 45000,
    },
  );

  if (!upstream.ok || !upstream.data) {
    const headers = portalSecurityHeaders();
    if (upstream.retryAfterSeconds) {
      headers["Retry-After"] = String(upstream.retryAfterSeconds);
    }
    return NextResponse.json(
      {
        error: upstream.error,
        retry_after_seconds: upstream.retryAfterSeconds,
      },
      { status: upstream.status, headers },
    );
  }

  if (
    upstream.data.status === "confirmation_required" ||
    !upstream.data.token_bundle
  ) {
    return NextResponse.json(
      {
        status: "confirmation_required",
        email: upstream.data.email || email,
        message:
          upstream.data.message ||
          "Check your email to confirm your account, then return to accept your invitation.",
      },
      { status: 200, headers: portalSecurityHeaders() },
    );
  }

  const bundle = upstream.data.token_bundle;
  if (!isValidPortalAccessToken(bundle.access_token)) {
    return NextResponse.json(
      {
        error: {
          code: "invalid_portal_token_audience",
          message: "Portal session token audience verification failed.",
        },
      },
      { status: 502, headers: portalSecurityHeaders() },
    );
  }

  const sealedSession: SealedPortalSession = {
    access_token: bundle.access_token,
    refresh_token: bundle.refresh_token,
    session_fingerprint: sessionFingerprint,
    expires_at_ms: Date.now() + (bundle.expires_in || 900) * 1000,
    user: {
      id: bundle.user.id,
      email: bundle.user.email,
      display_name: bundle.user.display_name,
      avatar_url: bundle.user.avatar_url || null,
      auth_provider: bundle.user.auth_provider || "email",
    },
  };

  const response = NextResponse.json(
    {
      status: "authenticated",
      email: sealedSession.user.email,
      user: {
        id: sealedSession.user.id,
        email: sealedSession.user.email,
        display_name: sealedSession.user.display_name,
        avatar_url: sealedSession.user.avatar_url || null,
      },
    },
    { status: 200, headers: portalSecurityHeaders() },
  );
  setPortalSessionCookie(response, sealedSession, request);
  return response;
}
