import { NextResponse } from "next/server";
import { extractEdgeGeoHeaders, flowApiRequest } from "@/lib/bff/client";
import { portalSecurityHeaders } from "@/lib/bff/config";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const result = await flowApiRequest("/api/v1/billing/plans", {
    method: "GET",
    extraHeaders: extractEdgeGeoHeaders(request),
  });
  return NextResponse.json(
    result.ok ? result.data : { error: result.error },
    { status: result.status, headers: portalSecurityHeaders() },
  );
}
