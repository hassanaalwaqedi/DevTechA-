import { z } from "zod";
import { sanitizePdfText, toWinAnsiSafe } from "@/lib/certificates/validation";
import { OFFER_COMPENSATION_TYPES, OFFER_WORK_MODES } from "./types";

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const OFFER_NUMBER_RE = /^HZ-OFR-\d{4}-\d{6}$/;

const ARABIC_DEPARTMENT_MAP: Array<[RegExp, string]> = [
  [/التسويق\s+والنمو|تسويق/i, "Marketing & Growth"],
  [/تطوير\s+الأعمال|العمليات/i, "Business Operations & Growth"],
  [/الذكاء\s+الاصطناعي|الهندسة|تطوير\s+البرمجيات/i, "AI & Software Engineering"],
  [/الموارد\s+البشرية/i, "People & Talent Operations"],
  [/التصميم|المنتج/i, "Product & Design"],
  [/المبيعات/i, "Business Development"],
];

/**
 * Normalizes known Arabic department strings from recruitment/jobs records into
 * English corporate equivalents for official English PDFs & WinAnsi fonts.
 */
export function normalizeDepartmentForDocument(raw: string | null | undefined): string {
  const cleaned = sanitizePdfText(raw || "", 120);
  if (!cleaned) return "AI & Software Engineering";
  for (const [pattern, mapped] of ARABIC_DEPARTMENT_MAP) {
    if (pattern.test(cleaned)) {
      return mapped;
    }
  }
  const winAnsi = toWinAnsiSafe(cleaned);
  return winAnsi || "AI & Software Engineering";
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

export const createOfferSchema = z
  .object({
    applicationId: z.string().uuid().optional().nullable(),
    internFullName: z
      .string()
      .trim()
      .min(2, "Intern full legal name must be at least 2 characters.")
      .max(140)
      .transform((s) => sanitizePdfText(s, 140)),
    internEmail: z.string().trim().email("Enter a valid intern email address.").max(180),
    department: z
      .string()
      .trim()
      .min(2, "Department is required.")
      .max(120)
      .transform((s) => normalizeDepartmentForDocument(s)),
    positionTitle: z
      .string()
      .trim()
      .min(2, "Position title is required.")
      .max(140)
      .transform((s) => sanitizePdfText(s, 140)),
    startDate: isoDateSchema,
    endDate: isoDateSchema,
    workMode: z.enum(OFFER_WORK_MODES).default("remote"),
    weeklyHours: z.coerce.number().int().min(1).max(45).default(20),
    compensationType: z.enum(OFFER_COMPENSATION_TYPES).default("unpaid"),
    compensationNote: z
      .string()
      .trim()
      .max(240)
      .optional()
      .nullable()
      .transform((s) => (s ? sanitizePdfText(s, 240) : null)),
    supervisorName: z
      .string()
      .trim()
      .max(120)
      .optional()
      .nullable()
      .transform((s) => (s ? sanitizePdfText(s, 120) : null)),
    customNotes: z
      .string()
      .trim()
      .max(600)
      .optional()
      .nullable()
      .transform((s) => (s ? sanitizePdfText(s, 600) : null)),
    expiresInDays: z.coerce.number().int().min(1).max(60).optional().default(14),
    sendEmail: z.boolean().optional().default(true),
  })
  .refine((data) => data.endDate >= data.startDate, {
    message: "Internship end date must be on or after the start date.",
    path: ["endDate"],
  });

export const signOfferSchema = z
  .object({
    acceptedTerms: z.literal(true, {
      error: "You must review and accept the Internship Offer and Compensation Terms.",
    }),
    acceptedNdaIp: z.literal(true, {
      error: "You must agree to the Confidentiality (NDA) and Intellectual Property clauses.",
    }),
    internSignedName: z
      .string()
      .trim()
      .min(2, "Please type your full legal name.")
      .max(140)
      .transform((s) => sanitizePdfText(s, 140)),
    signatureDataUrl: z
      .string()
      .trim()
      .min(32, "Please provide your signature on the signature pad.")
      .max(300_000, "Signature image is too large.")
      .refine((v) => /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(v), {
        message: "Signature must be a valid PNG drawing.",
      }),
    isUniversityStudent: z.boolean().default(false),
    universityName: z
      .string()
      .trim()
      .max(180)
      .optional()
      .nullable()
      .transform((s) => (s ? sanitizePdfText(s, 180) : null)),
    universityMajor: z
      .string()
      .trim()
      .max(140)
      .optional()
      .nullable()
      .transform((s) => (s ? sanitizePdfText(s, 140) : null)),
    universityStudentId: z
      .string()
      .trim()
      .max(64)
      .optional()
      .nullable()
      .transform((s) => (s ? sanitizePdfText(s, 64) : null)),
    universityCoordinatorName: z
      .string()
      .trim()
      .max(140)
      .optional()
      .nullable()
      .transform((s) => (s ? sanitizePdfText(s, 140) : null)),
    universityCoordinatorEmail: z
      .string()
      .trim()
      .max(180)
      .optional()
      .nullable()
      .transform((s) => (s ? s.trim() : null)),
  })
  .superRefine((val, ctx) => {
    if (val.isUniversityStudent) {
      if (!val.universityName || val.universityName.length < 2) {
        ctx.addIssue({
          code: "custom",
          path: ["universityName"],
          message: "University name is required for enrolled university students.",
        });
      }
      if (!val.universityCoordinatorName || val.universityCoordinatorName.length < 2) {
        ctx.addIssue({
          code: "custom",
          path: ["universityCoordinatorName"],
          message: "University coordinator or academic advisor name is required.",
        });
      }
      if (
        !val.universityCoordinatorEmail ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.universityCoordinatorEmail)
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["universityCoordinatorEmail"],
          message: "Provide a valid official email address for your university coordinator.",
        });
      }
    }
  });

export const revokeOfferSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(5, "Provide a brief reason for voiding this offer (at least 5 characters).")
    .max(500)
    .transform((s) => sanitizePdfText(s, 500)),
});

export function isValidOfferNumber(val: string): boolean {
  return OFFER_NUMBER_RE.test(val.trim().toUpperCase());
}
