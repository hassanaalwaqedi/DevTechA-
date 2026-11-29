import { NextResponse } from "next/server";
import {
  flowApiRequest,
  type PortalAuthConfig,
  type SealedOAuthState,
} from "@/lib/bff/client";
import {
  getPortalBaseUrl,
  PORTAL_BASE_PATH,
  PORTAL_OAUTH_STATE_COOKIE,
  PORTAL_OAUTH_STATE_MAX_AGE_SECONDS,
  portalSecurityHeaders,
  shouldUseSecureCookie,
} from "@/lib/bff/config";
import {
  generatePkcePair,
  generateRandomToken,
  sanitizePortalReturnPath,
  sealPayload,
} from "@/lib/bff/crypto";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const portalBase = getPortalBaseUrl(request.url);
  const returnTo = sanitizePortalReturnPath(url.searchParams.get("returnTo"));

  const configResult = await flowApiRequest<PortalAuthConfig>(
    "/api/v1/auth/portal/config",
  );
  const config = configResult.data;
  const authorizeBase = config?.supabase_google_authorize_url;
  if (!configResult.ok || !config || !authorizeBase) {
    return NextResponse.redirect(
      `${portalBase}/access?auth_error=portal_auth_unavailable`,
      { status: 302, headers: portalSecurityHeaders() },
    );
  }

  const candidateRedirectUri = `${portalBase}/auth/callback`;
  const redirectUri = config.allowed_portal_redirect_uris.includes(
    candidateRedirectUri,
  )
    ? candidateRedirectUri
    : config.allowed_portal_redirect_uris[0] || candidateRedirectUri;

  const { codeVerifier, codeChallenge } = generatePkcePair();
  const state = generateRandomToken(24);
  const nonce = generateRandomToken(16);

  const authorizeUrl = new URL(authorizeBase);
  authorizeUrl.searchParams.set("redirect_to", redirectUri);
  authorizeUrl.searchParams.set("redirect_uri", redirectUri);
  authorizeUrl.searchParams.set("code_challenge", codeChallenge);
  authorizeUrl.searchParams.set("code_challenge_method", "S256");
  authorizeUrl.searchParams.set("state", state);

  const preAuth: SealedOAuthState = {
    state,
    nonce,
    code_verifier: codeVerifier,
    redirect_uri: redirectUri,
    return_to: returnTo,
    issued_at_ms: Date.now(),
  };

  const response = NextResponse.redirect(authorizeUrl.toString(), {
    status: 302,
    headers: portalSecurityHeaders(),
  });
  response.cookies.set({
    name: PORTAL_OAUTH_STATE_COOKIE,
    value: sealPayload(preAuth),
    httpOnly: true,
    secure: shouldUseSecureCookie(request),
    sameSite: "lax",
    path: PORTAL_BASE_PATH,
    maxAge: PORTAL_OAUTH_STATE_MAX_AGE_SECONDS,
  });
  return response;
}
