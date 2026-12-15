import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const CODE_RE = /^[A-Za-z0-9]{4,24}$/;
const INVITE_RE = /^[A-Za-z0-9_-]{8,64}$/;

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
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background: #FAF9F6;
      color: #171717;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    .card {
      max-width: 460px;
      width: 100%;
      background: #FFFFFF;
      border: 1px solid #EAE6DD;
      border-radius: 16px;
      padding: 32px 28px;
      text-align: center;
    }
    h1 { margin: 0 0 10px; font-size: 19px; font-weight: 700; }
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
  context: { params: Promise<{ code: string }> },
): Promise<NextResponse> {
  const { code } = await context.params;
  const cleaned = (code || "").trim().toUpperCase();
  if (!CODE_RE.test(cleaned)) {
    return new NextResponse(
      renderFallbackHtml(
        "Invite link not found",
        "Double-check the invite link or ask your friend to share a fresh link from HIRZEXA Flow.",
      ),
      { status: 404, headers: SECURITY_HEADERS },
    );
  }

  const apiOrigin = (
    process.env.HIRZEXA_FLOW_API_ORIGIN || "https://api.hirzexa.com"
  ).replace(/\/+$/, "");

  const upstream = new URL(`${apiOrigin}/r/${encodeURIComponent(cleaned)}`);
  const inviteParam = (request.nextUrl.searchParams.get("invite") || "").trim();
  if (INVITE_RE.test(inviteParam)) {
    upstream.searchParams.set("invite", inviteParam);
  }
  const langParam = (request.nextUrl.searchParams.get("lang") || "").trim();
  if (langParam === "ar" || langParam === "en") {
    upstream.searchParams.set("lang", langParam);
  }

  try {
    const res = await fetch(upstream.toString(), {
      method: "GET",
      headers: { Accept: "text/html" },
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
    });

    const contentType = res.headers.get("content-type") || "";
    if (!contentType.toLowerCase().includes("text/html")) {
      return new NextResponse(
        renderFallbackHtml(
          "Invite temporarily unavailable",
          "Could not load this HIRZEXA Flow invite right now. Please refresh in a moment.",
        ),
        { status: 502, headers: SECURITY_HEADERS },
      );
    }

    const html = await res.text();
    const statusCode = [200, 404].includes(res.status) ? res.status : 502;
    return new NextResponse(html, {
      status: statusCode,
      headers: SECURITY_HEADERS,
    });
  } catch {
    return new NextResponse(
      renderFallbackHtml(
        "Invite temporarily unavailable",
        "The server is waking up or temporarily unreachable. Please refresh in a moment.",
      ),
      { status: 502, headers: SECURITY_HEADERS },
    );
  }
}
