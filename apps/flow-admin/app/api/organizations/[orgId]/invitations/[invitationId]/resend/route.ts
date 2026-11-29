import { NextResponse } from "next/server";
import {
  clearPortalSessionCookie,
  flowAuthedRequest,
  isValidPathId,
  resolvePortalSession,
  setPortalSessionCookie,
  verifyMutationOrigin,
  verifyOrgAdminAuthorization,
} from "@/lib/bff/client";
import { portalSecurityHeaders } from "@/lib/bff/config";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  context: { params: Promise<{ orgId: string; invitationId: string }> },
) {
  if (!verifyMutationOrigin(request)) {
    return NextResponse.json(
      { error: { code: "csrf_origin_mismatch", message: "Invalid request origin." } },
      { status: 403, headers: portalSecurityHeaders() },
    );
  }

  const { orgId, invitationId } = await context.params;
  if (!isValidPathId(orgId) || !isValidPathId(invitationId)) {
    return NextResponse.json(
      { error: { code: "invalid_parameters", message: "Invalid organization or invitation ID." } },
      { status: 400, headers: portalSecurityHeaders() },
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

  const authz = await verifyOrgAdminAuthorization(session, orgId, [
    "invitations:create",
  ]);
  if (!authz.ok) {
    const res = NextResponse.json(
      { error: authz.error },
      { status: authz.status, headers: portalSecurityHeaders() },
    );
    if (authz.invalidated) clearPortalSessionCookie(res, request);
    else if (refreshed || authz.refreshed) {
      setPortalSessionCookie(res, authz.session, request);
    }
    return res;
  }

  const call = await flowAuthedRequest(
    authz.session,
    `/api/v1/organizations/${encodeURIComponent(orgId)}/invitations/${encodeURIComponent(invitationId)}/resend`,
    { method: "POST", timeoutMs: 30000 },
  );

  const response = NextResponse.json(
    call.result.ok ? call.result.data : { error: call.result.error },
    { status: call.result.status, headers: portalSecurityHeaders() },
  );
  if (call.invalidated) clearPortalSessionCookie(response, request);
  else if (refreshed || authz.refreshed || call.refreshed) {
    setPortalSessionCookie(response, call.session, request);
  }
  return response;
}
