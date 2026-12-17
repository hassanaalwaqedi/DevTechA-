import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { verifyCertificatePublic } from "@/lib/certificates/service";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ certificateId: string }> }
) {
  const ip = getClientIp(request.headers);
  // Anti-enumeration rate limit: max 30 verification lookups per minute per IP
  if (!checkRateLimit(`cert-verify:${ip}`, 30, 60 * 1000)) {
    return NextResponse.json(
      { ok: false, error: "Too many verification requests. Please try again in a minute." },
      { status: 429, headers: { "Retry-After": "60", "Cache-Control": "no-store" } }
    );
  }

  const { certificateId } = await context.params;
  const result = await verifyCertificatePublic(certificateId);
  const status = result.state === "NOT_FOUND" ? 404 : 200;

  return NextResponse.json(
    { ok: result.state !== "NOT_FOUND", ...result },
    {
      status,
      headers: {
        "Cache-Control": "no-store, max-age=0",
        "X-Robots-Tag": "noindex, nofollow",
      },
    }
  );
}
