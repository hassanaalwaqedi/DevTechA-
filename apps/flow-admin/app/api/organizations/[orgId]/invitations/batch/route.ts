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

  let body: {
    emails?: unknown;
    role?: unknown;
    locale?: unknown;
    department_id?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: { code: "invalid_json", message: "Invalid JSON payload." } },
      { status: 400, headers: portalSecurityHeaders() },
    );
  }

  const emails = Array.isArray(body.emails)
    ? body.emails
        .filter((e): e is string => typeof e === "string")
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean)
    : [];
  const role = typeof body.role === "string" ? body.role.trim() : "";

  if (emails.length === 0 || emails.length > 50) {
    return NextResponse.json(
      {
        error: {
          code: "validation_error",
          message: "Provide between 1 and 50 recipient email addresses.",
        },
      },
      { status: 422, headers: portalSecurityHeaders() },
    );
  }
  if (!role) {
    return NextResponse.json(
      {
        error: {
          code: "validation_error",
          message: "An authoritative organization role must be selected.",
        },
      },
      { status: 422, headers: portalSecurityHeaders() },
    );
  }

  const payload: Record<string, unknown> = { emails, role };
  if (body.locale === "en" || body.locale === "ar") {
    payload.locale = body.locale;
  }
  if (typeof body.department_id === "string" && isValidPathId(body.department_id)) {
    payload.department_id = body.department_id;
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

  if (!authz.rolesInfo.invitable_roles.includes(role)) {
    return NextResponse.json(
      {
        error: {
          code: "role_hierarchy_violation",
          message: "Your organization role cannot invite users with the requested role.",
        },
      },
      { status: 403, headers: portalSecurityHeaders() },
    );
  }

  // Flow backend owns Resend delivery & two-phase outbox persistence.
  const call = await flowAuthedRequest(
    authz.session,
    `/api/v1/organizations/${encodeURIComponent(orgId)}/invitations/batch`,
    {
      method: "POST",
      body: payload,
      timeoutMs: 30000,
    },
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
