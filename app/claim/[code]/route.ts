import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const CODE_RE = /^[A-Za-z0-9_-]{4,48}$/;

const SECURITY_HEADERS: Record<string, string> = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "private, no-store, no-cache, max-age=0, must-revalidate",
  Pragma: "no-cache",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
};

function renderFallbackHtml(title: string, body: string): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title} — HIRZEXA Flow</title>
  <style>
    body { margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; background: #F4F2EE; color: #16171A; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    .card { max-width: 460px; width: 100%; background: #FFF; border: 1px solid #E8E5DE; border-radius: 16px; padding: 30px 26px; text-align: center; }
    h1 { margin: 0 0 10px; font-size: 20px; font-weight: 700; }
    p { margin: 0; font-size: 14px; line-height: 1.65; color: #52504C; }
  </style>
</head>
<body><main class="card"><h1>${title}</h1><p>${body}</p></main></body>
</html>`;
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ code: string }> },
): Promise<NextResponse> {
  const { code } = await context.params;
  const cleaned = (code || "").trim().toUpperCase();
  if (!CODE_RE.test(cleaned)) {
    return new NextResponse(
      renderFallbackHtml("Offer link not found", "Double-check the promotional link or contact support@hirzexa.com."),
      { status: 404, headers: SECURITY_HEADERS },
    );
  }

  const apiOrigin = (process.env.HIRZEXA_FLOW_API_ORIGIN || "https://api.hirzexa.com").replace(/\/+$/, "");
  const upstream = new URL(`${apiOrigin}/claim/${encodeURIComponent(cleaned)}`);
  const langParam = (request.nextUrl.searchParams.get("lang") || "").trim();
  if (langParam === "ar" || langParam === "en") {
    upstream.searchParams.set("lang", langParam);
  }

  const forwardHeaders: Record<string, string> = { Accept: "text/html" };
  const xff = request.headers.get("x-forwarded-for");
  if (xff) forwardHeaders["X-Forwarded-For"] = xff;
  const al = request.headers.get("accept-language");
  if (al) forwardHeaders["Accept-Language"] = al;

  try {
    const res = await fetch(upstream.toString(), {
      method: "GET",
      headers: forwardHeaders,
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
    });
    const html = await res.text();
    const statusCode = [200, 404, 429].includes(res.status) ? res.status : 502;
    return new NextResponse(html, { status: statusCode, headers: SECURITY_HEADERS });
  } catch {
    return new NextResponse(
      renderFallbackHtml("Temporarily unavailable", "Could not load this promotional offer right now. Please refresh in a moment."),
      { status: 502, headers: SECURITY_HEADERS },
    );
  }
}
