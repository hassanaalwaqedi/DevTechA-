import { NextRequest, NextResponse } from "next/server";
import { handleOfferApiError, NO_STORE_HEADERS } from "@/lib/offers/api-helpers";
import { getPublicOfferByToken, signInternshipOfferByToken } from "@/lib/offers/service";
import { signOfferSchema } from "@/lib/offers/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const ip = getClientIp(request.headers);
  if (!checkRateLimit(`offer-sign:${ip}`, 15, 60 * 1000)) {
    return NextResponse.json(
      { ok: false, error: "Too many signing attempts. Please wait a minute." },
      { status: 429, headers: { ...NO_STORE_HEADERS, "Retry-After": "60" } }
    );
  }

  try {
    const { token } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = signOfferSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Please complete all required fields.",
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const userAgent = request.headers.get("user-agent") || "unknown";
    await signInternshipOfferByToken(token, parsed.data, { ip, userAgent });
    const updatedView = await getPublicOfferByToken(token);

    return NextResponse.json(
      { ok: true, ...updatedView },
      {
        status: 200,
        headers: {
          ...NO_STORE_HEADERS,
          "X-Robots-Tag": "noindex, nofollow",
        },
      }
    );
  } catch (err) {
    return handleOfferApiError(err);
  }
}
