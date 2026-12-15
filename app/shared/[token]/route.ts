import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const TOKEN_RE = /^[A-Za-z0-9_-]{8,128}$/;

const SECURITY_HEADERS: Record<string, string> = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "private, no-store, no-cache, max-age=0, must-revalidate",
  Pragma: "no-cache",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
};

function renderFallbackHtml(title: string, body: string): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow, noarchive" />
  <title>${title} — HIRZEXA Flow</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background: #FAF9F6;
      color: #191919;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    .card {
      max-width: 460px;
      width: 100%;
      background: #FFFFFF;
      border: 1px solid #E8E6E1;
      border-radius: 14px;
      padding: 28px 26px;
      text-align: center;
    }
    h1 { margin: 0 0 10px; font-size: 18px; font-weight: 600; }
    p { margin: 0; font-size: 14px; line-height: 1.6; color: #52504C; }
  </style>
</head>
<body>
  <main class="card">
    <h1>${title}</h1>
    <p>${body}</p>
  </main>
</body>
</html>`;
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ token: string }> },
): Promise<NextResponse> {
  const { token } = await context.params;
  const cleaned = (token || "").trim();
  if (!TOKEN_RE.test(cleaned)) {
    return new NextResponse(
      renderFallbackHtml(
        "Shared note not found",
        "This link is invalid or no longer available.",
      ),
      { status: 404, headers: SECURITY_HEADERS },
    );
  }

  const apiOrigin = (
    process.env.HIRZEXA_FLOW_API_ORIGIN || "https://api.hirzexa.com"
  ).replace(/\/+$/, "");

  const upstream = new URL(`${apiOrigin}/shared/${encodeURIComponent(cleaned)}`);
  const printParam = request.nextUrl.searchParams.get("print");
  if (printParam === "1") {
    upstream.searchParams.set("print", "1");
  }
  const langParam = request.nextUrl.searchParams.get("lang");
  if (langParam === "ar" || langParam === "en") {
    upstream.searchParams.set("lang", langParam);
  }

  try {
    const res = await fetch(upstream.toString(), {
      method: "GET",
      headers: {
        Accept: "text/html",
      },
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
    });

    const contentType = res.headers.get("content-type") || "";
    if (!contentType.toLowerCase().includes("text/html")) {
      return new NextResponse(
        renderFallbackHtml(
          "Shared note unavailable",
          "Could not load this shared note right now. Please try again shortly.",
        ),
        { status: 502, headers: SECURITY_HEADERS },
      );
    }

    const html = await res.text();
    const statusCode = [200, 403, 404].includes(res.status) ? res.status : 502;
    return new NextResponse(html, {
      status: statusCode,
      headers: SECURITY_HEADERS,
    });
  } catch {
    return new NextResponse(
      renderFallbackHtml(
        "Shared note temporarily unavailable",
        "The server is waking up or temporarily unreachable. Please refresh in a moment.",
      ),
      { status: 502, headers: SECURITY_HEADERS },
    );
  }
}
