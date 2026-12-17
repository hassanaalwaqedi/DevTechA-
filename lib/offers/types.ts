export const OFFER_STATUSES = [
  "sent",
  "viewed",
  "signed",
  "declined",
  "revoked",
  "expired",
] as const;

export type OfferStatus = (typeof OFFER_STATUSES)[number];

export const OFFER_WORK_MODES = ["remote", "hybrid", "onsite"] as const;
export type WorkMode = (typeof OFFER_WORK_MODES)[number];

export const OFFER_COMPENSATION_TYPES = ["unpaid", "stipend", "paid"] as const;
export type CompensationType = (typeof OFFER_COMPENSATION_TYPES)[number];

export type OfferDeliveryStatus = "not_sent" | "sent" | "failed";
export type UniversityLetterDeliveryStatus =
  | "not_sent"
  | "sent"
  | "failed"
  | "skipped_no_coordinator";

export interface OfferRecord {
  id: string;
  offerNumber: string;
  applicationId: string | null;
  internFullName: string;
  internEmail: string;
  department: string;
  positionTitle: string;
  internshipStartDate: string;
  internshipEndDate: string;
  durationDays: number;
  workMode: WorkMode;
  weeklyHours: number;
  compensationType: CompensationType;
  compensationNote: string | null;
  supervisorName: string | null;
  termsVersion: string;
  customNotes: string | null;
  tokenExpiresAt: string;
  status: OfferStatus;
  viewedAt: string | null;
  acceptedTerms: boolean;
  acceptedNdaIp: boolean;
  internSignedName: string | null;
  internSignedAt: string | null;
  internSignedIp: string | null;
  internSignedUserAgent: string | null;
  isUniversityStudent: boolean;
  universityName: string | null;
  universityMajor: string | null;
  universityStudentId: string | null;
  universityCoordinatorName: string | null;
  universityCoordinatorEmail: string | null;
  universityLetterSentAt: string | null;
  universityLetterDeliveryStatus: UniversityLetterDeliveryStatus;
  offerPdfPath: string | null;
  signedAgreementPdfPath: string | null;
  signedAgreementSha256: string | null;
  universityLetterPdfPath: string | null;
  deliveryStatus: OfferDeliveryStatus;
  deliveryMessageId: string | null;
  deliveryError: string | null;
  createdBy: string;
  createdByEmail: string;
  revokedAt: string | null;
  revokedBy: string | null;
  revocationReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OfferDashboardStats {
  totalOffers: number;
  awaitingSignature: number;
  signedCount: number;
  universityStudentsCount: number;
}

export interface CreateOfferInput {
  applicationId?: string | null;
  internFullName: string;
  internEmail: string;
  department: string;
  positionTitle: string;
  startDate: string;
  endDate: string;
  workMode: WorkMode;
  weeklyHours: number;
  compensationType: CompensationType;
  compensationNote?: string | null;
  supervisorName?: string | null;
  customNotes?: string | null;
  expiresInDays?: number;
  sendEmail?: boolean;
}

export interface SignOfferInput {
  acceptedTerms: true;
  acceptedNdaIp: true;
  internSignedName: string;
  signatureDataUrl: string;
  isUniversityStudent: boolean;
  universityName?: string | null;
  universityMajor?: string | null;
  universityStudentId?: string | null;
  universityCoordinatorName?: string | null;
  universityCoordinatorEmail?: string | null;
}

export interface OfferClause {
  number: string;
  title: string;
  body: string;
}

export interface PublicOfferView {
  state: "ready_to_sign" | "already_signed" | "revoked" | "expired" | "not_found";
  offer?: {
    offerNumber: string;
    internFullName: string;
    internEmail: string;
    department: string;
    positionTitle: string;
    internshipStartDate: string;
    internshipEndDate: string;
    durationDays: number;
    durationLabel: string;
    workMode: WorkMode;
    weeklyHours: number;
    compensationType: CompensationType;
    compensationNote: string | null;
    supervisorName: string | null;
    termsVersion: string;
    customNotes: string | null;
    tokenExpiresAt: string;
    status: OfferStatus;
    internSignedName: string | null;
    internSignedAt: string | null;
    signedAgreementSha256: string | null;
    isUniversityStudent: boolean;
    universityName: string | null;
    universityMajor: string | null;
    universityCoordinatorName: string | null;
    universityCoordinatorEmail: string | null;
    clauses: OfferClause[];
  };
}
