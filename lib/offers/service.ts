import "server-only";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import {
  calculateDurationDays,
  formatDurationLabel,
  formatLongDate,
} from "@/lib/certificates/generator";
import { getCertificateSettings } from "@/lib/certificates/service";
import { brandEmail } from "@/lib/email/brand";
import {
  canonicalizeUserFacingUrl,
  getCareersReplyToAddress,
  getCareersSenderAddress,
  isResendConfigured,
  OFFICIAL_WEBSITE_URL,
} from "@/lib/email/transactional";
import { recordAuditLog } from "@/lib/intelligence/audit";
import {
  isLocalFallbackAllowed,
  readLocalCollection,
  writeLocalCollection,
} from "@/lib/intelligence/store";
import type { AuthActor } from "@/lib/rbac";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { createPrivilegedOrServerSupabaseClient } from "@/lib/supabase/service-role";
import {
  renderOfferAgreementPdf,
  renderUniversityConfirmationPdf,
} from "./pdf-renderer";
import {
  buildOfferTermsClauses,
  formatCompensationLabel,
  formatWorkModeLabel,
  OFFER_TERMS_VERSION,
} from "./terms";
import type {
  CompensationType,
  CreateOfferInput,
  OfferDashboardStats,
  OfferRecord,
  OfferStatus,
  PublicOfferView,
  SignOfferInput,
  UniversityLetterDeliveryStatus,
  WorkMode,
} from "./types";
import { isValidOfferNumber, normalizeDepartmentForDocument } from "./validation";

const STORAGE_BUCKET = "certificates";
const LOCAL_OFFER_PDF_DIR = join(process.cwd(), ".data", "offers", "pdfs");

let localOfferSequenceLock: Promise<void> = Promise.resolve();
let localOfferWriteLock: Promise<void> = Promise.resolve();

async function withLocalOfferWriteLock<T>(fn: () => Promise<T>): Promise<T> {
  let release!: () => void;
  const prev = localOfferWriteLock;
  localOfferWriteLock = new Promise<void>((resolve) => {
    release = resolve;
  });
  await prev;
  try {
    return await fn();
  } finally {
    release();
  }
}

export class OfferDomainError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details?: Record<string, unknown>;

  constructor(code: string, message: string, status = 400, details?: Record<string, unknown>) {
    super(message);
    this.name = "OfferDomainError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export interface OfferEmailPayload {
  to: string;
  subject: string;
  html: string;
  pdfBytes?: Uint8Array;
  fileName?: string;
}

export type OfferEmailSender = (
  payload: OfferEmailPayload
) => Promise<{ ok: boolean; messageId?: string; error?: string }>;

interface LocalOfferStoredRecord extends OfferRecord {
  signingTokenHash: string;
}

interface SequenceRecord {
  year: number;
  lastValue: number;
}

export function generateSigningToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashSigningToken(token: string): string {
  return createHash("sha256").update(token.trim()).digest("hex");
}

export function buildPublicOfferSigningUrl(token: string): string {
  const configured =
    process.env.APP_BASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    OFFICIAL_WEBSITE_URL;
  const base = canonicalizeUserFacingUrl(configured) || OFFICIAL_WEBSITE_URL;
  const cleanBase = base.startsWith("http") ? base : OFFICIAL_WEBSITE_URL;
  return `${cleanBase.replace(/\/$/, "")}/intern/offer/${encodeURIComponent(token)}`;
}

function formatOfferNumber(year: number, seq: number): string {
  return `HZ-OFR-${year}-${String(seq).padStart(6, "0")}`;
}

async function allocateNextOfferNumber(year: number): Promise<string> {
  if (isSupabaseConfigured()) {
    const supabase = await createPrivilegedOrServerSupabaseClient();
    const { data, error } = await supabase.rpc("next_offer_number", { p_year: year });
    if (!error && typeof data === "string" && isValidOfferNumber(data)) {
      return data;
    }
    if (!isLocalFallbackAllowed()) {
      throw new OfferDomainError(
        "sequence_unavailable",
        "Could not allocate unique offer number from database sequence. Run migration 20261218_internship_offers_agreements.sql first.",
        503
      );
    }
  }

  let release!: () => void;
  const prev = localOfferSequenceLock;
  localOfferSequenceLock = new Promise<void>((resolve) => {
    release = resolve;
  });
  await prev;
  try {
    const sequences = await readLocalCollection<SequenceRecord>("offer-sequences");
    const existing = sequences.find((s) => s.year === year);
    let nextVal = 1;
    if (existing) {
      existing.lastValue += 1;
      nextVal = existing.lastValue;
    } else {
      sequences.push({ year, lastValue: 1 });
    }
    await writeLocalCollection("offer-sequences", sequences);
    return formatOfferNumber(year, nextVal);
  } finally {
    release();
  }
}

async function storeOfferPdf(storagePath: string, pdfBytes: Uint8Array): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createPrivilegedOrServerSupabaseClient();
    const { error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(storagePath, Buffer.from(pdfBytes), {
        contentType: "application/pdf",
        upsert: true,
      });
    if (error && !isLocalFallbackAllowed()) {
      throw new OfferDomainError(
        "pdf_storage_failed",
        `Failed to store offer PDF: ${error.message}`,
        500
      );
    }
  }

  if (isLocalFallbackAllowed()) {
    const fileName = storagePath.replace(/[^a-zA-Z0-9._-]/g, "_");
    await mkdir(LOCAL_OFFER_PDF_DIR, { recursive: true });
    await writeFile(join(LOCAL_OFFER_PDF_DIR, fileName), Buffer.from(pdfBytes));
  }
}

async function readOfferPdfFromStorage(storagePath: string): Promise<Buffer> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createPrivilegedOrServerSupabaseClient();
      const { data, error } = await supabase.storage.from(STORAGE_BUCKET).download(storagePath);
      if (!error && data) {
        return Buffer.from(await data.arrayBuffer());
      }
    } catch {
      // fall through
    }
  }

  if (isLocalFallbackAllowed()) {
    const fileName = storagePath.replace(/[^a-zA-Z0-9._-]/g, "_");
    try {
      return await readFile(join(LOCAL_OFFER_PDF_DIR, fileName));
    } catch {
      // fall through
    }
  }

  throw new OfferDomainError("pdf_not_found", "Requested PDF document was not found.", 404);
}

async function defaultSendOfferEmail(
  payload: OfferEmailPayload
): Promise<{ ok: boolean; messageId?: string; error?: string }> {
  if (!isResendConfigured()) {
    return { ok: false, error: "RESEND_API_KEY is not configured." };
  }

  try {
    const body: Record<string, unknown> = {
      from: getCareersSenderAddress(),
      reply_to: getCareersReplyToAddress(),
      to: [payload.to],
      subject: payload.subject,
      html: brandEmail(payload.html),
    };
    if (payload.pdfBytes && payload.fileName) {
      body.attachments = [
        {
          filename: payload.fileName,
          content: Buffer.from(payload.pdfBytes).toString("base64"),
        },
      ];
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        ok: false,
        error: typeof data?.message === "string" ? data.message : `Resend HTTP ${response.status}`,
      };
    }
    return {
      ok: true,
      messageId: typeof data?.id === "string" ? data.id : undefined,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Network error delivering offer email.",
    };
  }
}

function mapDbRowToRecord(row: Record<string, unknown>): OfferRecord {
  return {
    id: String(row.id),
    offerNumber: String(row.offer_number),
    applicationId: row.application_id ? String(row.application_id) : null,
    internFullName: String(row.intern_full_name),
    internEmail: String(row.intern_email),
    department: String(row.department),
    positionTitle: String(row.position_title),
    internshipStartDate: String(row.internship_start_date).slice(0, 10),
    internshipEndDate: String(row.internship_end_date).slice(0, 10),
    durationDays: Number(row.duration_days),
    workMode: (row.work_mode as WorkMode) || "remote",
    weeklyHours: Number(row.weekly_hours || 20),
    compensationType: (row.compensation_type as CompensationType) || "unpaid",
    compensationNote: row.compensation_note ? String(row.compensation_note) : null,
    supervisorName: row.supervisor_name ? String(row.supervisor_name) : null,
    termsVersion: String(row.terms_version || OFFER_TERMS_VERSION),
    customNotes: row.custom_notes ? String(row.custom_notes) : null,
    tokenExpiresAt: String(row.token_expires_at),
    status: (row.status as OfferStatus) || "sent",
    viewedAt: row.viewed_at ? String(row.viewed_at) : null,
    acceptedTerms: Boolean(row.accepted_terms),
    acceptedNdaIp: Boolean(row.accepted_nda_ip),
    internSignedName: row.intern_signed_name ? String(row.intern_signed_name) : null,
    internSignedAt: row.intern_signed_at ? String(row.intern_signed_at) : null,
    internSignedIp: row.intern_signed_ip ? String(row.intern_signed_ip) : null,
    internSignedUserAgent: row.intern_signed_user_agent
      ? String(row.intern_signed_user_agent)
      : null,
    isUniversityStudent: Boolean(row.is_university_student),
    universityName: row.university_name ? String(row.university_name) : null,
    universityMajor: row.university_major ? String(row.university_major) : null,
    universityStudentId: row.university_student_id ? String(row.university_student_id) : null,
    universityCoordinatorName: row.university_coordinator_name
      ? String(row.university_coordinator_name)
      : null,
    universityCoordinatorEmail: row.university_coordinator_email
      ? String(row.university_coordinator_email)
      : null,
    universityLetterSentAt: row.university_letter_sent_at
      ? String(row.university_letter_sent_at)
      : null,
    universityLetterDeliveryStatus:
      (row.university_letter_delivery_status as UniversityLetterDeliveryStatus) || "not_sent",
    offerPdfPath: row.offer_pdf_path ? String(row.offer_pdf_path) : null,
    signedAgreementPdfPath: row.signed_agreement_pdf_path
      ? String(row.signed_agreement_pdf_path)
      : null,
    signedAgreementSha256: row.signed_agreement_sha256
      ? String(row.signed_agreement_sha256)
      : null,
    universityLetterPdfPath: row.university_letter_pdf_path
      ? String(row.university_letter_pdf_path)
      : null,
    deliveryStatus: (row.delivery_status as OfferRecord["deliveryStatus"]) || "not_sent",
    deliveryMessageId: row.delivery_message_id ? String(row.delivery_message_id) : null,
    deliveryError: row.delivery_error ? String(row.delivery_error) : null,
    createdBy: String(row.created_by),
    createdByEmail: String(row.created_by_email),
    revokedAt: row.revoked_at ? String(row.revoked_at) : null,
    revokedBy: row.revoked_by ? String(row.revoked_by) : null,
    revocationReason: row.revocation_reason ? String(row.revocation_reason) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function stripTokenHash(rec: LocalOfferStoredRecord): OfferRecord {
  const { signingTokenHash: _omit, ...rest } = rec;
  void _omit;
  return rest;
}

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    /internship_offers.*does not exist/i.test(error.message || "")
  );
}

export async function listInternshipOffers(filters?: {
  status?: string;
  search?: string;
}): Promise<{
  items: OfferRecord[];
  stats: OfferDashboardStats;
  migrationRequired?: boolean;
}> {
  let items: OfferRecord[] = [];
  let migrationRequired = false;

  if (isSupabaseConfigured()) {
    const supabase = await createPrivilegedOrServerSupabaseClient();
    const { data, error } = await supabase
      .from("internship_offers")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(400);

    if (error) {
      if (isMissingTableError(error)) {
        migrationRequired = true;
      }
    } else if (data) {
      items = data.map((row) => mapDbRowToRecord(row as Record<string, unknown>));
    }
  } else if (isLocalFallbackAllowed()) {
    const stored = await readLocalCollection<LocalOfferStoredRecord>("internship-offers");
    items = stored
      .map(stripTokenHash)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  const stats: OfferDashboardStats = {
    totalOffers: items.length,
    awaitingSignature: items.filter((o) => o.status === "sent" || o.status === "viewed").length,
    signedCount: items.filter((o) => o.status === "signed").length,
    universityStudentsCount: items.filter((o) => o.isUniversityStudent).length,
  };

  let filtered = items;
  if (filters?.status && filters.status !== "all") {
    filtered = filtered.filter((o) => o.status === filters.status);
  }
  if (filters?.search && filters.search.trim()) {
    const q = filters.search.trim().toLowerCase();
    filtered = filtered.filter(
      (o) =>
        o.offerNumber.toLowerCase().includes(q) ||
        o.internFullName.toLowerCase().includes(q) ||
        o.internEmail.toLowerCase().includes(q) ||
        o.department.toLowerCase().includes(q) ||
        o.positionTitle.toLowerCase().includes(q) ||
        (o.universityName || "").toLowerCase().includes(q)
    );
  }

  return { items: filtered, stats, migrationRequired };
}

export async function getOfferById(idOrNumber: string): Promise<OfferRecord | null> {
  const trimmed = idOrNumber.trim();
  if (!trimmed) return null;
  const isNum = isValidOfferNumber(trimmed);

  if (isSupabaseConfigured()) {
    const supabase = await createPrivilegedOrServerSupabaseClient();
    const query = supabase.from("internship_offers").select("*");
    const { data } = isNum
      ? await query.eq("offer_number", trimmed.toUpperCase()).maybeSingle()
      : await query.eq("id", trimmed).maybeSingle();
    return data ? mapDbRowToRecord(data as Record<string, unknown>) : null;
  }

  if (isLocalFallbackAllowed()) {
    const stored = await readLocalCollection<LocalOfferStoredRecord>("internship-offers");
    const found = stored.find((o) =>
      isNum ? o.offerNumber.toUpperCase() === trimmed.toUpperCase() : o.id === trimmed
    );
    return found ? stripTokenHash(found) : null;
  }

  return null;
}

export async function createInternshipOffer(
  actor: AuthActor,
  input: CreateOfferInput,
  options?: { emailSender?: OfferEmailSender }
): Promise<{ offer: OfferRecord; signingUrl: string }> {
  const settings = await getCertificateSettings();
  const issueYear = new Date().getUTCFullYear();
  const issueDate = new Date().toISOString().slice(0, 10);
  const now = new Date();
  const nowIso = now.toISOString();
  const expiresDays = Math.min(60, Math.max(1, input.expiresInDays || 14));
  const tokenExpiresAt = new Date(now.getTime() + expiresDays * 86_400_000).toISOString();

  const offerNumber = await allocateNextOfferNumber(issueYear);
  const id = randomUUID();
  const rawToken = generateSigningToken();
  const signingTokenHash = hashSigningToken(rawToken);
  const signingUrl = buildPublicOfferSigningUrl(rawToken);

  const durationDays = calculateDurationDays(input.startDate, input.endDate);
  const department = normalizeDepartmentForDocument(input.department);

  const offerPdfPath = `offers/${issueYear}/${offerNumber}-offer.pdf`;
  const { pdfBytes } = await renderOfferAgreementPdf({
    offerNumber,
    internFullName: input.internFullName,
    internEmail: input.internEmail,
    department,
    positionTitle: input.positionTitle,
    startDate: input.startDate,
    endDate: input.endDate,
    durationDays,
    workMode: input.workMode,
    weeklyHours: input.weeklyHours,
    compensationType: input.compensationType,
    compensationNote: input.compensationNote || null,
    supervisorName: input.supervisorName || null,
    customNotes: input.customNotes || null,
    issueDate,
    founderName: settings.founderName,
    founderTitle: settings.founderTitle,
  });

  await storeOfferPdf(offerPdfPath, pdfBytes);

  const record: LocalOfferStoredRecord = {
    id,
    offerNumber,
    applicationId: input.applicationId || null,
    internFullName: input.internFullName,
    internEmail: input.internEmail,
    department,
    positionTitle: input.positionTitle,
    internshipStartDate: input.startDate,
    internshipEndDate: input.endDate,
    durationDays,
    workMode: input.workMode,
    weeklyHours: input.weeklyHours,
    compensationType: input.compensationType,
    compensationNote: input.compensationNote || null,
    supervisorName: input.supervisorName || null,
    termsVersion: OFFER_TERMS_VERSION,
    customNotes: input.customNotes || null,
    signingTokenHash,
    tokenExpiresAt,
    status: "sent",
    viewedAt: null,
    acceptedTerms: false,
    acceptedNdaIp: false,
    internSignedName: null,
    internSignedAt: null,
    internSignedIp: null,
    internSignedUserAgent: null,
    isUniversityStudent: false,
    universityName: null,
    universityMajor: null,
    universityStudentId: null,
    universityCoordinatorName: null,
    universityCoordinatorEmail: null,
    universityLetterSentAt: null,
    universityLetterDeliveryStatus: "not_sent",
    offerPdfPath,
    signedAgreementPdfPath: null,
    signedAgreementSha256: null,
    universityLetterPdfPath: null,
    deliveryStatus: "not_sent",
    deliveryMessageId: null,
    deliveryError: null,
    createdBy: actor.id,
    createdByEmail: actor.email,
    revokedAt: null,
    revokedBy: null,
    revocationReason: null,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  if (isSupabaseConfigured()) {
    const supabase = await createPrivilegedOrServerSupabaseClient();
    const { error } = await supabase.from("internship_offers").insert({
      id: record.id,
      offer_number: record.offerNumber,
      application_id: record.applicationId,
      intern_full_name: record.internFullName,
      intern_email: record.internEmail,
      department: record.department,
      position_title: record.positionTitle,
      internship_start_date: record.internshipStartDate,
      internship_end_date: record.internshipEndDate,
      duration_days: record.durationDays,
      work_mode: record.workMode,
      weekly_hours: record.weeklyHours,
      compensation_type: record.compensationType,
      compensation_note: record.compensationNote,
      supervisor_name: record.supervisorName,
      terms_version: record.termsVersion,
      custom_notes: record.customNotes,
      signing_token_hash: record.signingTokenHash,
      token_expires_at: record.tokenExpiresAt,
      status: record.status,
      offer_pdf_path: record.offerPdfPath,
      delivery_status: record.deliveryStatus,
      created_by: record.createdBy,
      created_by_email: record.createdByEmail,
      created_at: record.createdAt,
      updated_at: record.updatedAt,
    });
    if (error) {
      throw new OfferDomainError("offer_persist_failed", error.message, 500);
    }
  } else if (isLocalFallbackAllowed()) {
    await withLocalOfferWriteLock(async () => {
      const existing = await readLocalCollection<LocalOfferStoredRecord>("internship-offers");
      await writeLocalCollection("internship-offers", [record, ...existing]);
    });
  }

  await recordAuditLog({
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.roleKey,
    module: "offers",
    action: "create",
    entityType: "internship_offer",
    entityId: record.offerNumber,
    outcome: "allowed",
    summary: `Created internship offer ${record.offerNumber} (${record.compensationType}) for ${record.internFullName}.`,
    metadata: {
      offerNumber: record.offerNumber,
      department: record.department,
      positionTitle: record.positionTitle,
      compensationType: record.compensationType,
    },
  });

  // Non-blocking Resend delivery
  if (input.sendEmail !== false) {
    const sender = options?.emailSender || defaultSendOfferEmail;
    const durationLabel = formatDurationLabel(record.durationDays);
    const emailHtml = `
      <p>Dear ${record.internFullName},</p>
      <p>Congratulations — <strong>HIRZEXA</strong> is pleased to offer you a place in the <strong>HIRZEXA Global Internship Program</strong> as <strong>${record.positionTitle}</strong> (${record.department}).</p>
      <p><strong>Offer Reference:</strong> ${record.offerNumber}<br/>
      <strong>Internship Period:</strong> ${formatLongDate(record.internshipStartDate)} – ${formatLongDate(record.internshipEndDate)} (${durationLabel})<br/>
      <strong>Schedule:</strong> ${formatWorkModeLabel(record.workMode)} · ${record.weeklyHours} hrs/week<br/>
      <strong>Compensation:</strong> ${formatCompensationLabel(record.compensationType, record.compensationNote)}</p>
      <p>Please review the offer terms, NDA &amp; Intellectual Property clauses, provide university coordinator details if you are a university student, and sign electronically at your secure link below:</p>
      <p><a href="${signingUrl}">${signingUrl}</a></p>
    `;
    const delivery = await sender({
      to: record.internEmail,
      subject: `HIRZEXA Internship Offer & Agreement (${record.offerNumber})`,
      html: emailHtml,
      pdfBytes,
      fileName: `${record.offerNumber}-Offer.pdf`,
    });
    record.deliveryStatus = delivery.ok ? "sent" : "failed";
    record.deliveryMessageId = delivery.messageId || null;
    record.deliveryError = delivery.ok ? null : delivery.error || "Email delivery failed.";

    await updateOfferFields(record.id, {
      delivery_status: record.deliveryStatus,
      delivery_message_id: record.deliveryMessageId,
      delivery_error: record.deliveryError,
    });
  }

  return { offer: stripTokenHash(record), signingUrl };
}

async function updateOfferFields(
  id: string,
  patch: Record<string, unknown>
): Promise<void> {
  const nowIso = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await createPrivilegedOrServerSupabaseClient();
    await supabase
      .from("internship_offers")
      .update({ ...patch, updated_at: nowIso })
      .eq("id", id);
    return;
  }

  if (isLocalFallbackAllowed()) {
    await withLocalOfferWriteLock(async () => {
      const existing = await readLocalCollection<LocalOfferStoredRecord>("internship-offers");
      const mapped = existing.map((item) => {
        if (item.id !== id) return item;
        const camelPatch: Partial<LocalOfferStoredRecord> = { updatedAt: nowIso };
        if ("status" in patch) camelPatch.status = patch.status as OfferStatus;
        if ("viewed_at" in patch) camelPatch.viewedAt = patch.viewed_at as string | null;
        if ("signing_token_hash" in patch) camelPatch.signingTokenHash = String(patch.signing_token_hash);
        if ("token_expires_at" in patch) camelPatch.tokenExpiresAt = String(patch.token_expires_at);
        if ("accepted_terms" in patch) camelPatch.acceptedTerms = Boolean(patch.accepted_terms);
        if ("accepted_nda_ip" in patch) camelPatch.acceptedNdaIp = Boolean(patch.accepted_nda_ip);
        if ("intern_signed_name" in patch) camelPatch.internSignedName = patch.intern_signed_name as string | null;
        if ("intern_signed_at" in patch) camelPatch.internSignedAt = patch.intern_signed_at as string | null;
        if ("intern_signed_ip" in patch) camelPatch.internSignedIp = patch.intern_signed_ip as string | null;
        if ("intern_signed_user_agent" in patch) camelPatch.internSignedUserAgent = patch.intern_signed_user_agent as string | null;
        if ("is_university_student" in patch) camelPatch.isUniversityStudent = Boolean(patch.is_university_student);
        if ("university_name" in patch) camelPatch.universityName = patch.university_name as string | null;
        if ("university_major" in patch) camelPatch.universityMajor = patch.university_major as string | null;
        if ("university_student_id" in patch) camelPatch.universityStudentId = patch.university_student_id as string | null;
        if ("university_coordinator_name" in patch) camelPatch.universityCoordinatorName = patch.university_coordinator_name as string | null;
        if ("university_coordinator_email" in patch) camelPatch.universityCoordinatorEmail = patch.university_coordinator_email as string | null;
        if ("signed_agreement_pdf_path" in patch) camelPatch.signedAgreementPdfPath = patch.signed_agreement_pdf_path as string | null;
        if ("signed_agreement_sha256" in patch) camelPatch.signedAgreementSha256 = patch.signed_agreement_sha256 as string | null;
        if ("university_letter_pdf_path" in patch) camelPatch.universityLetterPdfPath = patch.university_letter_pdf_path as string | null;
        if ("university_letter_sent_at" in patch) camelPatch.universityLetterSentAt = patch.university_letter_sent_at as string | null;
        if ("university_letter_delivery_status" in patch) camelPatch.universityLetterDeliveryStatus = patch.university_letter_delivery_status as UniversityLetterDeliveryStatus;
        if ("delivery_status" in patch) camelPatch.deliveryStatus = patch.delivery_status as OfferRecord["deliveryStatus"];
        if ("delivery_message_id" in patch) camelPatch.deliveryMessageId = patch.delivery_message_id as string | null;
        if ("delivery_error" in patch) camelPatch.deliveryError = patch.delivery_error as string | null;
        if ("revoked_at" in patch) camelPatch.revokedAt = patch.revoked_at as string | null;
        if ("revoked_by" in patch) camelPatch.revokedBy = patch.revoked_by as string | null;
        if ("revocation_reason" in patch) camelPatch.revocationReason = patch.revocation_reason as string | null;
        return { ...item, ...camelPatch };
      });
      await writeLocalCollection("internship-offers", mapped);
    });
  }
}

async function findOfferByRawToken(rawToken: string): Promise<OfferRecord | null> {
  const token = rawToken.trim();
  if (token.length < 16) return null;
  const hash = hashSigningToken(token);

  if (isSupabaseConfigured()) {
    const supabase = await createPrivilegedOrServerSupabaseClient();
    const { data } = await supabase
      .from("internship_offers")
      .select("*")
      .eq("signing_token_hash", hash)
      .maybeSingle();
    return data ? mapDbRowToRecord(data as Record<string, unknown>) : null;
  }

  if (isLocalFallbackAllowed()) {
    const stored = await readLocalCollection<LocalOfferStoredRecord>("internship-offers");
    const found = stored.find((o) => o.signingTokenHash === hash);
    return found ? stripTokenHash(found) : null;
  }

  return null;
}

export async function getPublicOfferByToken(rawToken: string): Promise<PublicOfferView> {
  const offer = await findOfferByRawToken(rawToken);
  if (!offer) {
    return { state: "not_found" };
  }

  if (offer.status === "revoked") {
    return { state: "revoked", offer: serializePublicOffer(offer) };
  }
  if (offer.status === "signed") {
    return { state: "already_signed", offer: serializePublicOffer(offer) };
  }
  if (offer.status === "expired" || new Date(offer.tokenExpiresAt).getTime() < Date.now()) {
    return { state: "expired", offer: serializePublicOffer(offer) };
  }

  if (offer.status === "sent") {
    const viewedAt = new Date().toISOString();
    await updateOfferFields(offer.id, { status: "viewed", viewed_at: viewedAt });
    offer.status = "viewed";
    offer.viewedAt = viewedAt;
  }

  return { state: "ready_to_sign", offer: serializePublicOffer(offer) };
}

function serializePublicOffer(offer: OfferRecord): NonNullable<PublicOfferView["offer"]> {
  return {
    offerNumber: offer.offerNumber,
    internFullName: offer.internFullName,
    internEmail: offer.internEmail,
    department: offer.department,
    positionTitle: offer.positionTitle,
    internshipStartDate: offer.internshipStartDate,
    internshipEndDate: offer.internshipEndDate,
    durationDays: offer.durationDays,
    durationLabel: formatDurationLabel(offer.durationDays),
    workMode: offer.workMode,
    weeklyHours: offer.weeklyHours,
    compensationType: offer.compensationType,
    compensationNote: offer.compensationNote,
    supervisorName: offer.supervisorName,
    termsVersion: offer.termsVersion,
    customNotes: offer.customNotes,
    tokenExpiresAt: offer.tokenExpiresAt,
    status: offer.status,
    internSignedName: offer.internSignedName,
    internSignedAt: offer.internSignedAt,
    signedAgreementSha256: offer.signedAgreementSha256,
    isUniversityStudent: offer.isUniversityStudent,
    universityName: offer.universityName,
    universityMajor: offer.universityMajor,
    universityCoordinatorName: offer.universityCoordinatorName,
    universityCoordinatorEmail: offer.universityCoordinatorEmail,
    clauses: buildOfferTermsClauses({
      internFullName: offer.internFullName,
      department: offer.department,
      positionTitle: offer.positionTitle,
      startDate: offer.internshipStartDate,
      endDate: offer.internshipEndDate,
      durationDays: offer.durationDays,
      workMode: offer.workMode,
      weeklyHours: offer.weeklyHours,
      compensationType: offer.compensationType,
      compensationNote: offer.compensationNote,
      supervisorName: offer.supervisorName,
    }),
  };
}

export async function signInternshipOfferByToken(
  rawToken: string,
  input: SignOfferInput,
  meta: { ip: string; userAgent: string },
  options?: { emailSender?: OfferEmailSender }
): Promise<OfferRecord> {
  const offer = await findOfferByRawToken(rawToken);
  if (!offer) {
    throw new OfferDomainError("not_found", "Signing invitation not found.", 404);
  }
  if (offer.status === "signed") {
    throw new OfferDomainError(
      "already_signed",
      "This internship agreement has already been signed.",
      409
    );
  }
  if (offer.status === "revoked") {
    throw new OfferDomainError("revoked", "This offer has been withdrawn by HIRZEXA.", 410);
  }
  if (offer.status === "expired" || new Date(offer.tokenExpiresAt).getTime() < Date.now()) {
    throw new OfferDomainError(
      "expired",
      "This signing link has expired. Ask HIRZEXA HR to generate a refreshed link.",
      410
    );
  }

  const base64Part = input.signatureDataUrl.replace(/^data:image\/png;base64,/, "");
  const sigPngBytes = Buffer.from(base64Part, "base64");
  if (sigPngBytes.length < 32) {
    throw new OfferDomainError("invalid_signature", "Provided signature image is empty.", 400);
  }

  const settings = await getCertificateSettings();
  const signedAt = new Date().toISOString();
  const year = offer.offerNumber.slice(7, 11);

  const signedPdfPath = `offers/${year}/${offer.offerNumber}-signed.pdf`;
  const { pdfBytes: signedPdfBytes, sha256: signedSha256 } = await renderOfferAgreementPdf({
    offerNumber: offer.offerNumber,
    internFullName: offer.internFullName,
    internEmail: offer.internEmail,
    department: offer.department,
    positionTitle: offer.positionTitle,
    startDate: offer.internshipStartDate,
    endDate: offer.internshipEndDate,
    durationDays: offer.durationDays,
    workMode: offer.workMode,
    weeklyHours: offer.weeklyHours,
    compensationType: offer.compensationType,
    compensationNote: offer.compensationNote,
    supervisorName: offer.supervisorName,
    customNotes: offer.customNotes,
    issueDate: offer.createdAt.slice(0, 10),
    founderName: settings.founderName,
    founderTitle: settings.founderTitle,
    internSignedName: input.internSignedName,
    internSignedAt: signedAt,
    internSignedIp: meta.ip,
    signaturePngBytes: sigPngBytes,
    isUniversityStudent: input.isUniversityStudent,
    universityName: input.universityName || null,
    universityMajor: input.universityMajor || null,
    universityStudentId: input.universityStudentId || null,
    universityCoordinatorName: input.universityCoordinatorName || null,
    universityCoordinatorEmail: input.universityCoordinatorEmail || null,
  });

  await storeOfferPdf(signedPdfPath, signedPdfBytes);

  let universityLetterPdfPath: string | null = null;
  const universityDeliveryStatus: UniversityLetterDeliveryStatus = input.isUniversityStudent
    ? "not_sent"
    : "skipped_no_coordinator";

  if (
    input.isUniversityStudent &&
    input.universityName &&
    input.universityCoordinatorName &&
    input.universityCoordinatorEmail
  ) {
    universityLetterPdfPath = `offers/${year}/${offer.offerNumber}-university-confirmation.pdf`;
    const uniLetter = await renderUniversityConfirmationPdf({
      offerNumber: offer.offerNumber,
      internFullName: offer.internFullName,
      internEmail: offer.internEmail,
      department: offer.department,
      positionTitle: offer.positionTitle,
      startDate: offer.internshipStartDate,
      endDate: offer.internshipEndDate,
      durationDays: offer.durationDays,
      workMode: offer.workMode,
      weeklyHours: offer.weeklyHours,
      compensationType: offer.compensationType,
      supervisorName: offer.supervisorName,
      issueDate: signedAt.slice(0, 10),
      universityName: input.universityName,
      universityMajor: input.universityMajor || null,
      universityStudentId: input.universityStudentId || null,
      coordinatorName: input.universityCoordinatorName,
      coordinatorEmail: input.universityCoordinatorEmail,
      founderName: settings.founderName,
      founderTitle: settings.founderTitle,
    });
    await storeOfferPdf(universityLetterPdfPath, uniLetter.pdfBytes);
  }

  await updateOfferFields(offer.id, {
    status: "signed",
    accepted_terms: true,
    accepted_nda_ip: true,
    intern_signed_name: input.internSignedName,
    intern_signed_at: signedAt,
    intern_signed_ip: meta.ip.slice(0, 64),
    intern_signed_user_agent: meta.userAgent.slice(0, 240),
    is_university_student: input.isUniversityStudent,
    university_name: input.isUniversityStudent ? input.universityName || null : null,
    university_major: input.isUniversityStudent ? input.universityMajor || null : null,
    university_student_id: input.isUniversityStudent ? input.universityStudentId || null : null,
    university_coordinator_name: input.isUniversityStudent
      ? input.universityCoordinatorName || null
      : null,
    university_coordinator_email: input.isUniversityStudent
      ? input.universityCoordinatorEmail || null
      : null,
    signed_agreement_pdf_path: signedPdfPath,
    signed_agreement_sha256: signedSha256,
    university_letter_pdf_path: universityLetterPdfPath,
    university_letter_delivery_status: universityDeliveryStatus,
  });

  await recordAuditLog({
    actorId: offer.internEmail,
    actorEmail: offer.internEmail,
    actorRole: "intern_candidate",
    module: "offers",
    action: "sign",
    entityType: "internship_offer",
    entityId: offer.offerNumber,
    outcome: "allowed",
    summary: `${input.internSignedName} electronically signed ${offer.offerNumber}${input.isUniversityStudent && input.universityName ? ` (University: ${input.universityName})` : ""}.`,
    metadata: {
      offerNumber: offer.offerNumber,
      signedSha256Prefix: signedSha256.slice(0, 16),
      isUniversityStudent: input.isUniversityStudent,
      universityName: input.universityName || null,
      ip: meta.ip,
    },
  });

  // Non-blocking signed agreement receipt to intern
  const sender = options?.emailSender || defaultSendOfferEmail;
  await sender({
    to: offer.internEmail,
    subject: `Signed Internship Agreement Copy — HIRZEXA (${offer.offerNumber})`,
    html: `
      <p>Dear ${input.internSignedName},</p>
      <p>Thank you for signing your HIRZEXA Internship Offer &amp; Confidentiality Agreement (<strong>${offer.offerNumber}</strong>).</p>
      <p>Your dual-signed PDF copy is attached for your records (Document Fingerprint: <code>${signedSha256.slice(0, 16)}</code>).</p>
    `,
    pdfBytes: signedPdfBytes,
    fileName: `${offer.offerNumber}-Signed-Agreement.pdf`,
  }).catch(() => {});

  const refreshed = await getOfferById(offer.id);
  return refreshed || { ...offer, status: "signed", internSignedName: input.internSignedName };
}

export async function regenerateOfferSigningLink(
  actor: AuthActor,
  idOrNumber: string,
  options?: { sendEmail?: boolean; emailSender?: OfferEmailSender }
): Promise<{ offer: OfferRecord; signingUrl: string }> {
  const offer = await getOfferById(idOrNumber);
  if (!offer) {
    throw new OfferDomainError("not_found", "Offer not found.", 404);
  }
  if (offer.status === "signed") {
    throw new OfferDomainError("already_signed", "Signed agreements cannot rotate signing links.", 409);
  }
  if (offer.status === "revoked") {
    throw new OfferDomainError("revoked", "Revoked offers cannot generate a new link.", 410);
  }

  const rawToken = generateSigningToken();
  const tokenHash = hashSigningToken(rawToken);
  const signingUrl = buildPublicOfferSigningUrl(rawToken);
  const tokenExpiresAt = new Date(Date.now() + 14 * 86_400_000).toISOString();

  await updateOfferFields(offer.id, {
    signing_token_hash: tokenHash,
    token_expires_at: tokenExpiresAt,
    status: "sent",
  });

  if (options?.sendEmail) {
    const sender = options.emailSender || defaultSendOfferEmail;
    const delivery = await sender({
      to: offer.internEmail,
      subject: `HIRZEXA Internship Offer — Updated Signing Link (${offer.offerNumber})`,
      html: `
        <p>Dear ${offer.internFullName},</p>
        <p>Here is your refreshed secure link to review and sign your HIRZEXA Internship Offer &amp; Agreement (<strong>${offer.offerNumber}</strong>):</p>
        <p><a href="${signingUrl}">${signingUrl}</a></p>
      `,
    });
    await updateOfferFields(offer.id, {
      delivery_status: delivery.ok ? "sent" : "failed",
      delivery_message_id: delivery.messageId || null,
      delivery_error: delivery.ok ? null : delivery.error || "Email delivery failed.",
    });
  }

  await recordAuditLog({
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.roleKey,
    module: "offers",
    action: "regenerate_link",
    entityType: "internship_offer",
    entityId: offer.offerNumber,
    outcome: "allowed",
    summary: `Generated fresh signing link for ${offer.offerNumber}.`,
  });

  const updated = (await getOfferById(offer.id)) || offer;
  return { offer: updated, signingUrl };
}

export async function revokeInternshipOffer(
  actor: AuthActor,
  idOrNumber: string,
  reason: string
): Promise<OfferRecord> {
  const offer = await getOfferById(idOrNumber);
  if (!offer) {
    throw new OfferDomainError("not_found", "Offer not found.", 404);
  }
  if (offer.status === "signed") {
    throw new OfferDomainError(
      "already_signed",
      "Signed agreements are preserved historically and cannot be revoked.",
      409
    );
  }
  if (offer.status === "revoked") {
    throw new OfferDomainError("already_revoked", "This offer is already revoked.", 409);
  }

  const revokedAt = new Date().toISOString();
  await updateOfferFields(offer.id, {
    status: "revoked",
    revoked_at: revokedAt,
    revoked_by: actor.email,
    revocation_reason: reason,
  });

  await recordAuditLog({
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.roleKey,
    module: "offers",
    action: "revoke",
    entityType: "internship_offer",
    entityId: offer.offerNumber,
    outcome: "allowed",
    summary: `Revoked internship offer ${offer.offerNumber} (${reason}).`,
  });

  return (await getOfferById(offer.id)) || { ...offer, status: "revoked" };
}

export async function sendUniversityConfirmationEmail(
  actor: AuthActor,
  idOrNumber: string,
  options?: { emailSender?: OfferEmailSender }
): Promise<OfferRecord> {
  const offer = await getOfferById(idOrNumber);
  if (!offer) {
    throw new OfferDomainError("not_found", "Offer not found.", 404);
  }
  if (
    !offer.isUniversityStudent ||
    !offer.universityName ||
    !offer.universityCoordinatorName ||
    !offer.universityCoordinatorEmail
  ) {
    throw new OfferDomainError(
      "missing_university_coordinator",
      "University coordinator details are not present on this offer.",
      400
    );
  }

  const pdfBuffer = await getOfferPdfBytes(offer, "university");
  const sender = options?.emailSender || defaultSendOfferEmail;
  const delivery = await sender({
    to: offer.universityCoordinatorEmail,
    subject: `HIRZEXA Official Internship Confirmation — ${offer.internFullName} (${offer.offerNumber})`,
    html: `
      <p>Dear ${offer.universityCoordinatorName},</p>
      <p>Please find attached the official <strong>HIRZEXA Internship Acceptance &amp; Enrollment Confirmation Letter</strong> for your student <strong>${offer.internFullName}</strong> (${offer.universityName}).</p>
      <p><strong>Position:</strong> ${offer.positionTitle} (${offer.department})<br/>
      <strong>Period:</strong> ${formatLongDate(offer.internshipStartDate)} – ${formatLongDate(offer.internshipEndDate)}<br/>
      <strong>Weekly Schedule:</strong> ${offer.weeklyHours} hrs/week (${formatWorkModeLabel(offer.workMode)})</p>
      <p>For academic evaluation or verification inquiries, please reply to this message or contact <a href="mailto:careers@hirzexa.com">careers@hirzexa.com</a>.</p>
    `,
    pdfBytes: pdfBuffer,
    fileName: `${offer.offerNumber}-University-Confirmation.pdf`,
  });

  const sentAt = delivery.ok ? new Date().toISOString() : offer.universityLetterSentAt;
  const deliveryStatus: UniversityLetterDeliveryStatus = delivery.ok ? "sent" : "failed";

  await updateOfferFields(offer.id, {
    university_letter_sent_at: sentAt,
    university_letter_delivery_status: deliveryStatus,
    ...(delivery.error ? { delivery_error: delivery.error } : {}),
  });

  await recordAuditLog({
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.roleKey,
    module: "offers",
    action: "send_university_letter",
    entityType: "internship_offer",
    entityId: offer.offerNumber,
    outcome: delivery.ok ? "allowed" : "error",
    summary: delivery.ok
      ? `Sent university confirmation letter for ${offer.internFullName} to ${offer.universityCoordinatorEmail}.`
      : `Failed to email university coordinator (${delivery.error || "email provider not configured"}).`,
  });

  if (!delivery.ok) {
    throw new OfferDomainError(
      "university_email_failed",
      delivery.error || "Could not send email to university coordinator.",
      502
    );
  }

  return (await getOfferById(offer.id)) || offer;
}

export async function getOfferPdfBytes(
  offer: OfferRecord,
  kind: "offer" | "signed" | "university"
): Promise<Buffer> {
  if (kind === "signed") {
    if (!offer.signedAgreementPdfPath) {
      throw new OfferDomainError(
        "not_signed_yet",
        "Signed agreement PDF is generated only after the intern signs.",
        404
      );
    }
    return readOfferPdfFromStorage(offer.signedAgreementPdfPath);
  }

  if (kind === "university") {
    if (!offer.universityLetterPdfPath) {
      throw new OfferDomainError(
        "no_university_letter",
        "No university coordination letter exists for this offer.",
        404
      );
    }
    return readOfferPdfFromStorage(offer.universityLetterPdfPath);
  }

  if (offer.offerPdfPath) {
    try {
      return await readOfferPdfFromStorage(offer.offerPdfPath);
    } catch {
      // fall through and re-render offer draft PDF safely
    }
  }

  const settings = await getCertificateSettings();
  const { pdfBytes } = await renderOfferAgreementPdf({
    offerNumber: offer.offerNumber,
    internFullName: offer.internFullName,
    internEmail: offer.internEmail,
    department: offer.department,
    positionTitle: offer.positionTitle,
    startDate: offer.internshipStartDate,
    endDate: offer.internshipEndDate,
    durationDays: offer.durationDays,
    workMode: offer.workMode,
    weeklyHours: offer.weeklyHours,
    compensationType: offer.compensationType,
    compensationNote: offer.compensationNote,
    supervisorName: offer.supervisorName,
    customNotes: offer.customNotes,
    issueDate: offer.createdAt.slice(0, 10),
    founderName: settings.founderName,
    founderTitle: settings.founderTitle,
  });
  return Buffer.from(pdfBytes);
}

export async function getPublicOfferByTokenAndPdf(
  rawToken: string,
  kind: "offer" | "signed" | "university"
): Promise<{ offer: OfferRecord; pdfBytes: Buffer }> {
  const offer = await findOfferByRawToken(rawToken);
  if (!offer) {
    throw new OfferDomainError("not_found", "Offer record not found.", 404);
  }
  if (offer.status === "revoked") {
    throw new OfferDomainError("revoked", "This offer has been revoked.", 410);
  }
  if (
    offer.status !== "signed" &&
    (offer.status === "expired" || new Date(offer.tokenExpiresAt).getTime() < Date.now())
  ) {
    throw new OfferDomainError("expired", "This offer link has expired.", 410);
  }
  const pdfBytes = await getOfferPdfBytes(offer, kind);
  return { offer, pdfBytes };
}
