import { NextResponse } from "next/server";
import {
  flowApiRequest,
  verifyMutationOrigin,
  type PortalAuthConfig,
} from "@/lib/bff/client";
import { getPortalBaseUrl, portalSecurityHeaders } from "@/lib/bff/config";

export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface MagicLinkStartUpstream {
  sent: boolean;
  email: string;
  message: string;
  delivery_methods?: string[];
}

/**
 * Starts passwordless 6-digit Email OTP delivery via Flow Backend
 * (`POST /api/v1/auth/portal/session/magic-link/start`, Contract v1.4.0).
 *
 * Uses existing Supabase Auth `/auth/v1/otp` through Flow API; never stores
 * secrets in browser JS and forwards `Retry-After` on rate-limit responses.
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
    create_user?: unknown;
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

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const createUser = body.create_user === false ? false : true;
  const displayName =
    typeof body.display_name === "string" ? body.display_name.trim() : "";

  if (!EMAIL_RE.test(email) || email.length > 320) {
    return NextResponse.json(
      { error: { code: "validation_error", message: "Enter a valid email address." } },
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

  const payload: Record<string, unknown> = {
    email,
    redirect_uri: redirectUri,
    create_user: createUser,
  };
  if (displayName.length >= 1 && displayName.length <= 160) {
    payload.display_name = displayName;
  }

  const upstream = await flowApiRequest<MagicLinkStartUpstream>(
    "/api/v1/auth/portal/session/magic-link/start",
    {
      method: "POST",
      body: payload,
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

  return NextResponse.json(
    {
      sent: upstream.data.sent !== false,
      email: upstream.data.email || email,
      message:
        upstream.data.message ||
        "A 6-digit verification code has been sent to your email.",
      delivery_methods: upstream.data.delivery_methods || ["email_otp"],
      cooldown_seconds: 60,
    },
    { status: 200, headers },
  );
}
