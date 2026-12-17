import { NextRequest, NextResponse } from "next/server";
import { requirePermissionApi } from "@/lib/auth";
import { listAuditLogs } from "@/lib/intelligence/audit";
import { handleCertificateApiError, NO_STORE_HEADERS } from "@/lib/certificates/api-helpers";
import { getCertificateByIdOrNumber } from "@/lib/certificates/service";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermissionApi("certificates", "view");
    const { id } = await context.params;
    const certificate = await getCertificateByIdOrNumber(id);
    if (!certificate) {
      return NextResponse.json(
        { ok: false, error: "Certificate not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    const allLogs = await listAuditLogs({ module: "certificates", limit: 100 }).catch(() => []);
    const auditHistory = allLogs.filter(
      (entry) => entry.entityId === certificate.certificateNumber || entry.entityId === certificate.id
    );

    return NextResponse.json(
      { ok: true, certificate, auditHistory },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    return handleCertificateApiError(err);
  }
}
