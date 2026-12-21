import { NextResponse } from "next/server";
import {
  clearPortalSessionCookie,
  flowAuthedRawRequest,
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

  const authz = await verifyOrgAdminAuthorization(session, orgId, ["usage:read_org"]);
  if (!authz.ok) {
    const res = NextResponse.json(
      { error: authz.error },
      { status: authz.status, headers: portalSecurityHeaders() },
    );
    if (authz.invalidated) clearPortalSessionCookie(res, request);
    else if (refreshed || authz.refreshed) setPortalSessionCookie(res, authz.session, request);
    return res;
  }

  const url = new URL(request.url);
  const qs = new URLSearchParams();
  for (const key of ["from_utc", "to_utc", "department_id"]) {
    const val = url.searchParams.get(key)?.trim();
    if (val) qs.set(key, val);
  }
  const queryStr = qs.toString() ? `?${qs.toString()}` : "";

  const call = await flowAuthedRawRequest(
    authz.session,
    `/api/v1/organizations/${encodeURIComponent(orgId)}/usage/export${queryStr}`,
  );

  if (!call.result.ok || !call.result.body) {
    const res = NextResponse.json(
      { error: call.result.error || { code: "export_failed", message: "Export failed." } },
      { status: call.result.status, headers: portalSecurityHeaders() },
    );
    if (call.invalidated) clearPortalSessionCookie(res, request);
    else if (refreshed || authz.refreshed || call.refreshed) {
      setPortalSessionCookie(res, call.session, request);
    }
    return res;
  }

  const headers: Record<string, string> = {
    ...portalSecurityHeaders(),
    "Content-Type": call.result.contentType || "text/csv; charset=utf-8",
    "Content-Disposition":
      call.result.contentDisposition || 'attachment; filename="hirzexa-usage.csv"',
  };
  const response = new NextResponse(call.result.body, {
    status: 200,
    headers,
  });
  if (call.invalidated) clearPortalSessionCookie(response, request);
  else if (refreshed || authz.refreshed || call.refreshed) {
    setPortalSessionCookie(response, call.session, request);
  }
  return response;
}
