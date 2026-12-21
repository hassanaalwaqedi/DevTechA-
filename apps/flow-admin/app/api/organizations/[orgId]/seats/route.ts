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

  const authz = await verifyOrgAdminAuthorization(session, orgId, ["seats:manage"]);
  if (!authz.ok) {
    const res = NextResponse.json(
      { error: authz.error },
      { status: authz.status, headers: portalSecurityHeaders() },
    );
    if (authz.invalidated) clearPortalSessionCookie(res, request);
    else if (refreshed || authz.refreshed) setPortalSessionCookie(res, authz.session, request);
    return res;
  }

  const call = await flowAuthedRequest(
    authz.session,
    `/api/v1/organizations/${encodeURIComponent(orgId)}/seats?limit=100&offset=0`,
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

export async function POST(
  request: Request,
  context: { params: Promise<{ orgId: string }> },
) {
  if (!verifyMutationOrigin(request)) {
    return NextResponse.json(
      { error: { code: "csrf_origin_mismatch", message: "Invalid request origin." } },
      { status: 403, headers: portalSecurityHeaders() },
    );
  }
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

  const authz = await verifyOrgAdminAuthorization(session, orgId, ["seats:manage"]);
  if (!authz.ok) {
    const res = NextResponse.json(
      { error: authz.error },
      { status: authz.status, headers: portalSecurityHeaders() },
    );
    if (authz.invalidated) clearPortalSessionCookie(res, request);
    else if (refreshed || authz.refreshed) setPortalSessionCookie(res, authz.session, request);
    return res;
  }

  let body: { action?: unknown; membership_id?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: { code: "invalid_json", message: "Invalid JSON payload." } },
      { status: 400, headers: portalSecurityHeaders() },
    );
  }
  const action = body.action === "assign" || body.action === "release" ? body.action : null;
  const membershipId =
    typeof body.membership_id === "string" ? body.membership_id.trim() : "";
  if (!action || !isValidPathId(membershipId)) {
    return NextResponse.json(
      { error: { code: "validation_error", message: "Specify assign or release and a valid membership_id." } },
      { status: 422, headers: portalSecurityHeaders() },
    );
  }

  const call = await flowAuthedRequest(
    authz.session,
    `/api/v1/organizations/${encodeURIComponent(orgId)}/seats/${action}`,
    { method: "POST", body: { membership_id: membershipId } },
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
