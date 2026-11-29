import type {
  AdapterResponse,
  FlowCapabilities,
  FlowIdentity,
  FlowIntegrationAdapter,
  InvitationAcceptanceGate,
  InvitationAcceptancePreview,
} from "./types";

export const EMPTY_CAPABILITIES: FlowCapabilities = Object.freeze({
  canInviteMembers: false,
  canViewPendingInvitations: false,
  canResendInvitations: false,
  canRevokeInvitations: false,
  canManageMembers: false,
});

function notConnected<T>(): Promise<AdapterResponse<T>> {
  return Promise.resolve({
    ok: false,
    error: {
      code: "CONTRACT_NOT_CONNECTED",
      message:
        "Flow backend integration contract is not connected. No requests were sent.",
    },
  });
}

/**
 * Default fail-closed adapter used until the approved Flow OpenAPI and
 * authentication contracts are received and verified.
 *
 * Makes zero network calls and never touches corporate APIs or Resend.
 */
export const disconnectedFlowAdapter: FlowIntegrationAdapter = {
  connected: false,
  contractVersion: null,
  getSession: () => notConnected(),
  listOrganizations: () => notConnected(),
  getOrganizationContext: () => notConnected(),
  listPendingInvitations: () => notConnected(),
  createInvitations: () => notConnected(),
  resendInvitation: () => notConnected(),
  revokeInvitation: () => notConnected(),
  inspectInvitation: () => notConnected(),
  acceptInvitation: () => notConnected(),
};

/**
 * Presentation-layer gate for the secure invitation acceptance flow.
 *
 * Requires:
 * 1. An approved, connected Flow contract.
 * 2. An authenticated Flow user session (never a corporate admin session).
 * 3. A verified recipient email address.
 * 4. A valid, pending invitation whose target recipient matches the signed-in identity.
 *
 * Backend authorization remains mandatory and authoritative on acceptance.
 */
export function resolveInvitationAcceptanceGate(input: {
  connected: boolean;
  identity: FlowIdentity | null;
  preview: InvitationAcceptancePreview | null;
}): InvitationAcceptanceGate {
  if (!input.connected) return "contract_disconnected";
  if (!input.identity) return "unauthenticated";
  if (!input.identity.emailVerified) return "email_unverified";
  if (!input.preview || input.preview.status === "invalid") {
    return "invitation_invalid";
  }
  if (input.preview.status === "expired") return "invitation_expired";
  if (input.preview.status === "revoked") return "invitation_revoked";
  if (input.preview.status === "accepted") return "invitation_already_accepted";

  if (
    input.preview.invitedEmail &&
    input.preview.invitedEmail.trim().toLowerCase() !==
      input.identity.email.trim().toLowerCase()
  ) {
    return "identity_mismatch";
  }

  return "ready_to_accept";
}
