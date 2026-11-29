import { NextResponse } from "next/server";
import {
  clearMemberJoinedCookie,
  clearPortalSessionCookie,
  flowApiRequest,
  resolvePortalSession,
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

  const { session } = await resolvePortalSession(request);
  if (session?.access_token) {
    const portalLogout = await flowApiRequest(
      "/api/v1/auth/portal/session/logout",
      {
        method: "POST",
        accessToken: session.access_token,
      },
    );
    // Email-authenticated sessions may hold client audience; revoke via standard logout fallback.
    if (portalLogout.status === 403) {
      await flowApiRequest("/api/v1/auth/logout", {
        method: "POST",
        accessToken: session.access_token,
      });
    }
  }

  const response = NextResponse.json(
    { logged_out: true },
    { status: 200, headers: portalSecurityHeaders() },
  );
  clearPortalSessionCookie(response, request);
  clearMemberJoinedCookie(response, request);
  return response;
}
