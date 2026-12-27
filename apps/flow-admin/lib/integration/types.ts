/**
 * Contract-neutral frontend integration boundaries for HIRZEXA Flow customer administration.
 *
 * Architectural boundary:
 * - HIRZEXA Flow backend owns authentication, organization membership, RBAC,
 *   invitation lifecycle, and transactional invitation email delivery.
 * - The corporate website's Resend integration is strictly separate and must
 *   never be used for Flow team invitations.
 * - No backend endpoints, token formats, or permission keys are assumed here.
 *   When the approved OpenAPI and Auth contracts arrive, a generated client
 *   adapter will implement FlowIntegrationAdapter.
 */

export type ContractConnectionStatus =
  | "disconnected"
  | "loading"
  | "connected"
  | "unauthorized"
  | "error";

export interface FlowIdentity {
  userId: string;
  email: string;
  emailVerified: boolean;
  displayName?: string | null;
}

export interface FlowOrganizationSummary {
  id: string;
  slug?: string;
  name: string;
  status: string;
  membershipStatus: string;
  roleKey: string;
  roleLabel: string;
  ownerUserId?: string;
  billingEmail?: string | null;
  defaultLocale?: string;
  isActiveContext?: boolean;
  memberCount?: number;
  departmentCount?: number;
  seatLimit?: number;
  seatsAssigned?: number;
  pendingInvitationCount?: number;
  planCode?: string;
  accessState?: string;
}

export interface FlowEntitlementSummary {
  planCode: string;
  accessState: string;
  billingEligibility: string;
  billingInterval?: "monthly" | "annual" | null;
  cancelAtPeriodEnd?: boolean;
  hasActiveSubscription?: boolean;
  seatLimit: number;
  seatsAssigned: number;
  seatsAvailable: number;
  monthlyAudioMinutesPerSeat?: number;
  dailyAudioMinutesPerSeat?: number;
  trialStartsAt?: string | null;
  trialEndsAt?: string | null;
  periodStartAt?: string | null;
  periodEndAt?: string | null;
  gracePeriodEndsAt?: string | null;
}

export interface FlowOrganizationPolicy {
  organizationId: string;
  allowMemberDictionaryEdits: boolean;
  allowMemberSnippetEdits: boolean;
  allowMemberStyleEdits: boolean;
  allowMemberTransformEdits: boolean;
  allowExternalMeetingSharing: boolean;
  allowMcpAccess: boolean;
  enforceZeroDataTraining: boolean;
  requireVerifiedEmailForInvites: boolean;
  allowedEmailDomains: string[];
  auditRetentionDays: number;
  policyVersion: number;
  updatedAt: string;
}

export interface FlowDepartmentChip {
  id: string;
  name: string;
}

export interface FlowDepartmentRecord {
  id: string;
  organizationId: string;
  name: string;
  description: string;
  memberCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface FlowMemberRecord {
  membershipId: string;
  userId: string;
  email: string;
  displayName: string;
  avatarUrl?: string | null;
  role: string;
  status: string;
  seatStatus: string;
  joinedAt: string;
  departments: string[];
  departmentChips: FlowDepartmentChip[];
}

export interface FlowUsageDailyPoint {
  dateUtc: string;
  sessions: number;
  words: number;
  audioMinutes: number;
  meetings: number;
  meetingMinutes: number;
}

export interface FlowUsageDepartmentPoint {
  departmentId: string | null;
  departmentName: string;
  sessions: number;
  words: number;
  audioMinutes: number;
  meetings: number;
  meetingMinutes: number;
  activeMembersCount: number;
}

export interface FlowUsageMemberPoint {
  userId: string;
  displayName: string;
  email: string;
  avatarUrl?: string | null;
  role: string;
  departments: FlowDepartmentChip[];
  sessions: number;
  words: number;
  audioMinutes: number;
  meetings: number;
  meetingMinutes: number;
  averageWpm: number;
  streakDays: number;
  estimatedTimeSavedMinutes: number;
  lastActiveAt: string | null;
}

export interface FlowUsageSummary {
  organizationId: string;
  fromUtc: string;
  toUtc: string;
  totalSessions: number;
  totalWords: number;
  totalAudioMinutes: number;
  totalMeetings: number;
  totalMeetingMinutes: number;
  averageWpm: number;
  estimatedTimeSavedMinutes: number;
  activeMembersCount: number;
  totalMembersCount: number;
  dailySeries: FlowUsageDailyPoint[];
  departmentBreakdown: FlowUsageDepartmentPoint[];
  memberBreakdown: FlowUsageMemberPoint[];
}

export interface FlowLeaderboardEntry {
  rank: number;
  userId: string;
  displayName: string;
  avatarUrl?: string | null;
  role: string;
  departments: FlowDepartmentChip[];
  isCurrentUser: boolean;
  words: number;
  sessions: number;
  audioMinutes: number;
  meetings: number;
  meetingMinutes: number;
  averageWpm: number;
  streakDays: number;
  estimatedTimeSavedMinutes: number;
  lastActiveAt: string | null;
}

export interface FlowLeaderboardResponse {
  organizationId: string;
  organizationName: string;
  period: "7d" | "30d" | "all" | "custom";
  sortBy: "words" | "time_saved" | "meetings" | "streak";
  fromUtc: string;
  toUtc: string;
  totals: {
    totalWords: number;
    totalSessions: number;
    totalAudioMinutes: number;
    totalMeetings: number;
    totalMeetingMinutes: number;
    averageWpm: number;
    estimatedTimeSavedMinutes: number;
    activeMembersCount: number;
    totalMembersCount: number;
  };
  myRank: number | null;
  myEntry: FlowLeaderboardEntry | null;
  entries: FlowLeaderboardEntry[];
}

export interface FlowAuditEventRecord {
  id: string;
  organizationId: string;
  actorUserId: string | null;
  actorDisplayName: string | null;
  actorEmail: string | null;
  actorRole: string;
  eventType: string;
  targetType: string;
  targetId: string;
  outcome: string;
  summaryEn: string;
  summaryAr: string;
  correlationId: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface FlowAuditEventsPage {
  total: number;
  limit: number;
  offset: number;
  items: FlowAuditEventRecord[];
}

export interface FlowBillingPlanItem {
  planCode: "free" | "pro" | "team";
  displayName: string;
  tagline: string;
  badge?: string | null;
  currency: string;
  monthlyPriceUsd: number;
  annualMonthlyPriceUsd: number;
  annualTotalUsd: number;
  displayMonthlyPrice: number;
  displayAnnualMonthlyPrice: number;
  displayAnnualTotal: number;
  annualSavingsPercent: number;
  perSeat: boolean;
  dailyAudioMinutes: number;
  monthlyAudioMinutes: number;
  maxSessionMinutes: number;
  maxDictionaryTerms: number;
  checkoutAvailable: boolean;
  monthlyCheckoutAvailable: boolean;
  annualCheckoutAvailable: boolean;
  highlights: string[];
}

export interface FlowBillingPlanCatalog {
  provider: string;
  billingEnabled: boolean;
  selectedCurrency: string;
  detectedCountry: string | null;
  refundPolicyDays: number;
  termsUrl: string;
  refundPolicyUrl: string;
  plans: FlowBillingPlanItem[];
}

export interface FlowRoleOption {
  key: string;
  label: string;
  description?: string | null;
  assignable: boolean;
  invitable?: boolean;
}

/**
 * Presentation-only capability flags derived from authoritative backend RBAC.
 * Always fail closed (all false) until confirmed by the backend; never used as
 * a security enforcement boundary.
 */
export interface FlowCapabilities {
  canInviteMembers: boolean;
  canViewPendingInvitations: boolean;
  canResendInvitations: boolean;
  canRevokeInvitations: boolean;
  canManageMembers: boolean;
}

/**
 * Authoritative invitation delivery and lifecycle statuses reported by the
 * Flow backend (which owns transactional Resend delivery).
 */
export type InvitationDeliveryStatus =
  | "queued"
  | "sent"
  | "delivered"
  | "bounced"
  | "failed"
  | "suppressed_test"
  | "suppressed_dev_guard"
  | "expired"
  | "revoked"
  | "accepted"
  | "unknown";

export interface FlowInvitationRecord {
  id: string;
  organizationId: string;
  email: string;
  roleKey: string;
  roleLabel: string;
  invitedAt: string;
  expiresAt?: string | null;
  status?: string;
  deliveryStatus: InvitationDeliveryStatus;
  deliveryStatusLabel?: string | null;
  deliveryAttempts?: number;
  deliveryErrorCode?: string | null;
  canResend: boolean;
  canRevoke: boolean;
}

export interface BatchInvitationRequest {
  organizationId: string;
  recipients: string[];
  roleKey: string;
  idempotencyKey?: string;
}

export type RecipientOutcomeStatus =
  | "created"
  | "duplicate_pending"
  | "already_member"
  | "invalid"
  | "rate_limited"
  | "rejected"
  | "delivery_failed";

export interface RecipientInvitationOutcome {
  email: string;
  status: RecipientOutcomeStatus;
  message?: string | null;
  invitationId?: string | null;
}

export interface BatchInvitationResult {
  outcomes: RecipientInvitationOutcome[];
}

export type InvitationAcceptancePreviewStatus =
  | "pending"
  | "expired"
  | "revoked"
  | "accepted"
  | "invalid";

export interface InvitationAcceptancePreview {
  organizationName: string;
  roleLabel: string;
  invitedEmail?: string | null;
  invitedEmailMasked?: string | null;
  expiresAt?: string | null;
  status: InvitationAcceptancePreviewStatus;
}

export type InvitationAcceptanceGate =
  | "contract_disconnected"
  | "unauthenticated"
  | "email_unverified"
  | "identity_mismatch"
  | "invitation_expired"
  | "invitation_revoked"
  | "invitation_already_accepted"
  | "invitation_invalid"
  | "ready_to_accept";

export type FlowAdapterErrorCode =
  | "CONTRACT_NOT_CONNECTED"
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "VALIDATION"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "UNAVAILABLE";

export interface FlowAdapterError {
  code: FlowAdapterErrorCode;
  message: string;
  correlationId?: string | null;
  retryAfterSeconds?: number | null;
}

export type AdapterResponse<T> =
  | { ok: true; data: T }
  | { ok: false; error: FlowAdapterError };

export interface OrganizationContextPayload {
  organization: FlowOrganizationSummary;
  capabilities: FlowCapabilities;
  roles: FlowRoleOption[];
}

export interface PendingInvitationsPayload {
  items: FlowInvitationRecord[];
  nextCursor?: string | null;
}

export interface FlowIntegrationAdapter {
  readonly connected: boolean;
  readonly contractVersion: string | null;
  getSession(): Promise<AdapterResponse<{ identity: FlowIdentity | null }>>;
  listOrganizations(): Promise<AdapterResponse<FlowOrganizationSummary[]>>;
  getOrganizationContext(
    organizationId: string,
  ): Promise<AdapterResponse<OrganizationContextPayload>>;
  listPendingInvitations(
    organizationId: string,
    params?: { query?: string; cursor?: string },
  ): Promise<AdapterResponse<PendingInvitationsPayload>>;
  createInvitations(
    input: BatchInvitationRequest,
  ): Promise<AdapterResponse<BatchInvitationResult>>;
  resendInvitation(
    organizationId: string,
    invitationId: string,
  ): Promise<AdapterResponse<FlowInvitationRecord>>;
  revokeInvitation(
    organizationId: string,
    invitationId: string,
  ): Promise<AdapterResponse<{ invitationId: string; status: "revoked" }>>;
  inspectInvitation(
    opaqueReference: string,
  ): Promise<AdapterResponse<InvitationAcceptancePreview>>;
  acceptInvitation(
    opaqueReference: string,
  ): Promise<AdapterResponse<{ organizationId: string; membershipStatus: string }>>;
}
