import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createPrivilegedOrServerSupabaseClient } from "@/lib/supabase/service-role";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import {
  isLocalFallbackAllowed,
  readLocalCollection,
  writeLocalCollection,
} from "@/lib/intelligence/store";
import { recordAuditLog } from "@/lib/intelligence/audit";
import { brandEmail } from "@/lib/email/brand";
import {
  getCareersReplyToAddress,
  getCareersSenderAddress,
  isResendConfigured,
} from "@/lib/email/transactional";
import type { AuthActor } from "@/lib/rbac";
import {
  buildCertificateDescription,
  buildVerificationUrl,
  calculateDurationDays,
  DEFAULT_CERTIFICATE_SETTINGS,
  evaluateCompletionEligibility,
  formatCertificateNumber,
  formatDurationLabel,
  formatLongDate,
  getCertificateTypeLabel,
  getCertificateTypeTitle,
} from "./generator";
import { lookupInternCandidates } from "./lookup";
import { renderCertificatePdf } from "./pdf-renderer";
import { isValidCertificateNumber } from "./validation";
import type {
  CertificateDashboardStats,
  CertificatePreviewPayload,
  CertificateRecord,
  CertificateSettings,
  CertificateType,
  DeliveryStatus,
  PublicVerificationPayload,
} from "./types";

const LOCAL_CERT_PDF_DIR = join(process.cwd(), ".data", "certificates", "pdfs");
const STORAGE_BUCKET = "certificates";

// In-process promise queue for atomic local sequence generation under concurrent issuance
let localSequenceLock: Promise<void> = Promise.resolve();

export class CertificateDomainError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details?: Record<string, unknown>;

  constructor(code: string, message: string, status = 400, details?: Record<string, unknown>) {
    super(message);
    this.name = "CertificateDomainError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

interface SequenceRecord {
  year: number;
  lastValue: number;
}

async function allocateNextCertificateNumber(year: number): Promise<string> {
  if (isSupabaseConfigured()) {
    const supabase = await createPrivilegedOrServerSupabaseClient();
    const { data, error } = await supabase.rpc("next_certificate_number", { p_year: year });
    if (!error && typeof data === "string" && isValidCertificateNumber(data)) {
      return data;
    }
    if (!isLocalFallbackAllowed()) {
      throw new CertificateDomainError(
        "sequence_unavailable",
        "Could not allocate unique certificate number from database sequence.",
        503
      );
    }
  }

  // Atomic serialized sequence allocation for local / offline test mode
  let release!: () => void;
  const prev = localSequenceLock;
  localSequenceLock = new Promise<void>((resolve) => {
    release = resolve;
  });
  await prev;
  try {
    const sequences = await readLocalCollection<SequenceRecord>("certificate-sequences");
    const existing = sequences.find((s) => s.year === year);
    let nextVal = 1;
    if (existing) {
      existing.lastValue += 1;
      nextVal = existing.lastValue;
    } else {
      sequences.push({ year, lastValue: 1 });
    }
    await writeLocalCollection("certificate-sequences", sequences);
    return formatCertificateNumber(year, nextVal);
  } finally {
    release();
  }
}

function mapDbRowToRecord(row: Record<string, unknown>): CertificateRecord {
  const issuerRaw = (row.issuer_snapshot || {}) as Partial<CertificateRecord["issuerSnapshot"]>;
  return {
    id: String(row.id),
    certificateNumber: String(row.certificate_number),
    internId: row.intern_id ? String(row.intern_id) : null,
    internSourceType: (row.intern_source_type as CertificateRecord["internSourceType"]) || null,
    internSourceId: row.intern_source_id ? String(row.intern_source_id) : null,
    internNameSnapshot: String(row.intern_name_snapshot),
    internEmailSnapshot: row.intern_email_snapshot ? String(row.intern_email_snapshot) : null,
    certificateType: row.certificate_type as CertificateType,
    departmentSnapshot: row.department_snapshot ? String(row.department_snapshot) : null,
    positionSnapshot: row.position_snapshot ? String(row.position_snapshot) : null,
    internshipStartDate: String(row.internship_start_date).slice(0, 10),
    internshipEndDate: String(row.internship_end_date).slice(0, 10),
    durationDays: Number(row.duration_days),
    issueDate: String(row.issue_date).slice(0, 10),
    supervisorSnapshot: row.supervisor_snapshot ? String(row.supervisor_snapshot) : null,
    supervisorConfirmed: Boolean(row.supervisor_confirmed),
    competenciesSnapshot: Array.isArray(row.competencies_snapshot)
      ? (row.competencies_snapshot as string[])
      : [],
    finalProjectSnapshot: row.final_project_snapshot ? String(row.final_project_snapshot) : null,
    evaluationScore:
      row.evaluation_score !== null && row.evaluation_score !== undefined
        ? Number(row.evaluation_score)
        : null,
    verificationUrl: String(row.verification_url),
    pdfStoragePath: String(row.pdf_storage_path),
    pdfSha256: String(row.pdf_sha256),
    issuerSnapshot: {
      companyDisplayName: issuerRaw.companyDisplayName || DEFAULT_CERTIFICATE_SETTINGS.companyDisplayName,
      companyTagline: issuerRaw.companyTagline || DEFAULT_CERTIFICATE_SETTINGS.companyTagline,
      issuerName: issuerRaw.issuerName || DEFAULT_CERTIFICATE_SETTINGS.issuerName,
      founderName: issuerRaw.founderName || DEFAULT_CERTIFICATE_SETTINGS.founderName,
      founderTitle: issuerRaw.founderTitle || DEFAULT_CERTIFICATE_SETTINGS.founderTitle,
      websiteUrl: issuerRaw.websiteUrl || DEFAULT_CERTIFICATE_SETTINGS.websiteUrl,
      programName: issuerRaw.programName || DEFAULT_CERTIFICATE_SETTINGS.defaultProgramName,
      programDescription:
        issuerRaw.programDescription || DEFAULT_CERTIFICATE_SETTINGS.defaultProgramDescription,
    },
    status: row.status === "revoked" ? "revoked" : "valid",
    issuedBy: String(row.issued_by),
    issuedByEmail: String(row.issued_by_email),
    replacesCertificateId: row.replaces_certificate_id ? String(row.replaces_certificate_id) : null,
    replacedByCertificateId: row.replaced_by_certificate_id
      ? String(row.replaced_by_certificate_id)
      : null,
    deliveryStatus: (row.delivery_status as DeliveryStatus) || "not_sent",
    deliveryMessageId: row.delivery_message_id ? String(row.delivery_message_id) : null,
    deliveryError: row.delivery_error ? String(row.delivery_error) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    revokedAt: row.revoked_at ? String(row.revoked_at) : null,
    revokedBy: row.revoked_by ? String(row.revoked_by) : null,
    revocationReason: row.revocation_reason ? String(row.revocation_reason) : null,
  };
}

export async function getCertificateSettings(): Promise<CertificateSettings> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createPrivilegedOrServerSupabaseClient();
      const { data } = await supabase
        .from("certificate_settings")
        .select("*")
        .eq("id", "default")
        .maybeSingle();
      if (data) {
        return {
          companyDisplayName: data.company_display_name || DEFAULT_CERTIFICATE_SETTINGS.companyDisplayName,
          companyTagline: data.company_tagline || DEFAULT_CERTIFICATE_SETTINGS.companyTagline,
          websiteUrl: data.website_url || DEFAULT_CERTIFICATE_SETTINGS.websiteUrl,
          issuerName: data.issuer_name || DEFAULT_CERTIFICATE_SETTINGS.issuerName,
          founderName: data.founder_name || DEFAULT_CERTIFICATE_SETTINGS.founderName,
          founderTitle: data.founder_title || DEFAULT_CERTIFICATE_SETTINGS.founderTitle,
          signatureAssetPath: data.signature_asset_path || null,
          brandLogoPath: data.brand_logo_path || DEFAULT_CERTIFICATE_SETTINGS.brandLogoPath,
          defaultLanguage: "en",
          defaultTemplate: data.default_template || DEFAULT_CERTIFICATE_SETTINGS.defaultTemplate,
          verificationBaseUrl: data.verification_base_url || DEFAULT_CERTIFICATE_SETTINGS.verificationBaseUrl,
          defaultProgramName: data.default_program_name || DEFAULT_CERTIFICATE_SETTINGS.defaultProgramName,
          defaultProgramDescription:
            data.default_program_description || DEFAULT_CERTIFICATE_SETTINGS.defaultProgramDescription,
          updatedBy: data.updated_by || null,
          updatedAt: data.updated_at || new Date().toISOString(),
        };
      }
    } catch {
      // Fallback to defaults if table not yet migrated
    }
  }

  if (isLocalFallbackAllowed()) {
    const stored = await readLocalCollection<CertificateSettings>("certificate-settings");
    if (stored.length > 0) return { ...DEFAULT_CERTIFICATE_SETTINGS, ...stored[0] };
  }

  return { ...DEFAULT_CERTIFICATE_SETTINGS };
}

export async function updateCertificateSettings(
  actor: AuthActor,
  patch: Partial<Omit<CertificateSettings, "defaultLanguage" | "brandLogoPath" | "updatedBy" | "updatedAt">>
): Promise<CertificateSettings> {
  const current = await getCertificateSettings();
  const next: CertificateSettings = {
    ...current,
    ...patch,
    defaultLanguage: "en",
    brandLogoPath: current.brandLogoPath || DEFAULT_CERTIFICATE_SETTINGS.brandLogoPath,
    updatedBy: actor.email,
    updatedAt: new Date().toISOString(),
  };

  if (isSupabaseConfigured()) {
    const supabase = await createPrivilegedOrServerSupabaseClient();
    const { error } = await supabase.from("certificate_settings").upsert({
      id: "default",
      company_display_name: next.companyDisplayName,
      company_tagline: next.companyTagline,
      website_url: next.websiteUrl,
      issuer_name: next.issuerName,
      founder_name: next.founderName,
      founder_title: next.founderTitle,
      signature_asset_path: next.signatureAssetPath,
      brand_logo_path: next.brandLogoPath,
      default_language: next.defaultLanguage,
      default_template: next.defaultTemplate,
      verification_base_url: next.verificationBaseUrl,
      default_program_name: next.defaultProgramName,
      default_program_description: next.defaultProgramDescription,
      updated_by: next.updatedBy,
      updated_at: next.updatedAt,
    });
    if (error && !isLocalFallbackAllowed()) {
      throw new CertificateDomainError("settings_save_failed", error.message, 500);
    }
  }

  if (isLocalFallbackAllowed()) {
    await writeLocalCollection("certificate-settings", [next]);
  }

  await recordAuditLog({
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.roleKey,
    module: "certificates",
    action: "settings_updated",
    entityType: "certificate_settings",
    entityId: "default",
    outcome: "allowed",
    summary: `Updated HIRZEXA certificate settings (founder: ${next.founderName}).`,
  });

  return next;
}

async function storeCertificatePdf(storagePath: string, pdfBytes: Uint8Array): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createPrivilegedOrServerSupabaseClient();
    const { error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(storagePath, Buffer.from(pdfBytes), {
        contentType: "application/pdf",
        upsert: false,
      });
    if (error && !isLocalFallbackAllowed()) {
      throw new CertificateDomainError(
        "pdf_storage_failed",
        `Failed to store certificate PDF: ${error.message}`,
        500
      );
    }
  }

  if (isLocalFallbackAllowed()) {
    const fileName = storagePath.replace(/[^a-zA-Z0-9._-]/g, "_");
    await mkdir(LOCAL_CERT_PDF_DIR, { recursive: true });
    await writeFile(join(LOCAL_CERT_PDF_DIR, fileName), Buffer.from(pdfBytes));
  }
}

export async function getCertificatePdfBytes(record: CertificateRecord): Promise<Buffer> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createPrivilegedOrServerSupabaseClient();
      const { data, error } = await supabase.storage
        .from(STORAGE_BUCKET)
        .download(record.pdfStoragePath);
      if (!error && data) {
        const arrayBuf = await data.arrayBuffer();
        return Buffer.from(arrayBuf);
      }
    } catch {
      // fall through to local fallback if allowed
    }
  }

  if (isLocalFallbackAllowed()) {
    const fileName = record.pdfStoragePath.replace(/[^a-zA-Z0-9._-]/g, "_");
    try {
      return await readFile(join(LOCAL_CERT_PDF_DIR, fileName));
    } catch {
      // fall through
    }
  }

  throw new CertificateDomainError(
    "pdf_not_found",
    "Original issued certificate PDF could not be retrieved from storage.",
    404
  );
}

export async function previewCertificate(input: {
  internFullName: string;
  startDate: string;
  endDate: string;
  selectedCandidateKey?: string | null;
  certificateType?: CertificateType;
  includePdfPreview?: boolean;
}): Promise<CertificatePreviewPayload> {
  const settings = await getCertificateSettings();
  const lookup = await lookupInternCandidates(input.internFullName, input.selectedCandidateKey);
  const selected = lookup.selected;

  const durationDays = calculateDurationDays(input.startDate, input.endDate);
  const durationLabel = formatDurationLabel(durationDays);
  const issueDate = new Date().toISOString().slice(0, 10);
  const eligibility = evaluateCompletionEligibility(selected, input.startDate, input.endDate);

  const resolvedType: CertificateType = input.certificateType || eligibility.recommendedType;
  const description = buildCertificateDescription(resolvedType, settings);
  const department = selected?.department || null;
  const position = selected?.position || null;
  const competencies = selected?.competencies || [];
  const finalProject = selected?.finalProject || null;

  let previewPdfBase64: string | undefined;
  if (input.includePdfPreview && lookup.status !== "ambiguous") {
    const sampleNumber = `HZ-${issueDate.slice(0, 4)}-000000`;
    const sampleUrl = buildVerificationUrl(settings.verificationBaseUrl, sampleNumber);
    const rendered = await renderCertificatePdf({
      certificateNumber: sampleNumber,
      certificateType: resolvedType,
      internFullName: selected?.fullName || input.internFullName,
      department,
      position,
      startDate: input.startDate,
      endDate: input.endDate,
      durationLabel,
      issueDate,
      description,
      competencies,
      finalProject,
      verificationUrl: sampleUrl,
      companyDisplayName: settings.companyDisplayName,
      companyTagline: settings.companyTagline,
      programName: settings.defaultProgramName,
      founderName: settings.founderName,
      founderTitle: settings.founderTitle,
      brandLogoPath: settings.brandLogoPath,
      signatureAssetPath: settings.signatureAssetPath,
      isPreview: true,
    });
    previewPdfBase64 = Buffer.from(rendered.pdfBytes).toString("base64");
  }

  return {
    internFullName: selected?.fullName || input.internFullName,
    certificateType: resolvedType,
    certificateTitle: getCertificateTypeTitle(resolvedType),
    programName: settings.defaultProgramName,
    department,
    position,
    startDate: input.startDate,
    endDate: input.endDate,
    durationDays,
    durationLabel,
    issueDate,
    description,
    supervisor: selected?.supervisor || null,
    competencies,
    finalProject,
    evaluationScore: selected?.evaluationScore ?? null,
    internEmail: selected?.email || null,
    lookupStatus: lookup.status,
    selectedCandidate: selected,
    candidates: lookup.candidates,
    eligibility,
    issuer: {
      companyDisplayName: settings.companyDisplayName,
      companyTagline: settings.companyTagline,
      issuerName: settings.issuerName,
      founderName: settings.founderName,
      founderTitle: settings.founderTitle,
      websiteUrl: settings.websiteUrl,
      verificationBaseUrl: settings.verificationBaseUrl,
    },
    previewPdfBase64,
  };
}

export type EmailSenderOverride = (payload: {
  to: string;
  subject: string;
  html: string;
  pdfBytes: Uint8Array;
  fileName: string;
}) => Promise<{ ok: boolean; messageId?: string; error?: string }>;

async function defaultSendCertificateEmail(payload: {
  to: string;
  subject: string;
  html: string;
  pdfBytes: Uint8Array;
  fileName: string;
}): Promise<{ ok: boolean; messageId?: string; error?: string }> {
  if (!isResendConfigured()) {
    return { ok: false, error: "RESEND_API_KEY is not configured." };
  }
  const apiKey = process.env.RESEND_API_KEY!.trim();
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: getCareersSenderAddress(),
      reply_to: getCareersReplyToAddress(),
      to: [payload.to],
      subject: payload.subject,
      html: brandEmail(payload.html),
      attachments: [
        {
          filename: payload.fileName,
          content: Buffer.from(payload.pdfBytes).toString("base64"),
        },
      ],
    }),
  });
  const json = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
  if (!res.ok) {
    return { ok: false, error: json.message || `Resend HTTP ${res.status}` };
  }
  return { ok: true, messageId: json.id };
}

export async function issueCertificate(
  actor: AuthActor,
  input: {
    internFullName: string;
    startDate: string;
    endDate: string;
    selectedCandidateKey?: string | null;
    certificateType?: CertificateType;
    manualRecommendationApproved?: boolean;
    confirmedPreview: true;
    sendEmail?: boolean;
    replacesCertificateId?: string | null;
  },
  options?: { emailSender?: EmailSenderOverride }
): Promise<CertificateRecord> {
  if (input.confirmedPreview !== true) {
    throw new CertificateDomainError(
      "preview_confirmation_required",
      "Administrator must confirm the final preview before issuing a certificate.",
      400
    );
  }

  const settings = await getCertificateSettings();
  const lookup = await lookupInternCandidates(input.internFullName, input.selectedCandidateKey);

  // Guard 1: Never silently associate when duplicate names exist
  if (lookup.status === "ambiguous") {
    throw new CertificateDomainError(
      "ambiguous_intern_match",
      "Multiple existing records match this intern name. Select the exact intern before issuing.",
      409,
      { candidates: lookup.candidates }
    );
  }

  const selected = lookup.selected;
  const eligibility = evaluateCompletionEligibility(selected, input.startDate, input.endDate);
  const certificateType: CertificateType = input.certificateType || eligibility.recommendedType;

  // Guard 2: Do not certify Completion if completion criteria are not met
  if (certificateType === "completion" && !eligibility.eligibleForCompletion) {
    throw new CertificateDomainError(
      "completion_criteria_unmet",
      "Cannot issue a Certificate of Internship Completion because required completion criteria are not satisfied. Issue an Internship Experience Letter instead.",
      422,
      { missingCriteria: eligibility.missingCriteria }
    );
  }

  // Guard 3: Never auto-generate a Letter of Recommendation without explicit manual approval
  if (certificateType === "recommendation" && !input.manualRecommendationApproved) {
    throw new CertificateDomainError(
      "manual_recommendation_approval_required",
      "A Letter of Recommendation requires explicit manual leadership approval and cannot be generated solely from internship duration.",
      422
    );
  }

  // Guard 4: Achievement requires documented competencies or project
  if (certificateType === "achievement" && !eligibility.eligibleForAchievement) {
    throw new CertificateDomainError(
      "achievement_records_missing",
      "Certificate of Achievement requires documented competencies or a verified project record.",
      422
    );
  }

  const issueDate = new Date().toISOString().slice(0, 10);
  const issueYear = Number(issueDate.slice(0, 4));
  const durationDays = calculateDurationDays(input.startDate, input.endDate);
  const durationLabel = formatDurationLabel(durationDays);
  const certificateNumber = await allocateNextCertificateNumber(issueYear);
  const verificationUrl = buildVerificationUrl(settings.verificationBaseUrl, certificateNumber);
  const description = buildCertificateDescription(certificateType, settings);
  const internNameSnapshot = selected?.fullName || input.internFullName;

  const { pdfBytes, sha256 } = await renderCertificatePdf({
    certificateNumber,
    certificateType,
    internFullName: internNameSnapshot,
    department: selected?.department || null,
    position: selected?.position || null,
    startDate: input.startDate,
    endDate: input.endDate,
    durationLabel,
    issueDate,
    description,
    competencies: selected?.competencies || [],
    finalProject: selected?.finalProject || null,
    verificationUrl,
    companyDisplayName: settings.companyDisplayName,
    companyTagline: settings.companyTagline,
    programName: settings.defaultProgramName,
    founderName: settings.founderName,
    founderTitle: settings.founderTitle,
    brandLogoPath: settings.brandLogoPath,
    signatureAssetPath: settings.signatureAssetPath,
    isPreview: false,
  });

  const pdfStoragePath = `${issueYear}/${certificateNumber}.pdf`;
  await storeCertificatePdf(pdfStoragePath, pdfBytes);

  const nowIso = new Date().toISOString();
  const record: CertificateRecord = {
    id: randomUUID(),
    certificateNumber,
    internId: selected?.internId || null,
    internSourceType: selected?.sourceType || null,
    internSourceId: selected?.sourceId || null,
    internNameSnapshot,
    internEmailSnapshot: selected?.email || null,
    certificateType,
    departmentSnapshot: selected?.department || null,
    positionSnapshot: selected?.position || null,
    internshipStartDate: input.startDate,
    internshipEndDate: input.endDate,
    durationDays,
    issueDate,
    supervisorSnapshot: selected?.supervisor || null,
    supervisorConfirmed: Boolean(selected?.supervisorConfirmed),
    competenciesSnapshot: selected?.competencies || [],
    finalProjectSnapshot: selected?.finalProject || null,
    evaluationScore: selected?.evaluationScore ?? null,
    verificationUrl,
    pdfStoragePath,
    pdfSha256: sha256,
    issuerSnapshot: {
      companyDisplayName: settings.companyDisplayName,
      companyTagline: settings.companyTagline,
      issuerName: settings.issuerName,
      founderName: settings.founderName,
      founderTitle: settings.founderTitle,
      websiteUrl: settings.websiteUrl,
      programName: settings.defaultProgramName,
      programDescription: description,
    },
    status: "valid",
    issuedBy: actor.id,
    issuedByEmail: actor.email,
    replacesCertificateId: input.replacesCertificateId || null,
    replacedByCertificateId: null,
    deliveryStatus: selected?.email ? "not_sent" : "skipped_no_email",
    deliveryMessageId: null,
    deliveryError: null,
    createdAt: nowIso,
    updatedAt: nowIso,
    revokedAt: null,
    revokedBy: null,
    revocationReason: null,
  };

  if (isSupabaseConfigured()) {
    const supabase = await createPrivilegedOrServerSupabaseClient();
    const { error } = await supabase.from("internship_certificates").insert({
      id: record.id,
      certificate_number: record.certificateNumber,
      intern_id: record.internId,
      intern_source_type: record.internSourceType,
      intern_source_id: record.internSourceId,
      intern_name_snapshot: record.internNameSnapshot,
      intern_email_snapshot: record.internEmailSnapshot,
      certificate_type: record.certificateType,
      department_snapshot: record.departmentSnapshot,
      position_snapshot: record.positionSnapshot,
      internship_start_date: record.internshipStartDate,
      internship_end_date: record.internshipEndDate,
      duration_days: record.durationDays,
      issue_date: record.issueDate,
      supervisor_snapshot: record.supervisorSnapshot,
      supervisor_confirmed: record.supervisorConfirmed,
      competencies_snapshot: record.competenciesSnapshot,
      final_project_snapshot: record.finalProjectSnapshot,
      evaluation_score: record.evaluationScore,
      verification_url: record.verificationUrl,
      pdf_storage_path: record.pdfStoragePath,
      pdf_sha256: record.pdfSha256,
      issuer_snapshot: record.issuerSnapshot,
      status: record.status,
      issued_by: record.issuedBy,
      issued_by_email: record.issuedByEmail,
      replaces_certificate_id: record.replacesCertificateId,
      delivery_status: record.deliveryStatus,
      created_at: record.createdAt,
      updated_at: record.updatedAt,
    });
    if (error) {
      throw new CertificateDomainError("certificate_persist_failed", error.message, 500);
    }
  }

  if (isLocalFallbackAllowed()) {
    const existing = await readLocalCollection<CertificateRecord>("internship-certificates");
    await writeLocalCollection("internship-certificates", [record, ...existing]);
  }

  await recordAuditLog({
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.roleKey,
    module: "certificates",
    action: "issue",
    entityType: "internship_certificate",
    entityId: record.certificateNumber,
    outcome: "allowed",
    summary: `Issued ${getCertificateTypeLabel(record.certificateType)} ${record.certificateNumber} for ${record.internNameSnapshot}.`,
    metadata: {
      certificateId: record.id,
      certificateNumber: record.certificateNumber,
      certificateType: record.certificateType,
      pdfSha256Prefix: record.pdfSha256.slice(0, 16),
      replacesCertificateId: record.replacesCertificateId,
    },
  });

  // Non-blocking Resend email delivery (failure NEVER undoes an issued certificate)
  if (input.sendEmail !== false && record.internEmailSnapshot) {
    const sender = options?.emailSender || defaultSendCertificateEmail;
    try {
      const emailHtml = `
        <p>Dear ${record.internNameSnapshot},</p>
        <p>Your official <strong>${getCertificateTypeLabel(record.certificateType)}</strong> from <strong>${settings.companyDisplayName}</strong> has been issued.</p>
        <p><strong>Certificate ID:</strong> ${record.certificateNumber}<br/>
        <strong>Internship Period:</strong> ${formatLongDate(record.internshipStartDate)} – ${formatLongDate(record.internshipEndDate)} (${durationLabel})</p>
        <p>Your PDF certificate is attached to this email. Anyone can independently verify its authenticity at:</p>
        <p><a href="${record.verificationUrl}">${record.verificationUrl}</a></p>
      `;
      const delivery = await sender({
        to: record.internEmailSnapshot,
        subject: `HIRZEXA Official ${getCertificateTypeLabel(record.certificateType)} (${record.certificateNumber})`,
        html: emailHtml,
        pdfBytes,
        fileName: `${record.certificateNumber}.pdf`,
      });
      record.deliveryStatus = delivery.ok ? "sent" : "failed";
      record.deliveryMessageId = delivery.messageId || null;
      record.deliveryError = delivery.ok ? null : (delivery.error || "Email delivery failed.");
    } catch (err) {
      record.deliveryStatus = "failed";
      record.deliveryError = err instanceof Error ? err.message : "Unexpected email delivery error.";
    }

    await persistDeliveryStatus(record);
  }

  return record;
}

async function persistDeliveryStatus(record: CertificateRecord): Promise<void> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createPrivilegedOrServerSupabaseClient();
      await supabase
        .from("internship_certificates")
        .update({
          delivery_status: record.deliveryStatus,
          delivery_message_id: record.deliveryMessageId,
          delivery_error: record.deliveryError,
        })
        .eq("id", record.id);
    } catch {
      // non-fatal
    }
  }
  if (isLocalFallbackAllowed()) {
    const items = await readLocalCollection<CertificateRecord>("internship-certificates");
    const updated = items.map((c) =>
      c.id === record.id
        ? {
            ...c,
            deliveryStatus: record.deliveryStatus,
            deliveryMessageId: record.deliveryMessageId,
            deliveryError: record.deliveryError,
          }
        : c
    );
    await writeLocalCollection("internship-certificates", updated);
  }
}

export async function listCertificates(filters?: {
  search?: string;
  status?: "all" | "valid" | "revoked";
  department?: string;
  certificateType?: string;
}): Promise<{ items: CertificateRecord[]; stats: CertificateDashboardStats }> {
  let items: CertificateRecord[] = [];

  if (isSupabaseConfigured()) {
    const supabase = await createPrivilegedOrServerSupabaseClient();
    const { data, error } = await supabase
      .from("internship_certificates")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500);
    if (!error && data) {
      items = data.map((row) => mapDbRowToRecord(row as Record<string, unknown>));
    }
  } else if (isLocalFallbackAllowed()) {
    items = await readLocalCollection<CertificateRecord>("internship-certificates");
    items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  const currentMonthPrefix = new Date().toISOString().slice(0, 7);
  const stats: CertificateDashboardStats = {
    totalIssued: items.length,
    validCount: items.filter((c) => c.status === "valid").length,
    revokedCount: items.filter((c) => c.status === "revoked").length,
    issuedThisMonth: items.filter((c) => c.issueDate.startsWith(currentMonthPrefix)).length,
  };

  let filtered = items;
  if (filters?.status && filters.status !== "all") {
    filtered = filtered.filter((c) => c.status === filters.status);
  }
  if (filters?.department && filters.department !== "all") {
    const dep = filters.department.trim().toLowerCase();
    filtered = filtered.filter((c) => (c.departmentSnapshot || "").toLowerCase() === dep);
  }
  if (filters?.certificateType && filters.certificateType !== "all") {
    filtered = filtered.filter((c) => c.certificateType === filters.certificateType);
  }
  if (filters?.search && filters.search.trim()) {
    const q = filters.search.trim().toLowerCase();
    filtered = filtered.filter(
      (c) =>
        c.certificateNumber.toLowerCase().includes(q) ||
        c.internNameSnapshot.toLowerCase().includes(q) ||
        (c.departmentSnapshot || "").toLowerCase().includes(q) ||
        (c.positionSnapshot || "").toLowerCase().includes(q)
    );
  }

  return { items: filtered, stats };
}

export async function getCertificateByIdOrNumber(
  idOrNumber: string
): Promise<CertificateRecord | null> {
  const trimmed = idOrNumber.trim();
  if (!trimmed) return null;
  const isNumber = isValidCertificateNumber(trimmed);

  if (isSupabaseConfigured()) {
    const supabase = await createPrivilegedOrServerSupabaseClient();
    const query = supabase.from("internship_certificates").select("*");
    const { data } = isNumber
      ? await query.eq("certificate_number", trimmed.toUpperCase()).maybeSingle()
      : await query.eq("id", trimmed).maybeSingle();
    return data ? mapDbRowToRecord(data as Record<string, unknown>) : null;
  }

  if (isLocalFallbackAllowed()) {
    const items = await readLocalCollection<CertificateRecord>("internship-certificates");
    return (
      items.find((c) =>
        isNumber
          ? c.certificateNumber.toUpperCase() === trimmed.toUpperCase()
          : c.id === trimmed
      ) || null
    );
  }

  return null;
}

export async function revokeCertificate(
  actor: AuthActor,
  idOrNumber: string,
  reason: string,
  replacedByCertificateId?: string | null
): Promise<CertificateRecord> {
  const existing = await getCertificateByIdOrNumber(idOrNumber);
  if (!existing) {
    throw new CertificateDomainError("not_found", "Certificate not found.", 404);
  }
  if (existing.status === "revoked") {
    throw new CertificateDomainError(
      "already_revoked",
      "This certificate has already been revoked.",
      409
    );
  }

  const revokedAt = new Date().toISOString();
  const updatedRecord: CertificateRecord = {
    ...existing,
    status: "revoked",
    revokedAt,
    revokedBy: actor.email,
    revocationReason: reason,
    replacedByCertificateId: replacedByCertificateId || existing.replacedByCertificateId,
    updatedAt: revokedAt,
  };

  if (isSupabaseConfigured()) {
    const supabase = await createPrivilegedOrServerSupabaseClient();
    const { error } = await supabase
      .from("internship_certificates")
      .update({
        status: "revoked",
        revoked_at: revokedAt,
        revoked_by: actor.email,
        revocation_reason: reason,
        replaced_by_certificate_id: updatedRecord.replacedByCertificateId,
      })
      .eq("id", existing.id);
    if (error) {
      throw new CertificateDomainError("revoke_failed", error.message, 500);
    }
  }

  if (isLocalFallbackAllowed()) {
    const items = await readLocalCollection<CertificateRecord>("internship-certificates");
    await writeLocalCollection(
      "internship-certificates",
      items.map((c) => (c.id === existing.id ? updatedRecord : c))
    );
  }

  await recordAuditLog({
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.roleKey,
    module: "certificates",
    action: "revoke",
    entityType: "internship_certificate",
    entityId: existing.certificateNumber,
    outcome: "allowed",
    summary: `Revoked certificate ${existing.certificateNumber} (${existing.internNameSnapshot}): ${reason}`,
    metadata: {
      certificateId: existing.id,
      reason,
      replacedByCertificateId: updatedRecord.replacedByCertificateId,
    },
  });

  return updatedRecord;
}

export async function replaceCertificate(
  actor: AuthActor,
  originalIdOrNumber: string,
  input: {
    internFullName: string;
    startDate: string;
    endDate: string;
    selectedCandidateKey?: string | null;
    certificateType?: CertificateType;
    manualRecommendationApproved?: boolean;
    revocationReason: string;
    confirmedPreview: true;
    sendEmail?: boolean;
  },
  options?: { emailSender?: EmailSenderOverride }
): Promise<{ revoked: CertificateRecord; replacement: CertificateRecord }> {
  const original = await getCertificateByIdOrNumber(originalIdOrNumber);
  if (!original) {
    throw new CertificateDomainError("not_found", "Original certificate not found.", 404);
  }

  // Issue replacement first so we never leave the intern without a valid record if validation fails
  const replacement = await issueCertificate(
    actor,
    {
      internFullName: input.internFullName,
      startDate: input.startDate,
      endDate: input.endDate,
      selectedCandidateKey: input.selectedCandidateKey,
      certificateType: input.certificateType,
      manualRecommendationApproved: input.manualRecommendationApproved,
      confirmedPreview: input.confirmedPreview,
      sendEmail: input.sendEmail,
      replacesCertificateId: original.id,
    },
    options
  );

  const revoked =
    original.status === "valid"
      ? await revokeCertificate(actor, original.id, input.revocationReason, replacement.id)
      : original;

  await recordAuditLog({
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.roleKey,
    module: "certificates",
    action: "replace",
    entityType: "internship_certificate",
    entityId: replacement.certificateNumber,
    outcome: "allowed",
    summary: `Replaced certificate ${original.certificateNumber} with ${replacement.certificateNumber}.`,
    metadata: {
      originalCertificateNumber: original.certificateNumber,
      replacementCertificateNumber: replacement.certificateNumber,
    },
  });

  return { revoked, replacement };
}

/**
 * Public verification payload — strictly limits disclosed data to credential
 * authenticity fields. Never exposes internal DB IDs, emails, private notes,
 * supervisor contacts, or full intern profiles.
 */
export async function verifyCertificatePublic(
  rawCertificateNumber: string
): Promise<PublicVerificationPayload> {
  const normalized = rawCertificateNumber.trim().toUpperCase();
  if (!isValidCertificateNumber(normalized)) {
    return {
      state: "NOT_FOUND",
      certificateNumber: normalized.slice(0, 32),
    };
  }

  const record = await getCertificateByIdOrNumber(normalized);
  if (!record) {
    return {
      state: "NOT_FOUND",
      certificateNumber: normalized,
    };
  }

  return {
    state: record.status === "revoked" ? "REVOKED" : "VALID",
    certificateNumber: record.certificateNumber,
    certificate: {
      certificateNumber: record.certificateNumber,
      internFullName: record.internNameSnapshot,
      certificateType: record.certificateType,
      certificateTypeLabel: getCertificateTypeLabel(record.certificateType),
      department: record.departmentSnapshot,
      position: record.positionSnapshot,
      internshipStartDate: record.internshipStartDate,
      internshipEndDate: record.internshipEndDate,
      durationDays: record.durationDays,
      durationLabel: formatDurationLabel(record.durationDays),
      issueDate: record.issueDate,
      competencies: record.competenciesSnapshot,
      finalProject: record.finalProjectSnapshot,
      issuingAuthority: record.issuerSnapshot.issuerName || "HIRZEXA",
      status: record.status,
      revokedAt: record.revokedAt,
      pdfSha256Prefix: record.pdfSha256.slice(0, 16),
    },
  };
}
