import { NextResponse } from "next/server";
import {
  clearPortalSessionCookie,
  flowAuthedRequest,
  isValidPathId,
  resolvePortalSession,
  setPortalSessionCookie,
} from "@/lib/bff/client";
import { portalSecurityHeaders } from "@/lib/bff/config";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ orgId: string }> },
) {
  const { orgId } = await context.params;
  if (!isValidPathId(orgId)) {
    return NextResponse.json(
      { error: { code: "invalid_organization_id", message: "Invalid organization ID." } },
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

  const encoded = encodeURIComponent(orgId);
  const [orgCall, rolesCall, entCall] = await Promise.all([
    flowAuthedRequest(session, `/api/v1/organizations/${encoded}`),
    flowAuthedRequest(session, `/api/v1/organizations/${encoded}/roles`),
    flowAuthedRequest(session, `/api/v1/organizations/${encoded}/entitlements`),
  ]);

  const wasRefreshed =
    refreshed || orgCall.refreshed || rolesCall.refreshed || entCall.refreshed;
  const wasInvalidated =
    orgCall.invalidated || rolesCall.invalidated || entCall.invalidated;
  const latestSession = orgCall.refreshed
    ? orgCall.session
    : rolesCall.refreshed
      ? rolesCall.session
      : entCall.session;

  if (!orgCall.result.ok) {
    const res = NextResponse.json(
      { error: orgCall.result.error },
      { status: orgCall.result.status, headers: portalSecurityHeaders() },
    );
    if (wasInvalidated) clearPortalSessionCookie(res, request);
    else if (wasRefreshed) setPortalSessionCookie(res, latestSession, request);
    return res;
  }

  if (!rolesCall.result.ok) {
    const res = NextResponse.json(
      { error: rolesCall.result.error },
      { status: rolesCall.result.status, headers: portalSecurityHeaders() },
    );
    if (wasInvalidated) clearPortalSessionCookie(res, request);
    else if (wasRefreshed) setPortalSessionCookie(res, latestSession, request);
    return res;
  }

  const response = NextResponse.json(
    {
      organization: orgCall.result.data,
      roles_info: rolesCall.result.data,
      entitlement: entCall.result.ok ? entCall.result.data : null,
    },
    { status: 200, headers: portalSecurityHeaders() },
  );
  if (wasInvalidated) clearPortalSessionCookie(response, request);
  else if (wasRefreshed) setPortalSessionCookie(response, latestSession, request);
  return response;
}
