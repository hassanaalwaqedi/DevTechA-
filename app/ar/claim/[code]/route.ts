import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const CODE_RE = /^[A-Za-z0-9_-]{4,48}$/;

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ code: string }> },
): Promise<NextResponse> {
  const { code } = await context.params;
  const cleaned = (code || "").trim().toUpperCase();
  if (!CODE_RE.test(cleaned)) {
    return NextResponse.redirect(new URL("/claim/INVALID?lang=ar", request.url), 302);
  }
  return NextResponse.redirect(new URL(`/claim/${encodeURIComponent(cleaned)}?lang=ar`, request.url), 302);
}
