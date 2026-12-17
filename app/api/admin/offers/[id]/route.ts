import { NextRequest, NextResponse } from "next/server";
import { requirePermissionApi } from "@/lib/auth";
import { handleOfferApiError, NO_STORE_HEADERS } from "@/lib/offers/api-helpers";
import { getOfferById } from "@/lib/offers/service";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermissionApi("certificates", "view");
    const { id } = await context.params;
    const offer = await getOfferById(id);
    if (!offer) {
      return NextResponse.json(
        { ok: false, error: "Offer not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json({ ok: true, offer }, { headers: NO_STORE_HEADERS });
  } catch (err) {
    return handleOfferApiError(err);
  }
}
