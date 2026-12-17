import { z } from "zod";
import { CERTIFICATE_TYPES } from "./types";

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const CERTIFICATE_NUMBER_RE = /^HZ-\d{4}-\d{6}$/;

/**
 * Strips control characters, zero-width glyphs, and collapses whitespace so
 * user-supplied strings are safe to render in PDF streams and HTML templates.
 */
export function sanitizePdfText(raw: string, maxLen = 240): string {
  return raw
    .replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200D\uFEFF]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

/**
 * Normalizes text for WinAnsi PDF standard fonts (pdf-lib StandardFonts)
 * while preserving readable Latin/punctuation characters safely.
 */
export function toWinAnsiSafe(raw: string): string {
  return sanitizePdfText(raw, 600)
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2022/g, "*")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isValidIsoDate(val: string): boolean {
  if (!ISO_DATE_RE.test(val)) return false;
  const parsed = new Date(`${val}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  return parsed.toISOString().slice(0, 10) === val;
}

const isoDateSchema = z
  .string()
  .trim()
  .refine(isValidIsoDate, { message: "Date must be a valid YYYY-MM-DD value." });

export const threeInputRequestSchema = z
  .object({
    internFullName: z
      .string()
      .trim()
      .min(2, "Intern full name must be at least 2 characters.")
      .max(140, "Intern full name is too long.")
      .transform((s) => sanitizePdfText(s, 140)),
    startDate: isoDateSchema,
    endDate: isoDateSchema,
    selectedCandidateKey: z.string().trim().max(160).optional().nullable(),
    certificateType: z.enum(CERTIFICATE_TYPES).optional(),
    manualRecommendationApproved: z.boolean().optional(),
    includePdfPreview: z.boolean().optional(),
  })
  .refine((data) => data.endDate >= data.startDate, {
    message: "Internship end date must be on or after the start date.",
    path: ["endDate"],
  });

export const issueCertificateSchema = threeInputRequestSchema.and(
  z.object({
    confirmedPreview: z.literal(true, {
      error: "Administrator must confirm the final preview before issuing.",
    }),
    sendEmail: z.boolean().optional().default(true),
  })
);

export const revokeCertificateSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(5, "Please provide a brief revocation reason (at least 5 characters).")
    .max(500, "Revocation reason is too long.")
    .transform((s) => sanitizePdfText(s, 500)),
});

export const replaceCertificateSchema = z
  .object({
    internFullName: z
      .string()
      .trim()
      .min(2)
      .max(140)
      .transform((s) => sanitizePdfText(s, 140)),
    startDate: isoDateSchema,
    endDate: isoDateSchema,
    selectedCandidateKey: z.string().trim().max(160).optional().nullable(),
    certificateType: z.enum(CERTIFICATE_TYPES).optional(),
    manualRecommendationApproved: z.boolean().optional(),
    revocationReason: z
      .string()
      .trim()
      .min(5, "Provide a reason for revoking the previous certificate.")
      .max(500)
      .transform((s) => sanitizePdfText(s, 500)),
    confirmedPreview: z.literal(true),
    sendEmail: z.boolean().optional().default(true),
  })
  .refine((data) => data.endDate >= data.startDate, {
    message: "Internship end date must be on or after the start date.",
    path: ["endDate"],
  });

export const certificateSettingsUpdateSchema = z.object({
  companyDisplayName: z.string().trim().min(2).max(80).transform((s) => sanitizePdfText(s, 80)),
  companyTagline: z.string().trim().min(2).max(120).transform((s) => sanitizePdfText(s, 120)),
  websiteUrl: z.string().trim().url().refine((u) => u.startsWith("https://"), {
    message: "Website URL must use https://",
  }),
  issuerName: z.string().trim().min(2).max(100).transform((s) => sanitizePdfText(s, 100)),
  founderName: z.string().trim().min(2).max(100).transform((s) => sanitizePdfText(s, 100)),
  founderTitle: z.string().trim().min(2).max(100).transform((s) => sanitizePdfText(s, 100)),
  signatureAssetPath: z.string().trim().max(260).nullable().optional(),
  defaultTemplate: z.string().trim().min(2).max(80),
  verificationBaseUrl: z
    .string()
    .trim()
    .url()
    .refine((u) => u.startsWith("https://"), {
      message: "Verification base URL must use https://",
    }),
  defaultProgramName: z.string().trim().min(2).max(120).transform((s) => sanitizePdfText(s, 120)),
  defaultProgramDescription: z
    .string()
    .trim()
    .min(20)
    .max(700)
    .transform((s) => sanitizePdfText(s, 700)),
});

export function isValidCertificateNumber(value: string): boolean {
  return CERTIFICATE_NUMBER_RE.test(value.trim().toUpperCase());
}
