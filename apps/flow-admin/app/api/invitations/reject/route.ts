import { NextResponse } from "next/server";
import {
  clearInviteContinuationCookie,
  clearPortalSessionCookie,
  flowAuthedRequest,
  readInviteContinuationCookie,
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
    body = {};
  }

  const continuation = readInviteContinuationCookie(request);
  const bodyToken = typeof body.token === "string" ? body.token.trim() : "";
  const token = bodyToken || continuation?.token || "";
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

  const call = await flowAuthedRequest(session, "/api/v1/invitations/reject", {
    method: "POST",
    body: payload,
  });

  const response = NextResponse.json(
    call.result.ok ? call.result.data : { error: call.result.error },
    { status: call.result.status, headers: portalSecurityHeaders() },
  );
  if (call.result.ok || call.result.status === 409 || call.result.status === 404) {
    clearInviteContinuationCookie(response, request);
  }
  if (call.invalidated || call.result.status === 401) {
    clearPortalSessionCookie(response, request);
  } else if (refreshed || call.refreshed) {
    setPortalSessionCookie(response, call.session, request);
  }
  return response;
}
