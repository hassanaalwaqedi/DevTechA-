import { NextResponse } from "next/server";
import {
  flowApiRequest,
  setPortalSessionCookie,
  verifyMutationOrigin,
  type PortalSessionUser,
  type SealedPortalSession,
} from "@/lib/bff/client";
import { getPortalBaseUrl, portalSecurityHeaders } from "@/lib/bff/config";
import { generateRandomToken } from "@/lib/bff/crypto";

export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface SupabaseEmailUpstream {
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
 * Streamlined Flow Email Sign-In / Simplified Account Creation BFF.
 *
 * Delegates authentication strictly to HIRZEXA Flow's existing Supabase Auth
 * endpoint (`POST /api/v1/auth/supabase/email` with `platform: "web_portal"`).
 * Never stores passwords, never creates a parallel auth system, and seals
 * returned tokens strictly inside the host-only Path=/admin.flow HttpOnly cookie.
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

  const sessionFingerprint = generateRandomToken(24);
  const portalBase = getPortalBaseUrl(request.url);
  const upstreamPayload: Record<string, string> = {
    mode,
    email,
    password,
    device_fingerprint: sessionFingerprint,
    device_name: "HIRZEXA Flow Web Portal",
    platform: "web_portal",
    app_version: "1.3.0",
  };
  if (mode === "sign_up" && displayName.length >= 1 && displayName.length <= 160) {
    upstreamPayload.display_name = displayName;
  }
  if (mode === "sign_up") {
    upstreamPayload.redirect_uri = `${portalBase}/auth/callback`;
  }

  const upstream = await flowApiRequest<SupabaseEmailUpstream>(
    "/api/v1/auth/supabase/email",
    {
      method: "POST",
      body: upstreamPayload,
      timeoutMs: 45000,
    },
  );

  if (!upstream.ok || !upstream.data) {
    return NextResponse.json(
      { error: upstream.error },
      { status: upstream.status, headers: portalSecurityHeaders() },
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
          "Account created. Please check your inbox and confirm your email address, then sign in.",
      },
      { status: 200, headers: portalSecurityHeaders() },
    );
  }

  const bundle = upstream.data.token_bundle;
  const session: SealedPortalSession = {
    access_token: bundle.access_token,
    refresh_token: bundle.refresh_token,
    session_fingerprint: sessionFingerprint,
    expires_at_ms: Date.now() + bundle.expires_in * 1000,
    user: bundle.user,
  };

  const response = NextResponse.json(
    {
      status: "authenticated",
      user: {
        id: bundle.user.id,
        email: bundle.user.email,
        display_name: bundle.user.display_name,
      },
    },
    { status: 200, headers: portalSecurityHeaders() },
  );
  setPortalSessionCookie(response, session, request);
  return response;
}
