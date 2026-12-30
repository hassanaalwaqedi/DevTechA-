import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const CODE_RE = /^[A-Za-z0-9_-]{4,48}$/;

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ code: string }> },
): Promise<NextResponse> {
  const { code } = await context.params;
  const cleaned = (code || "").trim().toUpperCase();
  if (!CODE_RE.test(cleaned)) {
    return NextResponse.json(
      { state: "invalid", message: "Invalid promotional code." },
      { status: 400 },
    );
  }

  const apiOrigin = (process.env.HIRZEXA_FLOW_API_ORIGIN || "https://api.hirzexa.com").replace(/\/+$/, "");
  const upstream = `${apiOrigin}/claim/${encodeURIComponent(cleaned)}/action`;

  const forwardHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  const xff = request.headers.get("x-forwarded-for");
  if (xff) forwardHeaders["X-Forwarded-For"] = xff;

  try {
    const rawBody = await request.text();
    const res = await fetch(upstream, {
      method: "POST",
      headers: forwardHeaders,
      body: rawBody,
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    const data = await res.json().catch(() => ({
      message: "Unexpected response from claim service.",
    }));
    return NextResponse.json(data, {
      status: res.status,
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch {
    return NextResponse.json(
      { code: "upstream_unavailable", message: "Could not reach the claim service right now. Please try again." },
      { status: 502 },
    );
  }
}
