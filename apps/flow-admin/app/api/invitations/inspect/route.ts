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

  let body: { token?: unknown };
  try {
    body = (await request.json()) as { token?: unknown };
  } catch {
    return NextResponse.json(
      { error: { code: "invalid_json", message: "Invalid JSON payload." } },
      { status: 400, headers: portalSecurityHeaders() },
    );
  }

  const token = typeof body.token === "string" ? body.token.trim() : "";
  if (!token || token.length < 8 || token.length > 512) {
    return NextResponse.json(
      { error: { code: "invalid_token", message: "Invitation token is required." } },
      { status: 400, headers: portalSecurityHeaders() },
    );
  }

  const { session, refreshed, invalidated } = await resolvePortalSession(request);
  if (!session) {
    // Support future unauthenticated preview endpoint if/when exposed by Flow API without consuming the token.
    const publicPreview = await flowApiRequest("/api/v1/invitations/preview", {
      method: "POST",
      body: { token },
      timeoutMs: 8000,
    });
    if (publicPreview.ok && publicPreview.data) {
      const res = NextResponse.json(
        {
          authenticated: false,
          preview_available: true,
          preview: publicPreview.data,
        },
        { status: 200, headers: portalSecurityHeaders() },
      );
      if (invalidated) clearPortalSessionCookie(res, request);
      return res;
    }

    const res = NextResponse.json(
      {
        authenticated: false,
        preview_available: false,
        error: { code: "unauthenticated", message: "Flow sign-in is required to inspect this invitation." },
      },
      { status: 401, headers: portalSecurityHeaders() },
    );
    if (invalidated) clearPortalSessionCookie(res, request);
    return res;
  }

  const upstream = await flowApiRequest("/api/v1/invitations/inspect", {
    method: "POST",
    accessToken: session.access_token,
    body: { token },
  });

  const response = NextResponse.json(
    upstream.ok ? upstream.data : { error: upstream.error },
    { status: upstream.status, headers: portalSecurityHeaders() },
  );
  if (refreshed) setPortalSessionCookie(response, session, request);
  if (upstream.status === 401) clearPortalSessionCookie(response, request);
  return response;
}
