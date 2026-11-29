import { NextResponse } from "next/server";
import {
  clearPortalSessionCookie,
  flowApiRequest,
  resolvePortalSession,
  setPortalSessionCookie,
  verifyMutationOrigin,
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

  let body: { token?: unknown; invitation_id?: unknown };
  try {
    body = (await request.json()) as { token?: unknown; invitation_id?: unknown };
  } catch {
    return NextResponse.json(
      { error: { code: "invalid_json", message: "Invalid JSON payload." } },
      { status: 400, headers: portalSecurityHeaders() },
    );
  }

  const token = typeof body.token === "string" ? body.token.trim() : "";
  const invitationId =
    typeof body.invitation_id === "string" ? body.invitation_id.trim() : "";
  if (!token && !invitationId) {
    return NextResponse.json(
      { error: { code: "invalid_request", message: "Invitation token or ID is required." } },
      { status: 400, headers: portalSecurityHeaders() },
    );
  }

  const payload: Record<string, string> = {};
  if (token) payload.token = token;
  if (invitationId) payload.invitation_id = invitationId;

  const upstream = await flowApiRequest("/api/v1/invitations/accept", {
    method: "POST",
    accessToken: session.access_token,
    body: payload,
  });

  const response = NextResponse.json(
    upstream.ok ? upstream.data : { error: upstream.error },
    { status: upstream.status, headers: portalSecurityHeaders() },
  );
  if (refreshed) setPortalSessionCookie(response, session, request);
  if (upstream.status === 401) clearPortalSessionCookie(response, request);
  return response;
}
