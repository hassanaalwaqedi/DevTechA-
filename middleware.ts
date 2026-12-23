import { NextRequest, NextResponse } from "next/server";
import { refreshSupabaseSession } from "@/lib/supabase/middleware";
import { isCorporateAdminPath, isFlowAdminPath } from "@/lib/admin-route-boundary";

export function middleware(request: NextRequest) {
  if (isFlowAdminPath(request.nextUrl.pathname)) {
    const headers = new Headers(request.headers);
    // Strict cookie isolation: forward only Flow portal preference & BFF session cookies.
    // Corporate Supabase/CRM cookies and Authorization headers are always stripped.
    const prefCookies = new Set(["hirzexa_flow_locale", "hirzexa_flow_theme"]);
    const bffCookies = new Set([
      "hirzexa_flow_portal_sid",
      "hirzexa_flow_oauth_state",
      "hirzexa_flow_csrf",
      "hirzexa_flow_member_joined",
      "hirzexa_flow_invite_ctx",
    ]);
    const forwardedCookies = request.cookies
      .getAll()
      .filter((c) => {
        if (prefCookies.has(c.name)) return /^[a-z]+$/.test(c.value);
        if (bffCookies.has(c.name)) {
          return c.value.length <= 4096 && /^[A-Za-z0-9._~-]+$/.test(c.value);
        }
        return false;
      })
      .map((c) => `${c.name}=${c.value}`)
      .join("; ");
    if (forwardedCookies) headers.set("cookie", forwardedCookies);
    else headers.delete("cookie");
    headers.delete("authorization");
    return NextResponse.next({ request: { headers } });
  }
  if (isCorporateAdminPath(request.nextUrl.pathname)) return refreshSupabaseSession(request);

  const pathname = request.nextUrl.pathname;
  const isArabicPrefix = pathname === "/ar" || pathname.startsWith("/ar/");
  if (isArabicPrefix) {
    const strippedPath = pathname === "/ar" ? "/" : pathname.slice(3);
    if (!isFlowAdminPath(strippedPath) && !isCorporateAdminPath(strippedPath) && !strippedPath.startsWith("/api/") && !strippedPath.startsWith("/intern/")) {
      const requestHeaders = new Headers(request.headers);
      requestHeaders.set("x-flow-locale", "ar");
      const rewriteUrl = new URL(strippedPath, request.url);
      request.nextUrl.searchParams.forEach((val, key) => rewriteUrl.searchParams.set(key, val));
      rewriteUrl.searchParams.set("lang", "ar");
      const response = NextResponse.rewrite(rewriteUrl, { request: { headers: requestHeaders } });
      response.cookies.set("devtech_locale", "ar", { path: "/", sameSite: "lax", maxAge: 31536000 });
      return response;
    }
  }

  const requested = request.nextUrl.searchParams.get("lang");
  const locale = requested === "ar" || requested === "en" ? requested : request.cookies.get("devtech_locale")?.value === "ar" ? "ar" : "en";
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-flow-locale", locale);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  if (requested === "en" || requested === "ar") response.cookies.set("devtech_locale", locale, { path: "/", sameSite: "lax", maxAge: 31536000 });
  return response;
}

export const config = {
  matcher: [
    "/admin.flow",
    "/admin.flow/:path*",
    "/((?!api|_next|images|brand|videos|.*\\..*).*)",
  ],
};
