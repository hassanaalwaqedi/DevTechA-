import { NextRequest, NextResponse } from "next/server";
import { requirePermissionApi } from "@/lib/auth";
import { isResendConfigured } from "@/lib/email/transactional";
import { handleOfferApiError, NO_STORE_HEADERS } from "@/lib/offers/api-helpers";
import { createInternshipOffer, listInternshipOffers } from "@/lib/offers/service";
import { createOfferSchema } from "@/lib/offers/validation";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await requirePermissionApi("certificates", "view");
    const sp = request.nextUrl.searchParams;
    const data = await listInternshipOffers({
      status: sp.get("status") || "all",
      search: sp.get("search") || "",
    });
    return NextResponse.json(
      {
        ok: true,
        ...data,
        resendConfigured: isResendConfigured(),
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    return handleOfferApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const { actor } = await requirePermissionApi("certificates", "create");
    const body = await request.json().catch(() => null);
    const parsed = createOfferSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid internship offer input.",
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const created = await createInternshipOffer(actor, parsed.data);
    return NextResponse.json(
      {
        ok: true,
        ...created,
        resendConfigured: isResendConfigured(),
      },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    return handleOfferApiError(err);
  }
}
