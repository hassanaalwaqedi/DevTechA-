import { NextRequest, NextResponse } from "next/server";
import { requirePermissionApi } from "@/lib/auth";
import { recordAuditLog } from "@/lib/intelligence/audit";
import { handleOfferApiError, NO_STORE_HEADERS } from "@/lib/offers/api-helpers";
import { getOfferById, getOfferPdfBytes } from "@/lib/offers/service";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { actor } = await requirePermissionApi("certificates", "view");
    const { id } = await context.params;
    const rawKind = request.nextUrl.searchParams.get("kind") || "offer";
    const kind =
      rawKind === "signed" || rawKind === "university" ? rawKind : ("offer" as const);

    const offer = await getOfferById(id);
    if (!offer) {
      return NextResponse.json(
        { ok: false, error: "Offer not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    const pdfBuffer = await getOfferPdfBytes(offer, kind);
    const suffix =
      kind === "signed"
        ? "Signed-Agreement"
        : kind === "university"
        ? "University-Confirmation"
        : "Offer";

    await recordAuditLog({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.roleKey,
      module: "offers",
      action: "download_pdf",
      entityType: "internship_offer",
      entityId: offer.offerNumber,
      outcome: "allowed",
      summary: `Downloaded ${suffix} PDF for ${offer.offerNumber}.`,
    });

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        ...NO_STORE_HEADERS,
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${offer.offerNumber}-${suffix}.pdf"`,
      },
    });
  } catch (err) {
    return handleOfferApiError(err);
  }
}
