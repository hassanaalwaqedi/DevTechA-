import { NextRequest, NextResponse } from "next/server";
import { refreshSupabaseSession } from "@/lib/supabase/middleware";

export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/admin")) return refreshSupabaseSession(request);
  const requested = request.nextUrl.searchParams.get("lang");
  const locale = requested === "ar" || requested === "en" ? requested : request.cookies.get("devtech_locale")?.value === "ar" ? "ar" : "en";
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-flow-locale", locale);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  if (requested === "en" || requested === "ar") response.cookies.set("devtech_locale", locale, { path: "/", sameSite: "lax", maxAge: 31536000 });
  return response;
}

export const config = { matcher: ["/((?!api|_next|images|brand|videos|.*\\..*).*)"] };
