import { NextRequest, NextResponse } from "next/server";
import { requirePermissionApi } from "@/lib/auth";
import { handleCertificateApiError, NO_STORE_HEADERS } from "@/lib/certificates/api-helpers";
import { getCertificateSettings, updateCertificateSettings } from "@/lib/certificates/service";
import { certificateSettingsUpdateSchema } from "@/lib/certificates/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requirePermissionApi("certificates", "view");
    const settings = await getCertificateSettings();
    return NextResponse.json({ ok: true, settings }, { headers: NO_STORE_HEADERS });
  } catch (err) {
    return handleCertificateApiError(err);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { actor } = await requirePermissionApi("certificates", "manage");
    const body = await request.json().catch(() => null);
    const parsed = certificateSettingsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid settings payload." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const settings = await updateCertificateSettings(actor, {
      ...parsed.data,
      signatureAssetPath: parsed.data.signatureAssetPath || null,
    });
    return NextResponse.json({ ok: true, settings }, { headers: NO_STORE_HEADERS });
  } catch (err) {
    return handleCertificateApiError(err);
  }
}
