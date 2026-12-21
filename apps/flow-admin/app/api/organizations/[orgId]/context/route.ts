import { NextResponse } from "next/server";
import { getAllowedAdminSections } from "@/lib/bff/authorization";
import {
  clearPortalSessionCookie,
  flowAuthedRequest,
  isValidPathId,
  resolvePortalSession,
  setPortalSessionCookie,
  verifyOrgAdminAuthorization,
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

  // Deny-by-default server-side admin check BEFORE fetching org details or entitlements.
  const authz = await verifyOrgAdminAuthorization(session, orgId);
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

  const encoded = encodeURIComponent(orgId);
  const [orgCall, entCall, policyCall] = await Promise.all([
    flowAuthedRequest(authz.session, `/api/v1/organizations/${encoded}`),
    flowAuthedRequest(authz.session, `/api/v1/organizations/${encoded}/entitlements`),
    flowAuthedRequest(authz.session, `/api/v1/organizations/${encoded}/policies`),
  ]);

  const wasRefreshed =
    refreshed ||
    authz.refreshed ||
    orgCall.refreshed ||
    entCall.refreshed ||
    policyCall.refreshed;
  const wasInvalidated =
    orgCall.invalidated || entCall.invalidated || policyCall.invalidated;
  const latestSession = orgCall.refreshed
    ? orgCall.session
    : entCall.refreshed
      ? entCall.session
      : policyCall.refreshed
        ? policyCall.session
        : authz.session;

  if (!orgCall.result.ok) {
    const res = NextResponse.json(
      { error: orgCall.result.error },
      { status: orgCall.result.status, headers: portalSecurityHeaders() },
    );
    if (wasInvalidated) clearPortalSessionCookie(res, request);
    else if (wasRefreshed) setPortalSessionCookie(res, latestSession, request);
    return res;
  }

  const response = NextResponse.json(
    {
      organization: orgCall.result.data,
      roles_info: authz.rolesInfo,
      allowed_sections: getAllowedAdminSections(
        authz.rolesInfo.my_permissions,
        "active",
      ),
      entitlement: entCall.result.ok ? entCall.result.data : null,
      policy: policyCall.result.ok ? policyCall.result.data : null,
    },
    { status: 200, headers: portalSecurityHeaders() },
  );
  if (wasInvalidated) clearPortalSessionCookie(response, request);
  else if (wasRefreshed) setPortalSessionCookie(response, latestSession, request);
  return response;
}
