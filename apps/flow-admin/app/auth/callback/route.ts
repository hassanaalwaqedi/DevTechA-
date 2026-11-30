import { NextResponse } from "next/server";
import {
  clearOAuthStateCookie,
  flowApiRequest,
  readCookieFromRequest,
  setPortalSessionCookie,
  type PortalSessionUser,
  type SealedOAuthState,
  type SealedPortalSession,
} from "@/lib/bff/client";
import {
  getPortalBaseUrl,
  PORTAL_OAUTH_STATE_COOKIE,
  portalSecurityHeaders,
} from "@/lib/bff/config";
import {
  constantTimeEquals,
  generateRandomToken,
  isValidPortalAccessToken,
  sanitizePortalReturnPath,
  unsealPayload,
} from "@/lib/bff/crypto";

export const dynamic = "force-dynamic";

function redirectWithHeaders(
  targetUrl: string,
  request: Request,
  clearState = true,
): NextResponse {
  const response = NextResponse.redirect(targetUrl, {
    status: 302,
    headers: portalSecurityHeaders(),
  });
  if (clearState) {
    clearOAuthStateCookie(response, request);
  }
  return response;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const portalBase = getPortalBaseUrl(request.url);
  const portalOrigin = new URL(portalBase).origin;
  const errorRedirect = (reason: string) =>
    redirectWithHeaders(
      `${portalBase}/access?auth_error=${encodeURIComponent(reason)}`,
      request,
    );

  const oauthError = url.searchParams.get("error");
  if (oauthError) {
    return errorRedirect("provider_denied");
  }

  const code = (url.searchParams.get("code") || "").trim();
  const state = (url.searchParams.get("state") || "").trim();
  if (!code || !state) {
    return errorRedirect("missing_callback_parameters");
  }

  const rawStateCookie = readCookieFromRequest(request, PORTAL_OAUTH_STATE_COOKIE);
  const sealedState = unsealPayload<SealedOAuthState>(rawStateCookie);
  if (
    !sealedState ||
    !sealedState.state ||
    !sealedState.code_verifier ||
    !constantTimeEquals(sealedState.state, state) ||
    Date.now() - sealedState.issued_at_ms > 10 * 60 * 1000
  ) {
    return errorRedirect("invalid_oauth_state");
  }

  const sessionFingerprint = generateRandomToken(24);
  const exchange = await flowApiRequest<{
    access_token: string;
    refresh_token: string;
    expires_in: number;
    user: PortalSessionUser;
  }>("/api/v1/auth/portal/session/exchange", {
    method: "POST",
    timeoutMs: 45000,
    body: {
      provider: "supabase",
      authorization_code: code,
      code_verifier: sealedState.code_verifier,
      redirect_uri: sealedState.redirect_uri,
      session_fingerprint: sessionFingerprint,
      client_label: "HIRZEXA Flow Admin Portal",
    },
  });

  if (
    !exchange.ok ||
    !exchange.data?.access_token ||
    !exchange.data?.refresh_token ||
    !isValidPortalAccessToken(exchange.data.access_token)
  ) {
    return errorRedirect(
      exchange.error?.code || "invalid_portal_token_audience",
    );
  }

  const session: SealedPortalSession = {
    access_token: exchange.data.access_token,
    refresh_token: exchange.data.refresh_token,
    session_fingerprint: sessionFingerprint,
    expires_at_ms: Date.now() + exchange.data.expires_in * 1000,
    user: exchange.data.user,
  };

  const safeReturn = sanitizePortalReturnPath(sealedState.return_to);
  const destination = new URL(safeReturn, portalOrigin).toString();
  const response = redirectWithHeaders(destination, request, true);
  setPortalSessionCookie(response, session, request);
  return response;
}
