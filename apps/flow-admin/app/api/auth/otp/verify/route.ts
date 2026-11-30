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
const OTP_RE = /^[A-Za-z0-9]{6,12}$/;

interface TokenBundleUpstream {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  user: PortalSessionUser;
}

/**
 * Verifies an inline 6-digit Email OTP via Flow Backend
 * (`POST /api/v1/auth/portal/session/magic-link/verify`, Contract v1.4.0).
 *
 * Strictly verifies `aud="hirzexa-flow-portal"` before sealing the host-only
 * `Path=/admin.flow` HttpOnly session cookie.
 */
export async function POST(request: Request) {
  if (!verifyMutationOrigin(request)) {
    return NextResponse.json(
      { error: { code: "csrf_origin_mismatch", message: "Invalid request origin." } },
      { status: 403, headers: portalSecurityHeaders() },
    );
  }

  let body: {
    email?: unknown;
    otp_code?: unknown;
    otp_type?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: { code: "invalid_json", message: "Invalid JSON payload." } },
      { status: 400, headers: portalSecurityHeaders() },
    );
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const otpCode =
    typeof body.otp_code === "string" ? body.otp_code.replace(/\s+/g, "") : "";
  const otpType =
    body.otp_type === "signup" || body.otp_type === "magiclink"
      ? body.otp_type
      : "email";

  if (!EMAIL_RE.test(email) || email.length > 320) {
    return NextResponse.json(
      { error: { code: "validation_error", message: "Valid email address is required." } },
      { status: 422, headers: portalSecurityHeaders() },
    );
  }
  if (!OTP_RE.test(otpCode)) {
    return NextResponse.json(
      {
        error: {
          code: "validation_error",
          message: "Enter the 6-digit verification code sent to your email.",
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
  const upstream = await flowApiRequest<TokenBundleUpstream>(
    "/api/v1/auth/portal/session/magic-link/verify",
    {
      method: "POST",
      body: {
        email,
        otp_code: otpCode,
        otp_type: otpType,
        redirect_uri: redirectUri,
        session_fingerprint: sessionFingerprint,
        client_label: "HIRZEXA Flow Web Portal",
      },
      timeoutMs: 45000,
    },
  );

  const headers = portalSecurityHeaders();
  if (upstream.retryAfterSeconds) {
    headers["Retry-After"] = String(upstream.retryAfterSeconds);
  }

  if (!upstream.ok || !upstream.data) {
    return NextResponse.json(
      {
        error: upstream.error,
        retry_after_seconds: upstream.retryAfterSeconds,
      },
      { status: upstream.status, headers },
    );
  }

  const bundle = upstream.data;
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
      auth_provider: bundle.user.auth_provider || "email_otp",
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
