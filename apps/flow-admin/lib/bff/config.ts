/**
 * Server-side BFF configuration for HIRZEXA Flow Admin Portal (Contract v1.4.0).
 *
 * Strictly server-only. Never exposes FLOW_API_BASE_URL or session secrets to
 * browser JavaScript, and never touches corporate CRM/Supabase/Resend secrets.
 */

export const PORTAL_BASE_PATH = "/admin.flow";
export const PORTAL_TOKEN_AUDIENCE = "hirzexa-flow-portal";
export const PORTAL_SESSION_COOKIE = "hirzexa_flow_portal_sid";
export const PORTAL_OAUTH_STATE_COOKIE = "hirzexa_flow_oauth_state";
export const PORTAL_CSRF_COOKIE = "hirzexa_flow_csrf";
export const PORTAL_MEMBER_JOINED_COOKIE = "hirzexa_flow_member_joined";
export const PORTAL_INVITE_CONTINUATION_COOKIE = "hirzexa_flow_invite_ctx";
export const PORTAL_INVITE_CONTINUATION_PATH = "/admin.flow/api/invitations";
export const PORTAL_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days (matches refresh_token_ttl_days)
export const PORTAL_OAUTH_STATE_MAX_AGE_SECONDS = 600; // 10 minutes
export const PORTAL_MEMBER_JOINED_MAX_AGE_SECONDS = 900; // 15 minutes
export const PORTAL_INVITE_CONTINUATION_MAX_AGE_SECONDS = 600; // 10 minutes

const DEFAULT_STAGING_FLOW_API = "https://hirzexa-flow-api.onrender.com";

export function getFlowApiBaseUrl(): string {
  const raw = (process.env.FLOW_API_BASE_URL || DEFAULT_STAGING_FLOW_API).trim();
  const parsed = new URL(raw);
  const isLocalHost =
    parsed.hostname === "127.0.0.1" || parsed.hostname === "localhost";
  if (parsed.protocol !== "https:" && !(process.env.NODE_ENV !== "production" && isLocalHost)) {
    throw new Error("FLOW_API_BASE_URL must use HTTPS outside local development.");
  }
  return parsed.origin;
}

export function getPortalBaseUrl(requestUrl?: string): string {
  const configured = (process.env.FLOW_ADMIN_PORTAL_URL || "").trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  if (requestUrl) {
    const parsed = new URL(requestUrl);
    if (
      parsed.hostname === "localhost" ||
      parsed.hostname === "127.0.0.1"
    ) {
      return `${parsed.origin}${PORTAL_BASE_PATH}`;
    }
  }
  return `https://hirzexa.com${PORTAL_BASE_PATH}`;
}

export function shouldUseSecureCookie(request?: Request): boolean {
  if (process.env.NODE_ENV === "production") return true;
  if (!request) return false;
  const proto =
    request.headers.get("x-forwarded-proto") ||
    new URL(request.url).protocol.replace(":", "");
  return proto === "https";
}

export function portalSecurityHeaders(): Record<string, string> {
  return {
    "Cache-Control": "private, no-store, no-cache, max-age=0, must-revalidate",
    Pragma: "no-cache",
    "Referrer-Policy": "no-referrer",
    "X-Robots-Tag": "noindex, nofollow, noarchive",
  };
}
