/**
 * Live browser-side BFF client for HIRZEXA Flow Admin Portal (Contract v1.2.0).
 *
 * Calls strictly same-origin `/admin.flow/api/*` BFF endpoints.
 * Never embeds Flow JWTs, refresh tokens, Resend credentials, or corporate APIs.
 */

import { EMPTY_CAPABILITIES } from "./adapter";
import type {
  AdapterResponse,
  FlowAdapterErrorCode,
  FlowCapabilities,
  FlowEntitlementSummary,
  FlowInvitationRecord,
  FlowMemberRecord,
  FlowOrganizationSummary,
  FlowRoleOption,
  InvitationDeliveryStatus,
} from "./types";

interface RawApiError {
  error?: {
    code?: string;
    message?: string;
    correlation_id?: string;
  };
}

interface RawOrganizationSummary {
  id: string;
  slug?: string;
  name: string;
  status: string;
  my_membership_status: string;
  my_role: string;
  is_active_context?: boolean;
  member_count?: number;
  seat_limit?: number;
  seats_assigned?: number;
  pending_invitation_count?: number;
  plan_code?: string;
  access_state?: string;
}

interface RawRoleDescriptor {
  role: string;
  label: string;
  permissions: string[];
  invitable_by_me: boolean;
  assignable_by_me: boolean;
}

interface RawOrganizationRolesResponse {
  organization_id: string;
  my_role: string;
  my_permissions: string[];
  invitable_roles: string[];
  assignable_roles: string[];
  roles: RawRoleDescriptor[];
}

interface RawEntitlementResponse {
  plan_code: string;
  access_state: string;
  billing_eligibility: string;
  seat_limit: number;
  seats_assigned: number;
  seats_available: number;
  trial_ends_at?: string | null;
}

interface RawInvitationResponse {
  id: string;
  organization_id: string;
  invited_email: string;
  role: string;
  status: string;
  delivery_status: string;
  delivery_attempts?: number;
  delivery_error_code?: string | null;
  created_at: string;
  expires_at?: string | null;
}

interface RawMemberResponse {
  membership_id: string;
  user_id: string;
  email: string;
  display_name: string;
  role: string;
  status: string;
  seat_status: string;
  joined_at: string;
  departments?: Array<{ name?: string } | string>;
}

export interface BatchInvitationItemOutcome {
  email: string;
  outcome: string;
  error_code?: string | null;
  error_message?: string | null;
  invitation?: RawInvitationResponse | null;
}

export interface BatchInvitationApiResult {
  organization_id: string;
  total_submitted: number;
  created_count: number;
  skipped_count: number;
  failed_count: number;
  results: BatchInvitationItemOutcome[];
}

export interface WorkspaceBootstrapResult {
  teamsEnabled: boolean;
  emailDeliveryConfigured: boolean;
  organizations: FlowOrganizationSummary[];
  myInvitationsCount: number;
}

export interface LiveOrganizationContextResult {
  organization: FlowOrganizationSummary;
  capabilities: FlowCapabilities;
  roles: FlowRoleOption[];
  entitlement: FlowEntitlementSummary | null;
  myPermissions: string[];
  invitableRoles: string[];
  allowedSections: string[];
}

function mapStatusToErrorCode(
  status: number,
  backendCode?: string,
): FlowAdapterErrorCode {
  if (status === 401) return "UNAUTHENTICATED";
  if (status === 403) return "FORBIDDEN";
  if (status === 409) return "CONFLICT";
  if (status === 429) return "RATE_LIMITED";
  if (status === 400 || status === 422) return "VALIDATION";
  if (backendCode === "teams_feature_disabled") return "UNAVAILABLE";
  return "UNAVAILABLE";
}

function formatRoleLabel(role: string): string {
  if (!role) return "";
  return role
    .split("_")
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ""))
    .join(" ");
}

function normalizeDeliveryStatus(raw: string): InvitationDeliveryStatus {
  const allowed: Set<string> = new Set([
    "queued",
    "sent",
    "delivered",
    "bounced",
    "failed",
    "suppressed_test",
    "suppressed_dev_guard",
    "expired",
    "revoked",
    "accepted",
  ]);
  return allowed.has(raw) ? (raw as InvitationDeliveryStatus) : "unknown";
}

function mapOrganization(raw: RawOrganizationSummary): FlowOrganizationSummary {
  return {
    id: raw.id,
    slug: raw.slug,
    name: raw.name,
    status: raw.status,
    membershipStatus: raw.my_membership_status,
    roleKey: raw.my_role,
    roleLabel: formatRoleLabel(raw.my_role),
    isActiveContext: raw.is_active_context,
    memberCount: raw.member_count,
    seatLimit: raw.seat_limit,
    seatsAssigned: raw.seats_assigned,
    pendingInvitationCount: raw.pending_invitation_count,
    planCode: raw.plan_code,
    accessState: raw.access_state,
  };
}

function deriveCapabilities(
  rolesInfo: RawOrganizationRolesResponse,
): FlowCapabilities {
  const perms = new Set(rolesInfo.my_permissions || []);
  const canInvite =
    perms.has("invitations:create") && (rolesInfo.invitable_roles?.length || 0) > 0;
  return {
    canInviteMembers: canInvite,
    canViewPendingInvitations: perms.has("invitations:list"),
    canResendInvitations: canInvite,
    canRevokeInvitations: perms.has("invitations:revoke"),
    canManageMembers:
      perms.has("members:update_role") ||
      perms.has("members:suspend") ||
      perms.has("members:remove"),
  };
}

async function bffJson<T>(
  path: string,
  options: {
    method?: "GET" | "POST" | "PUT" | "DELETE";
    body?: unknown;
    signal?: AbortSignal;
  } = {},
): Promise<AdapterResponse<T>> {
  if (!path.startsWith("/admin.flow/api/")) {
    throw new Error(`Invalid BFF path: ${path}`);
  }
  try {
    const response = await fetch(path, {
      method: options.method || "GET",
      credentials: "same-origin",
      cache: "no-store",
      signal: options.signal,
      headers:
        options.body !== undefined
          ? { "Content-Type": "application/json" }
          : undefined,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
    const text = await response.text();
    let parsed: unknown = null;
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = null;
      }
    }
    if (!response.ok) {
      const err = (parsed as RawApiError | null)?.error;
      return {
        ok: false,
        error: {
          code: mapStatusToErrorCode(response.status, err?.code),
          message:
            err?.message || "Unable to complete request against HIRZEXA Flow.",
          correlationId: err?.correlation_id || null,
        },
      };
    }
    return { ok: true, data: parsed as T };
  } catch {
    return {
      ok: false,
      error: {
        code: "UNAVAILABLE",
        message: "Unable to reach the HIRZEXA Flow service.",
      },
    };
  }
}

export async function fetchWorkspaceBootstrap(
  signal?: AbortSignal,
): Promise<AdapterResponse<WorkspaceBootstrapResult>> {
  const res = await bffJson<{
    capabilities?: {
      teams_enabled?: boolean;
      email_delivery_configured?: boolean;
    };
    organizations?: RawOrganizationSummary[];
    my_invitations?: unknown[];
  }>("/admin.flow/api/organizations", { signal });
  if (!res.ok) return res;
  return {
    ok: true,
    data: {
      teamsEnabled: Boolean(res.data.capabilities?.teams_enabled),
      emailDeliveryConfigured: Boolean(
        res.data.capabilities?.email_delivery_configured,
      ),
      organizations: (res.data.organizations || []).map(mapOrganization),
      myInvitationsCount: (res.data.my_invitations || []).length,
    },
  };
}

export async function createWorkspaceOrganization(input: {
  name: string;
  slug?: string;
  billingEmail?: string;
  defaultLocale?: "en" | "ar";
}): Promise<AdapterResponse<FlowOrganizationSummary>> {
  const res = await bffJson<RawOrganizationSummary>(
    "/admin.flow/api/organizations",
    {
      method: "POST",
      body: {
        name: input.name,
        slug: input.slug || undefined,
        billing_email: input.billingEmail || undefined,
        default_locale: input.defaultLocale || undefined,
      },
    },
  );
  if (!res.ok) return res;
  return { ok: true, data: mapOrganization(res.data) };
}

export async function switchActiveOrganization(
  organizationId: string,
): Promise<AdapterResponse<unknown>> {
  return bffJson("/admin.flow/api/organizations/active", {
    method: "PUT",
    body: { organization_id: organizationId },
  });
}

export async function fetchOrganizationContext(
  orgId: string,
  signal?: AbortSignal,
): Promise<AdapterResponse<LiveOrganizationContextResult>> {
  const res = await bffJson<{
    organization: RawOrganizationSummary;
    roles_info: RawOrganizationRolesResponse;
    allowed_sections?: string[];
    entitlement: RawEntitlementResponse | null;
  }>(`/admin.flow/api/organizations/${encodeURIComponent(orgId)}/context`, {
    signal,
  });
  if (!res.ok) return res;

  const { organization, roles_info, allowed_sections, entitlement } = res.data;
  const capabilities = roles_info
    ? deriveCapabilities(roles_info)
    : EMPTY_CAPABILITIES;
  const roles: FlowRoleOption[] = (roles_info?.roles || []).map((descriptor) => ({
    key: descriptor.role,
    label: descriptor.label || formatRoleLabel(descriptor.role),
    assignable: Boolean(descriptor.assignable_by_me),
    invitable: Boolean(descriptor.invitable_by_me),
  }));

  return {
    ok: true,
    data: {
      organization: mapOrganization(organization),
      capabilities,
      roles,
      entitlement: entitlement
        ? {
            planCode: entitlement.plan_code,
            accessState: entitlement.access_state,
            billingEligibility: entitlement.billing_eligibility,
            seatLimit: entitlement.seat_limit,
            seatsAssigned: entitlement.seats_assigned,
            seatsAvailable: entitlement.seats_available,
            trialEndsAt: entitlement.trial_ends_at || null,
          }
        : null,
      myPermissions: roles_info?.my_permissions || [],
      invitableRoles: roles_info?.invitable_roles || [],
      allowedSections: allowed_sections || [],
    },
  };
}

export async function fetchOrganizationMembers(
  orgId: string,
  params: { search?: string; role?: string; status?: string } = {},
  signal?: AbortSignal,
): Promise<AdapterResponse<{ items: FlowMemberRecord[]; total: number }>> {
  const qs = new URLSearchParams();
  if (params.search?.trim()) qs.set("search", params.search.trim());
  if (params.role && params.role !== "all") qs.set("role", params.role);
  if (params.status && params.status !== "all") qs.set("status", params.status);
  qs.set("limit", "50");

  const res = await bffJson<{ items?: RawMemberResponse[]; total?: number }>(
    `/admin.flow/api/organizations/${encodeURIComponent(orgId)}/members?${qs.toString()}`,
    { signal },
  );
  if (!res.ok) return res;
  return {
    ok: true,
    data: {
      total: res.data.total ?? (res.data.items?.length || 0),
      items: (res.data.items || []).map((m) => ({
        membershipId: m.membership_id,
        userId: m.user_id,
        email: m.email,
        displayName: m.display_name || m.email,
        role: m.role,
        status: m.status,
        seatStatus: m.seat_status,
        joinedAt: m.joined_at,
        departments: (m.departments || [])
          .map((d) => (typeof d === "string" ? d : d?.name || ""))
          .filter(Boolean),
      })),
    },
  };
}

export async function fetchOrganizationInvitations(
  orgId: string,
  invitableRoles: string[],
  capabilities: FlowCapabilities,
  params: { status?: string } = {},
  signal?: AbortSignal,
): Promise<AdapterResponse<{ items: FlowInvitationRecord[]; total: number }>> {
  const qs = new URLSearchParams();
  qs.set("status", params.status || "pending");
  qs.set("limit", "50");

  const res = await bffJson<{ items?: RawInvitationResponse[]; total?: number }>(
    `/admin.flow/api/organizations/${encodeURIComponent(orgId)}/invitations?${qs.toString()}`,
    { signal },
  );
  if (!res.ok) return res;
  const invitableSet = new Set(invitableRoles);
  return {
    ok: true,
    data: {
      total: res.data.total ?? (res.data.items?.length || 0),
      items: (res.data.items || []).map((inv) => ({
        id: inv.id,
        organizationId: inv.organization_id,
        email: inv.invited_email,
        roleKey: inv.role,
        roleLabel: formatRoleLabel(inv.role),
        invitedAt: inv.created_at,
        expiresAt: inv.expires_at || null,
        status: inv.status,
        deliveryStatus: normalizeDeliveryStatus(inv.delivery_status),
        deliveryAttempts: inv.delivery_attempts,
        deliveryErrorCode: inv.delivery_error_code || null,
        canResend:
          inv.status === "pending" &&
          capabilities.canResendInvitations &&
          invitableSet.has(inv.role),
        canRevoke: inv.status === "pending" && capabilities.canRevokeInvitations,
      })),
    },
  };
}

export async function sendBatchInvitations(
  orgId: string,
  payload: { emails: string[]; role: string; locale: "en" | "ar" },
): Promise<AdapterResponse<BatchInvitationApiResult>> {
  return bffJson<BatchInvitationApiResult>(
    `/admin.flow/api/organizations/${encodeURIComponent(orgId)}/invitations/batch`,
    { method: "POST", body: payload },
  );
}

export async function resendOrganizationInvitation(
  orgId: string,
  invitationId: string,
): Promise<AdapterResponse<RawInvitationResponse>> {
  return bffJson<RawInvitationResponse>(
    `/admin.flow/api/organizations/${encodeURIComponent(orgId)}/invitations/${encodeURIComponent(invitationId)}/resend`,
    { method: "POST" },
  );
}

export async function revokeOrganizationInvitation(
  orgId: string,
  invitationId: string,
): Promise<AdapterResponse<RawInvitationResponse>> {
  return bffJson<RawInvitationResponse>(
    `/admin.flow/api/organizations/${encodeURIComponent(orgId)}/invitations/${encodeURIComponent(invitationId)}`,
    { method: "DELETE" },
  );
}

export async function logoutFlowPortal(): Promise<void> {
  await bffJson("/admin.flow/api/auth/logout", { method: "POST" });
}
