import { NextRequest, NextResponse } from "next/server";
import { requirePermissionApi } from "@/lib/auth";
import { handleCertificateApiError, NO_STORE_HEADERS } from "@/lib/certificates/api-helpers";
import { lookupInternCandidates } from "@/lib/certificates/lookup";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await requirePermissionApi("certificates", "create");
    const name = (request.nextUrl.searchParams.get("name") || "").trim();
    const selectedKey = request.nextUrl.searchParams.get("selectedCandidateKey") || null;
    if (name.length < 2) {
      return NextResponse.json(
        { ok: true, lookup: { query: name, status: "not_found", selected: null, candidates: [] } },
        { headers: NO_STORE_HEADERS }
      );
    }
    const lookup = await lookupInternCandidates(name, selectedKey);
    return NextResponse.json({ ok: true, lookup }, { headers: NO_STORE_HEADERS });
  } catch (err) {
    return handleCertificateApiError(err);
  }
}
