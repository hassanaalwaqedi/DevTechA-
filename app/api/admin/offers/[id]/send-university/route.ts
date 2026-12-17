import { NextRequest, NextResponse } from "next/server";
import { requirePermissionApi } from "@/lib/auth";
import { handleOfferApiError, NO_STORE_HEADERS } from "@/lib/offers/api-helpers";
import { sendUniversityConfirmationEmail } from "@/lib/offers/service";

export const dynamic = "force-dynamic";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { actor } = await requirePermissionApi("certificates", "create");
    const { id } = await context.params;
    const offer = await sendUniversityConfirmationEmail(actor, id);
    return NextResponse.json({ ok: true, offer }, { headers: NO_STORE_HEADERS });
  } catch (err) {
    return handleOfferApiError(err);
  }
}
