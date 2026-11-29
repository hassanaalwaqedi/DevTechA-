import { NextResponse } from "next/server";
import {
  clearPortalSessionCookie,
  flowAuthedRequest,
  isValidPathId,
  resolvePortalSession,
  setPortalSessionCookie,
  verifyMutationOrigin,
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

  const call = await flowAuthedRequest(
    session,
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
  else if (refreshed || call.refreshed) {
    setPortalSessionCookie(response, call.session, request);
  }
  return response;
}
