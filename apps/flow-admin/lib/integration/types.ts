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
  isActiveContext?: boolean;
  memberCount?: number;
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
  seatLimit: number;
  seatsAssigned: number;
  seatsAvailable: number;
  trialEndsAt?: string | null;
}

export interface FlowMemberRecord {
  membershipId: string;
  userId: string;
  email: string;
  displayName: string;
  role: string;
  status: string;
  seatStatus: string;
  joinedAt: string;
  departments: string[];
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
