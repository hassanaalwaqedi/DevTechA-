import { NextResponse } from "next/server";
import { FLOW_WINDOWS_RELEASE } from "@/lib/flow-config";

export const dynamic = "force-dynamic";

export function GET() {
  const response = NextResponse.redirect(FLOW_WINDOWS_RELEASE.microsoftStoreUrl, { status: 302 });
  response.headers.set("Cache-Control", "no-store, max-age=0");
  return response;
}
