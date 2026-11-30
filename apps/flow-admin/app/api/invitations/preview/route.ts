import { NextResponse } from "next/server";
import {
  clearInviteContinuationCookie,
  clearPortalSessionCookie,
  flowApiRequest,
  flowAuthedRequest,
  readInviteContinuationCookie,
  resolvePortalSession,
  setInviteContinuationCookie,
  setPortalSessionCookie,
  verifyMutationOrigin,
  type InviteContinuationIntent,
} from "@/lib/bff/client";
import { portalSecurityHeaders } from "@/lib/bff/config";

export const dynamic = "force-dynamic";

export interface InvitationPreviewUpstream {
  status: "pending" | "accepted" | "rejected" | "revoked" | "expired";
  is_actionable: boolean;
  organization_name: string;
  organization_slug: string;
  organization_status: string;
  invited_email: string;
  role: string;
  role_label: string;
  expires_at: string;
  auth_state: "authenticated_match" | "authenticated_mismatch" | "unauthenticated";
  current_user_email?: string | null;
  email_matches_current_user?: boolean;
  can_accept_directly?: boolean;
  recommended_auth_action:
    | "accept_directly"
    | "switch_account"
    | "sign_in"
    | "create_account"
    | "none";
  account_exists?: boolean | null;
  existing_auth_providers?: string[];
  auth_options?: {
    google_oauth_enabled?: boolean;
    google_authorize_url?: string | null;
    email_password_enabled?: boolean;
    magic_link_enabled?: boolean;
    email_otp_enabled?: boolean;
  };
  admin_portal_eligible_on_accept?: boolean;
  expected_post_accept_destination?: "admin_portal" | "member_onboarding";
  native_app_deep_link?: string;
}

/**
 * Scanner-safe, read-only Invitation Preview BFF (`POST /api/v1/invitations/preview`,
 * Contract v1.4.0).
 *
 * - Never activates membership or consumes the invitation token.
 * - Seals the raw invitation token into a short-lived (10-min) encrypted HttpOnly
 *   cookie scoped strictly to `/admin.flow/api/invitations` so browser JS never
 *   persists raw invitation tokens in `sessionStorage` or `localStorage`.
 * - Tracks explicit user `intent` ("view" | "accept" | "decline") server-side so
 *   post-auth continuation only auto-accepts when the user explicitly initiated acceptance.
 */
export async function POST(request: Request) {
  if (!verifyMutationOrigin(request)) {
    return NextResponse.json(
      { error: { code: "csrf_origin_mismatch", message: "Invalid request origin." } },
      { status: 403, headers: portalSecurityHeaders() },
    );
  }

  let body: { token?: unknown; intent?: unknown; clear_intent?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    body = {};
  }

  const existingContinuation = readInviteContinuationCookie(request);
  const bodyToken = typeof body.token === "string" ? body.token.trim() : "";
  const token = bodyToken || existingContinuation?.token || "";

  if (!token || token.length < 8 || token.length > 512) {
    const res = NextResponse.json(
      {
        error: {
          code: "missing_invitation_token",
          message: "Open the invitation link from your email to continue.",
        },
      },
      { status: 400, headers: portalSecurityHeaders() },
    );
    if (existingContinuation) clearInviteContinuationCookie(res, request);
    return res;
  }

  const nextIntent: InviteContinuationIntent =
    body.intent === "accept" || body.intent === "decline" || body.intent === "view"
      ? body.intent
      : body.clear_intent === true
        ? "view"
        : bodyToken && existingContinuation && bodyToken !== existingContinuation.token
          ? "view"
          : existingContinuation?.intent || "view";

  const { session, refreshed, invalidated } = await resolvePortalSession(request);

  let upstreamResult;
  let activeSession = session;
  let sessionRefreshed = refreshed;
  let sessionInvalidated = invalidated;

  if (session) {
    const authed = await flowAuthedRequest<InvitationPreviewUpstream>(
      session,
      "/api/v1/invitations/preview",
      {
        method: "POST",
        body: { token },
        timeoutMs: 25000,
      },
    );
    if (authed.invalidated || authed.result.status === 401) {
      sessionInvalidated = true;
      activeSession = null;
      // Fall back to unauthenticated preview so the landing card still renders cleanly.
      upstreamResult = await flowApiRequest<InvitationPreviewUpstream>(
        "/api/v1/invitations/preview",
        {
          method: "POST",
          body: { token },
          timeoutMs: 25000,
        },
      );
    } else {
      upstreamResult = authed.result;
      activeSession = authed.session;
      sessionRefreshed = sessionRefreshed || authed.refreshed;
    }
  } else {
    upstreamResult = await flowApiRequest<InvitationPreviewUpstream>(
      "/api/v1/invitations/preview",
      {
        method: "POST",
        body: { token },
        timeoutMs: 25000,
      },
    );
  }

  const headers = portalSecurityHeaders();
  if (upstreamResult.retryAfterSeconds) {
    headers["Retry-After"] = String(upstreamResult.retryAfterSeconds);
  }

  if (!upstreamResult.ok || !upstreamResult.data) {
    const res = NextResponse.json(
      {
        error: upstreamResult.error,
        retry_after_seconds: upstreamResult.retryAfterSeconds,
      },
      { status: upstreamResult.status, headers },
    );
    if (upstreamResult.status === 404) {
      clearInviteContinuationCookie(res, request);
    }
    if (sessionInvalidated) clearPortalSessionCookie(res, request);
    else if (sessionRefreshed && activeSession) {
      setPortalSessionCookie(res, activeSession, request);
    }
    return res;
  }

  const preview = upstreamResult.data;
  const response = NextResponse.json(
    {
      ...preview,
      authenticated: Boolean(activeSession && preview.auth_state !== "unauthenticated"),
      pending_intent: preview.is_actionable ? nextIntent : "view",
      has_continuation_token: preview.is_actionable,
    },
    { status: 200, headers },
  );

  if (preview.is_actionable) {
    setInviteContinuationCookie(response, { token, intent: nextIntent }, request);
  } else {
    clearInviteContinuationCookie(response, request);
  }

  if (sessionInvalidated) clearPortalSessionCookie(response, request);
  else if (sessionRefreshed && activeSession) {
    setPortalSessionCookie(response, activeSession, request);
  }
  return response;
}
