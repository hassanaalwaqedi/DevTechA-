import { NextResponse } from "next/server";
import {
  extractCvFallbackDeterministic,
  extractCvProfile,
  isGeminiAiConfigured,
} from "@/lib/ai";
import { requirePermissionApi } from "@/lib/auth";
import { MfaRequiredError, RbacDeniedError } from "@/lib/rbac";
import { validateCv } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

function formatAiFallbackWarning(reason: string): string {
  if (!isGeminiAiConfigured()) {
    return "GEMINI_API_KEY is not configured on this Vercel environment. Used local PDF parser instead.";
  }
  if (/401|UNAUTHENTICATED|API key not valid/i.test(reason)) {
    return "Gemini API key was rejected (401). Update GEMINI_API_KEY in Vercel (dev-tech-a) and redeploy — used local PDF parser for now.";
  }
  if (/429|RESOURCE_EXHAUSTED|quota/i.test(reason)) {
    return "Gemini API quota temporarily exhausted (429). Used fast local PDF parser.";
  }
  if (/404|no longer available/i.test(reason)) {
    return "Configured Gemini model unavailable (404). Update GEMINI_MODEL=gemini-3.5-flash-lite in Vercel (dev-tech-a).";
  }
  return "Gemini AI temporarily unavailable; used fast local PDF parser instead.";
}

export async function POST(request: Request) {
  try {
    const { actor } = await requirePermissionApi("recruitment", "edit");

    const form = await request.formData();
    const cv = form.get("cv");
    if (!(cv instanceof File) || !cv.name) {
      return NextResponse.json(
        { ok: false, error: "Please select a CV or LinkedIn PDF file." },
        { status: 422 }
      );
    }

    await validateCv(cv);

    const jobTitle =
      typeof form.get("jobTitle") === "string"
        ? String(form.get("jobTitle")).trim().slice(0, 160)
        : "";
    const jobDepartment =
      typeof form.get("jobDepartment") === "string"
        ? String(form.get("jobDepartment")).trim().slice(0, 120)
        : "";

    const fileBuffer = Buffer.from(await cv.arrayBuffer());

    try {
      const profile = await extractCvProfile({
        key: `admin:${actor.id}`,
        limit: 120,
        fileBuffer,
        fileName: cv.name,
        mimeType: cv.type,
        jobTitle: jobTitle || "HIRZEXA Candidate",
        jobDepartment: jobDepartment || "HIRZEXA",
        locale: "en",
      });
      return NextResponse.json({
        ok: true,
        profile,
        extractor: "gemini",
      });
    } catch (err) {
      const reason = err instanceof Error ? err.message : "";
      const fallback = extractCvFallbackDeterministic({
        fileBuffer,
        fileName: cv.name,
        mimeType: cv.type,
      });
      return NextResponse.json({
        ok: true,
        profile: fallback,
        extractor: "fallback",
        warning: formatAiFallbackWarning(reason),
      });
    }
  } catch (err) {
    if (err instanceof MfaRequiredError || err instanceof RbacDeniedError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status });
    }
    const msg = err instanceof Error ? err.message : "Unable to parse CV file.";
    if (msg === "UNAUTHORIZED") {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ ok: false, error: msg }, { status: 400 });
  }
}
