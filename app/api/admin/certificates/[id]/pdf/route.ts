import { NextRequest, NextResponse } from "next/server";
import { requirePermissionApi } from "@/lib/auth";
import { recordAuditLog } from "@/lib/intelligence/audit";
import { handleCertificateApiError, NO_STORE_HEADERS } from "@/lib/certificates/api-helpers";
import { getCertificateByIdOrNumber, getCertificatePdfBytes } from "@/lib/certificates/service";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { actor } = await requirePermissionApi("certificates", "export");
    const { id } = await context.params;
    const certificate = await getCertificateByIdOrNumber(id);
    if (!certificate) {
      return NextResponse.json(
        { ok: false, error: "Certificate not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    const pdfBuffer = await getCertificatePdfBytes(certificate);
    const inline = request.nextUrl.searchParams.get("inline") === "1";

    await recordAuditLog({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.roleKey,
      module: "certificates",
      action: inline ? "view_pdf" : "download",
      entityType: "internship_certificate",
      entityId: certificate.certificateNumber,
      outcome: "allowed",
      summary: `${inline ? "Viewed" : "Downloaded"} issued PDF for ${certificate.certificateNumber}.`,
    });

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        ...NO_STORE_HEADERS,
        "Content-Type": "application/pdf",
        "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${certificate.certificateNumber}.pdf"`,
        "X-Certificate-SHA256": certificate.pdfSha256,
      },
    });
  } catch (err) {
    return handleCertificateApiError(err);
  }
}
