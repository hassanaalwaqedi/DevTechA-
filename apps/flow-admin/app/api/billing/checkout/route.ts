import { NextResponse } from "next/server";
import { BILLING_ADMIN_PERMISSIONS } from "@/lib/bff/authorization";
import {
  clearPortalSessionCookie,
  extractEdgeGeoHeaders,
  flowAuthedRequest,
  isValidPathId,
  resolvePortalSession,
  setPortalSessionCookie,
  verifyMutationOrigin,
  verifyOrgAdminAuthorization,
} from "@/lib/bff/client";
import { portalSecurityHeaders } from "@/lib/bff/config";

export const dynamic = "force-dynamic";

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

  let body: {
    organization_id?: unknown;
    billing_interval?: unknown;
    seats?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: { code: "invalid_json", message: "Invalid JSON payload." } },
      { status: 400, headers: portalSecurityHeaders() },
    );
  }

  const orgId =
    typeof body.organization_id === "string" ? body.organization_id.trim() : "";
  if (!isValidPathId(orgId)) {
    return NextResponse.json(
      { error: { code: "invalid_organization_id", message: "Valid organization_id is required." } },
      { status: 422, headers: portalSecurityHeaders() },
    );
  }

  const authz = await verifyOrgAdminAuthorization(
    session,
    orgId,
    BILLING_ADMIN_PERMISSIONS,
  );
  if (!authz.ok) {
    const res = NextResponse.json(
      { error: authz.error },
      { status: authz.status, headers: portalSecurityHeaders() },
    );
    if (authz.invalidated) clearPortalSessionCookie(res, request);
    else if (refreshed || authz.refreshed) setPortalSessionCookie(res, authz.session, request);
    return res;
  }

  const billingInterval =
    body.billing_interval === "monthly" ? "monthly" : "annual";
  const rawSeats = typeof body.seats === "number" ? Math.floor(body.seats) : 5;
  const seats = Math.max(1, Math.min(500, rawSeats));

  // Currency is NEVER forwarded from the browser; resolved strictly server-side from edge geo.
  const call = await flowAuthedRequest(authz.session, "/api/v1/billing/checkout", {
    method: "POST",
    body: {
      plan_code: "team",
      billing_interval: billingInterval,
      seats,
      organization_id: orgId,
    },
    extraHeaders: extractEdgeGeoHeaders(request),
  });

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
