import { NextRequest, NextResponse } from "next/server";
import { requirePermissionApi } from "@/lib/auth";
import { handleCertificateApiError, NO_STORE_HEADERS } from "@/lib/certificates/api-helpers";
import { issueCertificate } from "@/lib/certificates/service";
import { issueCertificateSchema } from "@/lib/certificates/validation";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const { actor } = await requirePermissionApi("certificates", "create");
    const body = await request.json().catch(() => null);
    const parsed = issueCertificateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid certificate issuance payload.",
          issues: parsed.error.issues,
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const certificate = await issueCertificate(actor, {
      internFullName: parsed.data.internFullName,
      startDate: parsed.data.startDate,
      endDate: parsed.data.endDate,
      selectedCandidateKey: parsed.data.selectedCandidateKey,
      certificateType: parsed.data.certificateType,
      manualRecommendationApproved: parsed.data.manualRecommendationApproved,
      confirmedPreview: parsed.data.confirmedPreview,
      sendEmail: parsed.data.sendEmail,
    });

    return NextResponse.json({ ok: true, certificate }, { status: 201, headers: NO_STORE_HEADERS });
  } catch (err) {
    return handleCertificateApiError(err);
  }
}
