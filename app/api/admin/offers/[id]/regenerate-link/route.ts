import { NextRequest, NextResponse } from "next/server";
import { requirePermissionApi } from "@/lib/auth";
import { handleOfferApiError, NO_STORE_HEADERS } from "@/lib/offers/api-helpers";
import { regenerateOfferSigningLink } from "@/lib/offers/service";

export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { actor } = await requirePermissionApi("certificates", "create");
    const { id } = await context.params;
    const body = (await request.json().catch(() => ({}))) as { sendEmail?: boolean };
    const result = await regenerateOfferSigningLink(actor, id, {
      sendEmail: Boolean(body?.sendEmail),
    });
    return NextResponse.json({ ok: true, ...result }, { headers: NO_STORE_HEADERS });
  } catch (err) {
    return handleOfferApiError(err);
  }
}
