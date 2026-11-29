import { NextResponse } from "next/server";
import { TEAM_ADMIN_PERMISSIONS } from "@/lib/bff/authorization";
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

  const authz = await verifyOrgAdminAuthorization(
    session,
    orgId,
    TEAM_ADMIN_PERMISSIONS,
  );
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

  const url = new URL(request.url);
  const qs = new URLSearchParams();
  for (const key of ["status", "role", "search", "limit", "offset"]) {
    const val = url.searchParams.get(key)?.trim();
    if (val) qs.set(key, val);
  }
  if (!qs.has("limit")) qs.set("limit", "50");

  const call = await flowAuthedRequest(
    authz.session,
    `/api/v1/organizations/${encodeURIComponent(orgId)}/members?${qs.toString()}`,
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
