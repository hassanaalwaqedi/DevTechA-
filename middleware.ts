import { NextRequest, NextResponse } from "next/server";
import { refreshSupabaseSession } from "@/lib/supabase/middleware";
import { isCorporateAdminPath, isFlowAdminPath } from "@/lib/admin-route-boundary";

export function middleware(request: NextRequest) {
  if (isFlowAdminPath(request.nextUrl.pathname)) {
    // W1 is local-only. No customer deployment is activated by this patch.
    if (process.env.NODE_ENV === "production") return new NextResponse(null, { status: 404, headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" } });
    const headers = new Headers(request.headers);
    // The isolated W1 shell receives presentation preferences only, never corporate credentials.
    const allowed = new Set(["hirzexa_flow_locale", "hirzexa_flow_theme"]);
    headers.set("cookie", request.cookies.getAll().filter(c => allowed.has(c.name) && /^[a-z]+$/.test(c.value)).map(c => `${c.name}=${c.value}`).join("; "));
    headers.delete("authorization");
    return NextResponse.next({ request: { headers } });
  }
  if (isCorporateAdminPath(request.nextUrl.pathname)) return refreshSupabaseSession(request);
  const requested = request.nextUrl.searchParams.get("lang");
  const locale = requested === "ar" || requested === "en" ? requested : request.cookies.get("devtech_locale")?.value === "ar" ? "ar" : "en";
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-flow-locale", locale);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  if (requested === "en" || requested === "ar") response.cookies.set("devtech_locale", locale, { path: "/", sameSite: "lax", maxAge: 31536000 });
  return response;
}

export const config = { matcher: ["/admin.flow/:path*", "/((?!api|_next|images|brand|videos|.*\\..*).*)"] };
