import type {
  CertificateSettings,
  CertificateType,
  CompletionEligibility,
  InternCandidateMatch,
} from "./types";

export const COMPLETION_MIN_SCORE = 70;

export const DEFAULT_CERTIFICATE_SETTINGS: CertificateSettings = {
  companyDisplayName: "HIRZEXA",
  companyTagline: "AI & SOFTWARE ENGINEERING",
  websiteUrl: "https://hirzexa.com",
  issuerName: "HIRZEXA",
  founderName: "Hassan Alwaqedi",
  founderTitle: "Founder & CEO",
  signatureAssetPath: "/brand/v2/founder-signature.png",
  brandLogoPath: "/brand/v2/hirzexa-mark.png",
  defaultLanguage: "en",
  defaultTemplate: "hirzexa-classic-a4-landscape",
  verificationBaseUrl: "https://hirzexa.com/verify",
  defaultProgramName: "GLOBAL INTERNSHIP PROGRAM",
  defaultProgramDescription:
    "During this program, the recipient participated in practical assignments, contributed to project-based activities, and demonstrated professional competencies under the supervision of HIRZEXA.",
  updatedBy: null,
  updatedAt: new Date(0).toISOString(),
};

/**
 * Calculates inclusive internship duration in calendar days.
 */
export function calculateDurationDays(startDate: string, endDate: string): number {
  const startMs = Date.parse(`${startDate}T00:00:00Z`);
  const endMs = Date.parse(`${endDate}T00:00:00Z`);
  if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs < startMs) {
    throw new Error("Invalid internship date range.");
  }
  const diffDays = Math.round((endMs - startMs) / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(1, diffDays);
}

/**
 * Formats calendar duration into a clean international credential string.
 */
export function formatDurationLabel(durationDays: number): string {
  if (durationDays >= 60) {
    const months = Math.max(1, Math.round(durationDays / 30.4375));
    return `${months} ${months === 1 ? "Month" : "Months"} (${durationDays} Days)`;
  }
  if (durationDays >= 14) {
    const weeks = Math.max(1, Math.round(durationDays / 7));
    return `${weeks} ${weeks === 1 ? "Week" : "Weeks"} (${durationDays} Days)`;
  }
  return `${durationDays} ${durationDays === 1 ? "Day" : "Days"}`;
}

export function formatLongDate(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function getCertificateTypeTitle(type: CertificateType): string {
  switch (type) {
    case "completion":
      return "CERTIFICATE OF INTERNSHIP COMPLETION";
    case "experience_letter":
      return "INTERNSHIP EXPERIENCE LETTER";
    case "achievement":
      return "CERTIFICATE OF ACHIEVEMENT";
    case "recommendation":
      return "LETTER OF RECOMMENDATION";
  }
}

export function getCertificateTypeLabel(type: CertificateType): string {
  switch (type) {
    case "completion":
      return "Certificate of Internship Completion";
    case "experience_letter":
      return "Internship Experience Letter";
    case "achievement":
      return "Certificate of Achievement";
    case "recommendation":
      return "Letter of Recommendation";
  }
}

export function buildVerificationUrl(baseUrl: string, certificateNumber: string): string {
  const cleanBase = baseUrl.trim().replace(/\/+$/, "");
  return `${cleanBase}/${encodeURIComponent(certificateNumber.trim().toUpperCase())}`;
}

/**
 * Enforces Section 5 completion criteria honestly:
 * - Certificate of Internship Completion requires:
 *   1) Existing intern record
 *   2) Verified start & end dates
 *   3) Supervisor confirmation
 *   4) Final evaluation score >= 70/100
 *   5) Required project submission (when applicable to the track)
 * - Experience Letter can always be issued for verified dates without falsely
 *   implying completion.
 * - Achievement requires separately documented competencies or final project.
 */
export function evaluateCompletionEligibility(
  candidate: InternCandidateMatch | null,
  startDate: string,
  endDate: string
): CompletionEligibility {
  const missingCriteria: string[] = [];

  const durationDays = calculateDurationDays(startDate, endDate);
  if (durationDays < 1) {
    missingCriteria.push("Verified internship start and end dates are required.");
  }

  if (!candidate) {
    missingCriteria.push("No existing intern profile found in HR/recruitment records.");
    missingCriteria.push("Supervisor confirmation is not recorded.");
    missingCriteria.push("Final evaluation score (minimum 70/100) is not recorded.");
  } else {
    if (!candidate.supervisorConfirmed) {
      missingCriteria.push("Supervisor confirmation is not recorded.");
    }
    if (candidate.evaluationScore === null || candidate.evaluationScore === undefined) {
      missingCriteria.push("Final evaluation record is missing.");
    } else if (candidate.evaluationScore < COMPLETION_MIN_SCORE) {
      missingCriteria.push(
        `Final evaluation score (${candidate.evaluationScore}/100) is below the required passing threshold (${COMPLETION_MIN_SCORE}/100).`
      );
    }
    if (candidate.projectRequired && !candidate.projectSubmitted) {
      missingCriteria.push("Required internship project submission is not documented.");
    }
  }

  const eligibleForCompletion = missingCriteria.length === 0;
  const eligibleForAchievement = Boolean(
    candidate && (candidate.competencies.length > 0 || Boolean(candidate.finalProject))
  );

  return {
    eligibleForCompletion,
    eligibleForExperienceLetter: true,
    eligibleForAchievement,
    recommendedType: eligibleForCompletion ? "completion" : "experience_letter",
    missingCriteria,
  };
}

export function buildCertificateDescription(
  type: CertificateType,
  settings: CertificateSettings
): string {
  switch (type) {
    case "completion":
      return settings.defaultProgramDescription;
    case "experience_letter":
      return `This letter confirms that the recipient participated in an internship engagement with ${settings.companyDisplayName} during the period stated above. This document verifies actual participation and internship dates.`;
    case "achievement":
      return `In recognition of assessed technical competencies and documented project contributions completed during the ${settings.companyDisplayName} Global Internship Program.`;
    case "recommendation":
      return `Issued following manual leadership review and approval, recognizing the recipient's verified contributions and professional conduct during their engagement with ${settings.companyDisplayName}.`;
  }
}

export function formatCertificateNumber(year: number, sequence: number): string {
  return `HZ-${year}-${String(sequence).padStart(6, "0")}`;
}
