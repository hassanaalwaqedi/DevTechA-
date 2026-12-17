import { NextRequest, NextResponse } from "next/server";
import { requirePermissionApi } from "@/lib/auth";
import { handleCertificateApiError, NO_STORE_HEADERS } from "@/lib/certificates/api-helpers";
import { previewCertificate } from "@/lib/certificates/service";
import { threeInputRequestSchema } from "@/lib/certificates/validation";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    await requirePermissionApi("certificates", "create");
    const body = await request.json().catch(() => null);
    const parsed = threeInputRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid preview inputs.",
          issues: parsed.error.issues,
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const preview = await previewCertificate({
      internFullName: parsed.data.internFullName,
      startDate: parsed.data.startDate,
      endDate: parsed.data.endDate,
      selectedCandidateKey: parsed.data.selectedCandidateKey,
      certificateType: parsed.data.certificateType,
      includePdfPreview: parsed.data.includePdfPreview ?? true,
    });

    return NextResponse.json({ ok: true, preview }, { headers: NO_STORE_HEADERS });
  } catch (err) {
    return handleCertificateApiError(err);
  }
}
