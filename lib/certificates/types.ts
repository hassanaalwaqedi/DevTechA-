export const CERTIFICATE_TYPES = [
  "completion",
  "experience_letter",
  "achievement",
  "recommendation",
] as const;

export type CertificateType = (typeof CERTIFICATE_TYPES)[number];

export const CERTIFICATE_STATUSES = ["valid", "revoked"] as const;
export type CertificateStatus = (typeof CERTIFICATE_STATUSES)[number];

export type DeliveryStatus = "not_sent" | "sent" | "failed" | "skipped_no_email";

export interface CertificateSettings {
  companyDisplayName: string;
  companyTagline: string;
  websiteUrl: string;
  issuerName: string;
  founderName: string;
  founderTitle: string;
  signatureAssetPath: string | null;
  brandLogoPath: string;
  defaultLanguage: "en";
  defaultTemplate: string;
  verificationBaseUrl: string;
  defaultProgramName: string;
  defaultProgramDescription: string;
  updatedBy: string | null;
  updatedAt: string;
}

export interface InternCandidateMatch {
  candidateKey: string;
  sourceType: "employee" | "application" | "evaluation";
  sourceId: string;
  internId: string | null;
  fullName: string;
  email: string | null;
  department: string | null;
  position: string | null;
  supervisor: string | null;
  supervisorConfirmed: boolean;
  evaluationScore: number | null;
  competencies: string[];
  finalProject: string | null;
  projectSubmitted: boolean;
  projectRequired: boolean;
  matchConfidence: "exact" | "partial";
}

export interface InternLookupResult {
  query: string;
  status: "matched" | "ambiguous" | "not_found";
  selected: InternCandidateMatch | null;
  candidates: InternCandidateMatch[];
}

export interface CompletionEligibility {
  eligibleForCompletion: boolean;
  eligibleForExperienceLetter: boolean;
  eligibleForAchievement: boolean;
  recommendedType: CertificateType;
  missingCriteria: string[];
}

export interface CertificatePreviewPayload {
  internFullName: string;
  certificateType: CertificateType;
  certificateTitle: string;
  programName: string;
  department: string | null;
  position: string | null;
  startDate: string;
  endDate: string;
  durationDays: number;
  durationLabel: string;
  issueDate: string;
  description: string;
  supervisor: string | null;
  competencies: string[];
  finalProject: string | null;
  evaluationScore: number | null;
  internEmail: string | null;
  lookupStatus: InternLookupResult["status"];
  selectedCandidate: InternCandidateMatch | null;
  candidates: InternCandidateMatch[];
  eligibility: CompletionEligibility;
  issuer: {
    companyDisplayName: string;
    companyTagline: string;
    issuerName: string;
    founderName: string;
    founderTitle: string;
    websiteUrl: string;
    verificationBaseUrl: string;
  };
  previewPdfBase64?: string;
}

export interface CertificateRecord {
  id: string;
  certificateNumber: string;
  internId: string | null;
  internSourceType: "employee" | "application" | "evaluation" | null;
  internSourceId: string | null;
  internNameSnapshot: string;
  internEmailSnapshot: string | null;
  certificateType: CertificateType;
  departmentSnapshot: string | null;
  positionSnapshot: string | null;
  internshipStartDate: string;
  internshipEndDate: string;
  durationDays: number;
  issueDate: string;
  supervisorSnapshot: string | null;
  supervisorConfirmed: boolean;
  competenciesSnapshot: string[];
  finalProjectSnapshot: string | null;
  evaluationScore: number | null;
  verificationUrl: string;
  pdfStoragePath: string;
  pdfSha256: string;
  issuerSnapshot: {
    companyDisplayName: string;
    companyTagline: string;
    issuerName: string;
    founderName: string;
    founderTitle: string;
    websiteUrl: string;
    programName: string;
    programDescription: string;
  };
  status: CertificateStatus;
  issuedBy: string;
  issuedByEmail: string;
  replacesCertificateId: string | null;
  replacedByCertificateId: string | null;
  deliveryStatus: DeliveryStatus;
  deliveryMessageId: string | null;
  deliveryError: string | null;
  createdAt: string;
  updatedAt: string;
  revokedAt: string | null;
  revokedBy: string | null;
  revocationReason: string | null;
}

export interface CertificateDashboardStats {
  totalIssued: number;
  validCount: number;
  revokedCount: number;
  issuedThisMonth: number;
}

export interface PublicVerificationPayload {
  state: "VALID" | "REVOKED" | "NOT_FOUND";
  certificateNumber: string;
  certificate?: {
    certificateNumber: string;
    internFullName: string;
    certificateType: CertificateType;
    certificateTypeLabel: string;
    department: string | null;
    position: string | null;
    internshipStartDate: string;
    internshipEndDate: string;
    durationDays: number;
    durationLabel: string;
    issueDate: string;
    competencies: string[];
    finalProject: string | null;
    issuingAuthority: string;
    status: CertificateStatus;
    revokedAt: string | null;
    pdfSha256Prefix: string;
  };
}
