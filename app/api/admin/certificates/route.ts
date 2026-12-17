import { NextRequest, NextResponse } from "next/server";
import { requirePermissionApi } from "@/lib/auth";
import { listAuditLogs } from "@/lib/intelligence/audit";
import { handleCertificateApiError, NO_STORE_HEADERS } from "@/lib/certificates/api-helpers";
import { getCertificateSettings, listCertificates } from "@/lib/certificates/service";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await requirePermissionApi("certificates", "view");
    const sp = request.nextUrl.searchParams;
    const status = (sp.get("status") || "all") as "all" | "valid" | "revoked";
    const search = sp.get("search") || undefined;
    const department = sp.get("department") || undefined;
    const certificateType = sp.get("type") || undefined;

    const [{ items, stats }, settings, recentActivity] = await Promise.all([
      listCertificates({ status, search, department, certificateType }),
      getCertificateSettings(),
      listAuditLogs({ module: "certificates", limit: 15 }).catch(() => []),
    ]);

    return NextResponse.json(
      { ok: true, items, stats, settings, recentActivity },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    return handleCertificateApiError(err);
  }
}
