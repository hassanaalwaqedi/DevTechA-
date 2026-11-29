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

export async function PUT(request: Request) {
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

  let body: { organization_id?: unknown };
  try {
    body = (await request.json()) as { organization_id?: unknown };
  } catch {
    return NextResponse.json(
      { error: { code: "invalid_json", message: "Invalid JSON payload." } },
      { status: 400, headers: portalSecurityHeaders() },
    );
  }

  const orgId =
    body.organization_id === null
      ? null
      : typeof body.organization_id === "string"
        ? body.organization_id.trim()
        : undefined;
  if (orgId !== null && !isValidPathId(orgId)) {
    return NextResponse.json(
      { error: { code: "invalid_organization_id", message: "Invalid organization ID." } },
      { status: 400, headers: portalSecurityHeaders() },
    );
  }

  let activeSession = session;
  let wasRefreshed = refreshed;
  if (orgId !== null) {
    const authz = await verifyOrgAdminAuthorization(session, orgId);
    if (!authz.ok) {
      const res = NextResponse.json(
        { error: authz.error },
        { status: authz.status, headers: portalSecurityHeaders() },
      );
      if (authz.invalidated) clearPortalSessionCookie(res, request);
      else if (wasRefreshed || authz.refreshed) {
        setPortalSessionCookie(res, authz.session, request);
      }
      return res;
    }
    activeSession = authz.session;
    wasRefreshed = wasRefreshed || authz.refreshed;
  }

  const call = await flowAuthedRequest(
    activeSession,
    "/api/v1/users/me/active-organization",
    {
      method: "PUT",
      body: { organization_id: orgId },
    },
  );

  const response = NextResponse.json(
    call.result.ok ? call.result.data : { error: call.result.error },
    { status: call.result.status, headers: portalSecurityHeaders() },
  );
  if (call.invalidated) clearPortalSessionCookie(response, request);
  else if (wasRefreshed || call.refreshed) {
    setPortalSessionCookie(response, call.session, request);
  }
  return response;
}
