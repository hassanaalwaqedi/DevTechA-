import { NextResponse } from "next/server";
import { hasAdminPortalAccess } from "@/lib/bff/authorization";
import {
  clearPortalSessionCookie,
  flowAuthedRequest,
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
  role: string;
  status: string;
  membership_id: string;
  joined_at: string;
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
    return NextResponse.json(
      { error: { code: "invalid_json", message: "Invalid JSON payload." } },
      { status: 400, headers: portalSecurityHeaders() },
    );
  }

  const token = typeof body.token === "string" ? body.token.trim() : "";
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
    if (call.invalidated) clearPortalSessionCookie(res, request);
    else if (refreshed || call.refreshed) {
      setPortalSessionCookie(res, call.session, request);
    }
    return res;
  }

  const accepted = call.result.data;
  // Determine post-acceptance destination from authoritative live backend permissions (never role string alone).
  let hasAdminAccess = false;
  const rolesCall = await flowAuthedRequest<{ my_permissions?: string[] }>(
    call.session,
    `/api/v1/organizations/${encodeURIComponent(accepted.organization_id)}/roles`,
  );
  if (rolesCall.result.ok && rolesCall.result.data) {
    hasAdminAccess = hasAdminPortalAccess(
      rolesCall.result.data.my_permissions,
      "active",
    );
  }

  const postAcceptDestination = hasAdminAccess ? "/" : "/member/welcome";

  const response = NextResponse.json(
    {
      ...accepted,
      has_admin_access: hasAdminAccess,
      post_accept_destination: postAcceptDestination,
    },
    { status: 200, headers: portalSecurityHeaders() },
  );

  if (!hasAdminAccess) {
    setMemberJoinedCookie(
      response,
      {
        organization_id: accepted.organization_id,
        organization_name: accepted.organization_name,
        role: accepted.role,
        joined_at: accepted.joined_at,
        user_id: call.session.user.id,
      },
      request,
    );
  }

  if (refreshed || call.refreshed || rolesCall.refreshed) {
    setPortalSessionCookie(response, rolesCall.session, request);
  }
  return response;
}
