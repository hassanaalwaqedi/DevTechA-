import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const CODE_RE = /^[A-Za-z0-9]{4,24}$/;

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ code: string }> },
): Promise<NextResponse> {
  const { code } = await context.params;
  const cleaned = (code || "").trim().toUpperCase();
  if (!CODE_RE.test(cleaned)) {
    return NextResponse.json(
      { code: "invalid_referral_code", message: "Invalid referral code." },
      { status: 400 },
    );
  }

  const apiOrigin = (
    process.env.HIRZEXA_FLOW_API_ORIGIN || "https://api.hirzexa.com"
  ).replace(/\/+$/, "");

  const upstream = `${apiOrigin}/r/${encodeURIComponent(cleaned)}/reserve`;

  try {
    const rawBody = await request.text();
    const res = await fetch(upstream, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: rawBody,
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });

    const data = await res.json().catch(() => ({
      message: "Unexpected response from invite service.",
    }));
    return NextResponse.json(data, {
      status: res.status,
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch {
    return NextResponse.json(
      {
        code: "upstream_unavailable",
        message: "Could not reach invite service right now. Please try again.",
      },
      { status: 502 },
    );
  }
}
