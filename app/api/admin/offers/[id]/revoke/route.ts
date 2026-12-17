import { NextRequest, NextResponse } from "next/server";
import { requirePermissionApi } from "@/lib/auth";
import { handleOfferApiError, NO_STORE_HEADERS } from "@/lib/offers/api-helpers";
import { revokeInternshipOffer } from "@/lib/offers/service";
import { revokeOfferSchema } from "@/lib/offers/validation";

export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { actor } = await requirePermissionApi("certificates", "manage");
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = revokeOfferSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid reason." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    const offer = await revokeInternshipOffer(actor, id, parsed.data.reason);
    return NextResponse.json({ ok: true, offer }, { headers: NO_STORE_HEADERS });
  } catch (err) {
    return handleOfferApiError(err);
  }
}
