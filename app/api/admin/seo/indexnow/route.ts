import { NextResponse } from "next/server";
import { requirePermissionApi } from "@/lib/auth";
import { MfaRequiredError, RbacDeniedError } from "@/lib/rbac";
import { submitIndexNowUrls } from "@/lib/seo/indexnow";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    await requirePermissionApi("settings", "edit");
  } catch (error) {
    if (error instanceof MfaRequiredError) {
      return NextResponse.json(
        { error: error.message, code: "MFA_REQUIRED" },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }
    if (error instanceof RbacDeniedError) {
      return NextResponse.json(
        { error: error.message },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  let urls: string[] | undefined;
  try {
    const body = (await request.json().catch(() => ({}))) as { urls?: unknown };
    if (Array.isArray(body.urls)) {
      urls = body.urls.filter((item): item is string => typeof item === "string");
    }
  } catch {
    urls = undefined;
  }

  const result = await submitIndexNowUrls(urls);
  return NextResponse.json(result, {
    status: result.ok ? 200 : 502,
    headers: { "Cache-Control": "no-store" },
  });
}
