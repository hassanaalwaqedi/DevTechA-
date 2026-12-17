import { NextRequest, NextResponse } from "next/server";
import { requirePermissionApi } from "@/lib/auth";
import { handleCertificateApiError, NO_STORE_HEADERS } from "@/lib/certificates/api-helpers";
import { generateVerificationQrPngBuffer } from "@/lib/certificates/qr";
import { getCertificateByIdOrNumber } from "@/lib/certificates/service";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermissionApi("certificates", "export");
    const { id } = await context.params;
    const certificate = await getCertificateByIdOrNumber(id);
    if (!certificate) {
      return NextResponse.json(
        { ok: false, error: "Certificate not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    const pngBuffer = await generateVerificationQrPngBuffer(certificate.verificationUrl, 480);
    return new NextResponse(new Uint8Array(pngBuffer), {
      status: 200,
      headers: {
        ...NO_STORE_HEADERS,
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="${certificate.certificateNumber}-qr.png"`,
      },
    });
  } catch (err) {
    return handleCertificateApiError(err);
  }
}
