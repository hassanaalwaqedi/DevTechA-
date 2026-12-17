import { NextRequest, NextResponse } from "next/server";
import { handleOfferApiError, NO_STORE_HEADERS } from "@/lib/offers/api-helpers";
import { getPublicOfferByTokenAndPdf } from "@/lib/offers/service";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const ip = getClientIp(request.headers);
  if (!checkRateLimit(`offer-pdf:${ip}`, 30, 60 * 1000)) {
    return NextResponse.json(
      { ok: false, error: "Too many PDF downloads. Please try again shortly." },
      { status: 429, headers: { ...NO_STORE_HEADERS, "Retry-After": "60" } }
    );
  }

  try {
    const { token } = await context.params;
    const rawKind = request.nextUrl.searchParams.get("kind") || "signed";
    const kind =
      rawKind === "offer" || rawKind === "university" ? rawKind : ("signed" as const);

    const { offer, pdfBytes } = await getPublicOfferByTokenAndPdf(token, kind);
    const suffix =
      kind === "signed"
        ? "Signed-Agreement"
        : kind === "university"
        ? "University-Confirmation"
        : "Offer";

    return new NextResponse(new Uint8Array(pdfBytes), {
      status: 200,
      headers: {
        ...NO_STORE_HEADERS,
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${offer.offerNumber}-${suffix}.pdf"`,
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  } catch (err) {
    return handleOfferApiError(err);
  }
}
