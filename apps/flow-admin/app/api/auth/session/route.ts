import { NextResponse } from "next/server";
import {
  clearPortalSessionCookie,
  flowApiRequest,
  resolvePortalSession,
  setPortalSessionCookie,
  type PortalAuthConfig,
} from "@/lib/bff/client";
import { portalSecurityHeaders } from "@/lib/bff/config";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const [{ session, refreshed, invalidated }, configResult] = await Promise.all([
    resolvePortalSession(request),
    flowApiRequest<PortalAuthConfig>("/api/v1/auth/portal/config", {
      timeoutMs: 8000,
    }),
  ]);

  const response = NextResponse.json(
    {
      authenticated: Boolean(session),
      user: session
        ? {
            id: session.user.id,
            email: session.user.email,
            display_name: session.user.display_name,
            avatar_url: session.user.avatar_url || null,
          }
        : null,
      portal_config: configResult.ok && configResult.data
        ? {
            environment: configResult.data.environment,
            teams_enabled: configResult.data.teams_enabled,
            auth_provider_mode: configResult.data.auth_provider_mode,
            token_audience: configResult.data.token_audience,
            supabase_email_auth_enabled: Boolean(
              configResult.data.supabase_email_auth_enabled,
            ),
            supabase_email_otp_enabled: Boolean(
              configResult.data.supabase_email_otp_enabled,
            ),
            supabase_magic_link_enabled: Boolean(
              configResult.data.supabase_magic_link_enabled,
            ),
            magic_link_ui_enabled: Boolean(
              configResult.data.supabase_magic_link_enabled &&
                process.env.FLOW_PORTAL_MAGIC_LINK_VERIFIED === "true",
            ),
          }
        : null,
    },
    { status: 200, headers: portalSecurityHeaders() },
  );

  if (refreshed && session) {
    setPortalSessionCookie(response, session, request);
  } else if (invalidated) {
    clearPortalSessionCookie(response, request);
  }

  return response;
}
