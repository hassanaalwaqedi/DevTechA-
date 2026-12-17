import { NextRequest, NextResponse } from "next/server";
import { requirePermissionApi } from "@/lib/auth";
import { handleCertificateApiError, NO_STORE_HEADERS } from "@/lib/certificates/api-helpers";
import { replaceCertificate } from "@/lib/certificates/service";
import { replaceCertificateSchema } from "@/lib/certificates/validation";

export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { actor } = await requirePermissionApi("certificates", "manage");
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = replaceCertificateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid replacement payload." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const result = await replaceCertificate(actor, id, parsed.data);
    return NextResponse.json({ ok: true, ...result }, { status: 201, headers: NO_STORE_HEADERS });
  } catch (err) {
    return handleCertificateApiError(err);
  }
}
