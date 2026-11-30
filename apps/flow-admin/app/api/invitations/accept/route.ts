import { NextResponse } from "next/server";
import { hasAdminPortalAccess } from "@/lib/bff/authorization";
import {
  clearInviteContinuationCookie,
  clearPortalSessionCookie,
  flowAuthedRequest,
  readInviteContinuationCookie,
  resolvePortalSession,
  setMemberJoinedCookie,
  setPortalSessionCookie,
  verifyMutationOrigin,
} from "@/lib/bff/client";
import { portalSecurityHeaders } from "@/lib/bff/config";

export const dynamic = "force-dynamic";

interface AcceptUpstreamPayload {
  accepted: boolean;
  invitation_id: string;
  organization_id: string;
  organization_name: string;
  organization_slug?: string | null;
  invited_email?: string | null;
  role: string;
  status: string;
  membership_id: string;
  joined_at: string;
  admin_portal_eligible?: boolean;
  recommended_next_step?: "admin_portal" | "member_onboarding";
  native_app_deep_link?: string | null;
  entitlement?: Record<string, unknown> | null;
}

export async function POST(request: Request) {
  if (!verifyMutationOrigin(request)) {
    return NextResponse.json(
      { error: { code: "csrf_origin_mismatch", message: "Invalid request origin." } },
      { status: 403, headers: portalSecurityHeaders() },
    );
  }

  const { session, refreshed, invalidated } = await resolvePortalSession(request);
  if (!session) {
    const res = NextResponse.json(
      { error: { code: "unauthenticated", message: "Flow sign-in is required." } },
      { status: 401, headers: portalSecurityHeaders() },
    );
    if (invalidated) clearPortalSessionCookie(res, request);
    return res;
  }

  let body: { token?: unknown; invitation_id?: unknown };
  try {
    body = (await request.json()) as { token?: unknown; invitation_id?: unknown };
  } catch {
    body = {};
  }

  const continuation = readInviteContinuationCookie(request);
  const bodyToken = typeof body.token === "string" ? body.token.trim() : "";
  const token = bodyToken || continuation?.token || "";
  const invitationId =
    typeof body.invitation_id === "string" ? body.invitation_id.trim() : "";
  if (!token && !invitationId) {
    return NextResponse.json(
      { error: { code: "invalid_request", message: "Invitation token or ID is required." } },
      { status: 400, headers: portalSecurityHeaders() },
    );
  }

  const payload: Record<string, string> = {};
  if (token) payload.token = token;
  if (invitationId) payload.invitation_id = invitationId;

  const call = await flowAuthedRequest<AcceptUpstreamPayload>(
    session,
    "/api/v1/invitations/accept",
    { method: "POST", body: payload },
  );

  if (!call.result.ok || !call.result.data) {
    const res = NextResponse.json(
      { error: call.result.error },
      { status: call.result.status, headers: portalSecurityHeaders() },
    );
    if (call.result.status === 409 || call.result.status === 404) {
      clearInviteContinuationCookie(res, request);
    }
    if (call.invalidated) clearPortalSessionCookie(res, request);
    else if (refreshed || call.refreshed) {
      setPortalSessionCookie(res, call.session, request);
    }
    return res;
  }

  const accepted = call.result.data;
  // Use authoritative v1.4.0 admin_portal_eligible when provided, verified by live /roles fallback if absent.
  let hasAdminAccess = false;
  let rolesRefreshed = false;
  let latestSession = call.session;
  if (typeof accepted.admin_portal_eligible === "boolean") {
    hasAdminAccess = accepted.admin_portal_eligible;
  } else {
    const rolesCall = await flowAuthedRequest<{ my_permissions?: string[] }>(
      call.session,
      `/api/v1/organizations/${encodeURIComponent(accepted.organization_id)}/roles`,
    );
    rolesRefreshed = rolesCall.refreshed;
    latestSession = rolesCall.session;
    if (rolesCall.result.ok && rolesCall.result.data) {
      hasAdminAccess = hasAdminPortalAccess(
        rolesCall.result.data.my_permissions,
        "active",
      );
    }
  }

  const orgSlug = accepted.organization_slug || null;
  const invitedEmail = accepted.invited_email || latestSession.user.email;
  const postAcceptDestination = hasAdminAccess
    ? orgSlug
      ? `/orgs/${encodeURIComponent(orgSlug)}`
      : "/"
    : "/member/welcome";

  const response = NextResponse.json(
    {
      ...accepted,
      organization_slug: orgSlug,
      invited_email: invitedEmail,
      has_admin_access: hasAdminAccess,
      admin_portal_eligible: hasAdminAccess,
      recommended_next_step: hasAdminAccess
        ? "admin_portal"
        : "member_onboarding",
      native_app_deep_link:
        accepted.native_app_deep_link ||
        (orgSlug ? `hirzexa-flow://team?org=${encodeURIComponent(orgSlug)}` : "hirzexa-flow://team"),
      entitlement: accepted.entitlement ?? null,
      post_accept_destination: postAcceptDestination,
    },
    { status: 200, headers: portalSecurityHeaders() },
  );

  // Immediately clear the short-lived server-side invitation continuation cookie.
  clearInviteContinuationCookie(response, request);

  if (!hasAdminAccess) {
    setMemberJoinedCookie(
      response,
      {
        organization_id: accepted.organization_id,
        organization_name: accepted.organization_name,
        organization_slug: orgSlug || undefined,
        invited_email: invitedEmail,
        role: accepted.role,
        joined_at: accepted.joined_at,
        user_id: latestSession.user.id,
      },
      request,
    );
  }
  if (refreshed || call.refreshed || rolesRefreshed) {
    setPortalSessionCookie(response, latestSession, request);
  }
  return response;
}
