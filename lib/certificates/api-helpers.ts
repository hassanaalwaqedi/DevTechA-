import { NextResponse } from "next/server";
import { MfaRequiredError, RbacDeniedError } from "@/lib/rbac";
import { CertificateDomainError } from "./service";

export const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, no-cache, max-age=0, must-revalidate",
  Pragma: "no-cache",
} as const;

export function handleCertificateApiError(err: unknown): NextResponse {
  if (err instanceof Error && err.message === "UNAUTHORIZED") {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }
  if (err instanceof MfaRequiredError) {
    return NextResponse.json(
      { ok: false, error: err.message, code: "mfa_required" },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }
  if (err instanceof RbacDeniedError) {
    return NextResponse.json(
      { ok: false, error: err.message, code: "forbidden" },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }
  if (err instanceof CertificateDomainError) {
    return NextResponse.json(
      {
        ok: false,
        error: err.message,
        code: err.code,
        ...(err.details ? { details: err.details } : {}),
      },
      { status: err.status, headers: NO_STORE_HEADERS }
    );
  }
  return NextResponse.json(
    { ok: false, error: "An unexpected server error occurred." },
    { status: 500, headers: NO_STORE_HEADERS }
  );
}
