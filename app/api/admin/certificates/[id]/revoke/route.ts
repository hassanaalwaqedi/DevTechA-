import { NextRequest, NextResponse } from "next/server";
import { requirePermissionApi } from "@/lib/auth";
import { handleCertificateApiError, NO_STORE_HEADERS } from "@/lib/certificates/api-helpers";
import { revokeCertificate } from "@/lib/certificates/service";
import { revokeCertificateSchema } from "@/lib/certificates/validation";

export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { actor } = await requirePermissionApi("certificates", "manage");
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = revokeCertificateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid revocation reason." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const certificate = await revokeCertificate(actor, id, parsed.data.reason);
    return NextResponse.json({ ok: true, certificate }, { headers: NO_STORE_HEADERS });
  } catch (err) {
    return handleCertificateApiError(err);
  }
}
