import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import {
  clearPortalSessionCookie,
  flowAuthedRequest,
  resolvePortalSession,
  setPortalSessionCookie,
  verifyMutationOrigin,
} from "@/lib/bff/client";
import { portalSecurityHeaders } from "@/lib/bff/config";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { session, refreshed, invalidated } = await resolvePortalSession(request);
  if (!session) {
    const res = NextResponse.json(
      { error: { code: "unauthenticated", message: "Flow sign-in is required." } },
      { status: 401, headers: portalSecurityHeaders() },
    );
    if (invalidated) clearPortalSessionCookie(res, request);
    return res;
  }

  const capCall = await flowAuthedRequest<Record<string, unknown>>(
    session,
    "/api/v1/organizations/capabilities",
  );
  const activeSession = capCall.session;
  let wasRefreshed = refreshed || capCall.refreshed;
  let wasInvalidated = capCall.invalidated;

  if (!capCall.result.ok) {
    const res = NextResponse.json(
      { error: capCall.result.error },
      { status: capCall.result.status, headers: portalSecurityHeaders() },
    );
    if (wasInvalidated) clearPortalSessionCookie(res, request);
    else if (wasRefreshed) setPortalSessionCookie(res, activeSession, request);
    return res;
  }

  const [orgsCall, myInvitesCall] = await Promise.all([
    flowAuthedRequest<{ items?: unknown[]; total?: number }>(
      activeSession,
      "/api/v1/organizations?limit=50&offset=0",
    ),
    flowAuthedRequest<{ items?: unknown[]; total?: number }>(
      activeSession,
      "/api/v1/invitations/mine?limit=50&offset=0",
    ),
  ]);

  wasRefreshed = wasRefreshed || orgsCall.refreshed || myInvitesCall.refreshed;
  wasInvalidated = wasInvalidated || orgsCall.invalidated || myInvitesCall.invalidated;

  if (!orgsCall.result.ok) {
    const res = NextResponse.json(
      { error: orgsCall.result.error },
      { status: orgsCall.result.status, headers: portalSecurityHeaders() },
    );
    if (wasInvalidated) clearPortalSessionCookie(res, request);
    else if (wasRefreshed) setPortalSessionCookie(res, orgsCall.session, request);
    return res;
  }

  const response = NextResponse.json(
    {
      capabilities: capCall.result.data,
      organizations: orgsCall.result.data?.items || [],
      total_organizations: orgsCall.result.data?.total || 0,
      my_invitations: myInvitesCall.result.ok
        ? myInvitesCall.result.data?.items || []
        : [],
    },
    { status: 200, headers: portalSecurityHeaders() },
  );
  if (wasInvalidated) clearPortalSessionCookie(response, request);
  else if (wasRefreshed) setPortalSessionCookie(response, orgsCall.session, request);
  return response;
}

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
    name?: unknown;
    slug?: unknown;
    billing_email?: unknown;
    default_locale?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: { code: "invalid_json", message: "Invalid JSON payload." } },
      { status: 400, headers: portalSecurityHeaders() },
    );
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (name.length < 2 || name.length > 120) {
    return NextResponse.json(
      {
        error: {
          code: "validation_error",
          message: "Organization name must be between 2 and 120 characters.",
        },
      },
      { status: 422, headers: portalSecurityHeaders() },
    );
  }

  const payload: Record<string, string> = { name };
  if (typeof body.slug === "string" && body.slug.trim()) {
    payload.slug = body.slug.trim().toLowerCase();
  }
  if (typeof body.billing_email === "string" && body.billing_email.trim()) {
    payload.billing_email = body.billing_email.trim().toLowerCase();
  }
  if (body.default_locale === "en" || body.default_locale === "ar") {
    payload.default_locale = body.default_locale;
  }

  const idempotencyKey =
    request.headers.get("idempotency-key")?.trim() || randomUUID();

  const call = await flowAuthedRequest(session, "/api/v1/organizations", {
    method: "POST",
    body: payload,
    idempotencyKey,
  });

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
