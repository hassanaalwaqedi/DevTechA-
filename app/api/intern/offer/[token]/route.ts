import { NextRequest, NextResponse } from "next/server";
import { NO_STORE_HEADERS } from "@/lib/offers/api-helpers";
import { getPublicOfferByToken } from "@/lib/offers/service";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const ip = getClientIp(request.headers);
  if (!checkRateLimit(`offer-view:${ip}`, 30, 60 * 1000)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please wait a minute and try again." },
      { status: 429, headers: { ...NO_STORE_HEADERS, "Retry-After": "60" } }
    );
  }

  const { token } = await context.params;
  const view = await getPublicOfferByToken(token);
  const status = view.state === "not_found" ? 404 : 200;

  return NextResponse.json(
    { ok: view.state !== "not_found", ...view },
    {
      status,
      headers: {
        ...NO_STORE_HEADERS,
        "X-Robots-Tag": "noindex, nofollow",
      },
    }
  );
}
