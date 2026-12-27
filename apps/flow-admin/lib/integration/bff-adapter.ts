/**
 * Live browser-side BFF client for HIRZEXA Flow Admin Portal (Contract v1.5.0).
 *
 * Calls strictly same-origin `/admin.flow/api/*` BFF endpoints.
 * Never embeds Flow JWTs, refresh tokens, Resend credentials, or corporate APIs.
 */

import { EMPTY_CAPABILITIES } from "./adapter";
import type {
  AdapterResponse,
  FlowAdapterErrorCode,
  FlowAuditEventRecord,
  FlowAuditEventsPage,
  FlowBillingPlanCatalog,
  FlowCapabilities,
  FlowDepartmentChip,
  FlowDepartmentRecord,
  FlowEntitlementSummary,
  FlowInvitationRecord,
  FlowLeaderboardEntry,
  FlowLeaderboardResponse,
  FlowMemberRecord,
  FlowOrganizationPolicy,
  FlowOrganizationSummary,
  FlowRoleOption,
  FlowUsageSummary,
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
  owner_user_id?: string;
  billing_email?: string | null;
  default_locale?: string;
  my_membership_status: string;
  my_role: string;
  is_active_context?: boolean;
  member_count?: number;
  department_count?: number;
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
  billing_interval?: "monthly" | "annual" | null;
  cancel_at_period_end?: boolean;
  has_active_subscription?: boolean;
  seat_limit: number;
  seats_assigned: number;
  seats_available: number;
  monthly_audio_minutes_per_seat?: number;
  daily_audio_minutes_per_seat?: number;
  trial_starts_at?: string | null;
  trial_ends_at?: string | null;
  period_start_at?: string | null;
  period_end_at?: string | null;
  grace_period_ends_at?: string | null;
}

interface RawPolicyResponse {
  organization_id: string;
  allow_member_dictionary_edits: boolean;
  allow_member_snippet_edits: boolean;
  allow_member_style_edits: boolean;
  allow_member_transform_edits: boolean;
  allow_external_meeting_sharing: boolean;
  allow_mcp_access?: boolean;
  enforce_zero_data_training: boolean;
  require_verified_email_for_invites: boolean;
  allowed_email_domains?: string[];
  audit_retention_days: number;
  policy_version: number;
  updated_at: string;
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
  avatar_url?: string | null;
  role: string;
  status: string;
  seat_status: string;
  joined_at: string;
  departments?: Array<{ id?: string; name?: string } | string>;
}

interface RawDepartmentResponse {
  id: string;
  organization_id: string;
  name: string;
  description?: string;
  member_count: number;
  created_at: string;
  updated_at: string;
}

interface RawUsageSummaryResponse {
  organization_id: string;
  from_utc: string;
  to_utc: string;
  total_sessions: number;
  total_words: number;
  total_audio_minutes: number;
  total_meetings?: number;
  total_meeting_minutes?: number;
  average_wpm?: number;
  estimated_time_saved_minutes?: number;
  active_members_count: number;
  total_members_count?: number;
  daily_series?: Array<{
    date_utc: string;
    sessions: number;
    words: number;
    audio_minutes: number;
    meetings?: number;
    meeting_minutes?: number;
  }>;
  department_breakdown?: Array<{
    department_id?: string | null;
    department_name: string;
    sessions: number;
    words: number;
    audio_minutes: number;
    meetings?: number;
    meeting_minutes?: number;
    active_members_count?: number;
  }>;
  member_breakdown?: Array<{
    user_id: string;
    display_name: string;
    email?: string;
    avatar_url?: string | null;
    role: string;
    departments?: Array<{ id: string; name: string }>;
    sessions?: number;
    words?: number;
    audio_minutes?: number;
    meetings?: number;
    meeting_minutes?: number;
    average_wpm?: number;
    streak_days?: number;
    estimated_time_saved_minutes?: number;
    last_active_at?: string | null;
  }>;
}

interface RawLeaderboardEntry {
  rank: number;
  user_id: string;
  display_name: string;
  avatar_url?: string | null;
  role: string;
  departments?: Array<{ id: string; name: string }>;
  is_current_user?: boolean;
  words?: number;
  sessions?: number;
  audio_minutes?: number;
  meetings?: number;
  meeting_minutes?: number;
  average_wpm?: number;
  streak_days?: number;
  estimated_time_saved_minutes?: number;
  last_active_at?: string | null;
}

interface RawLeaderboardResponse {
  organization_id: string;
  organization_name: string;
  period: "7d" | "30d" | "all" | "custom";
  sort_by: "words" | "time_saved" | "meetings" | "streak";
  from_utc: string;
  to_utc: string;
  totals: {
    total_words?: number;
    total_sessions?: number;
    total_audio_minutes?: number;
    total_meetings?: number;
    total_meeting_minutes?: number;
    average_wpm?: number;
    estimated_time_saved_minutes?: number;
    active_members_count?: number;
    total_members_count?: number;
  };
  my_rank?: number | null;
  my_entry?: RawLeaderboardEntry | null;
  entries?: RawLeaderboardEntry[];
}

interface RawAuditEvent {
  id: string;
  organization_id: string;
  actor_user_id?: string | null;
  actor_display_name?: string | null;
  actor_email?: string | null;
  actor_role: string;
  event_type: string;
  target_type: string;
  target_id: string;
  outcome: string;
  summary_en?: string;
  summary_ar?: string;
  correlation_id: string;
  metadata?: Record<string, unknown>;
  created_at: string;
}

interface RawBillingPlanCatalog {
  provider?: string;
  billing_enabled?: boolean;
  selected_currency?: string;
  detected_country?: string | null;
  refund_policy_days?: number;
  terms_url?: string;
  refund_policy_url?: string;
  plans?: Array<{
    plan_code: "free" | "pro" | "team";
    display_name: string;
    tagline: string;
    badge?: string | null;
    currency?: string;
    monthly_price_usd: number;
    annual_monthly_price_usd: number;
    annual_total_usd: number;
    display_monthly_price?: number;
    display_annual_monthly_price?: number;
    display_annual_total?: number;
    annual_savings_percent?: number;
    per_seat?: boolean;
    daily_audio_minutes: number;
    monthly_audio_minutes: number;
    max_session_minutes: number;
    max_dictionary_terms: number;
    checkout_available?: boolean;
    monthly_checkout_available?: boolean;
    annual_checkout_available?: boolean;
    highlights?: string[];
  }>;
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
  policy: FlowOrganizationPolicy | null;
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
    ownerUserId: raw.owner_user_id,
    billingEmail: raw.billing_email ?? null,
    defaultLocale: raw.default_locale || "en",
    membershipStatus: raw.my_membership_status,
    roleKey: raw.my_role,
    roleLabel: formatRoleLabel(raw.my_role),
    isActiveContext: raw.is_active_context,
    memberCount: raw.member_count,
    departmentCount: raw.department_count,
    seatLimit: raw.seat_limit,
    seatsAssigned: raw.seats_assigned,
    pendingInvitationCount: raw.pending_invitation_count,
    planCode: raw.plan_code,
    accessState: raw.access_state,
  };
}

function mapEntitlement(raw: RawEntitlementResponse): FlowEntitlementSummary {
  return {
    planCode: raw.plan_code,
    accessState: raw.access_state,
    billingEligibility: raw.billing_eligibility,
    billingInterval: raw.billing_interval ?? null,
    cancelAtPeriodEnd: Boolean(raw.cancel_at_period_end),
    hasActiveSubscription: Boolean(raw.has_active_subscription),
    seatLimit: raw.seat_limit,
    seatsAssigned: raw.seats_assigned,
    seatsAvailable: raw.seats_available,
    monthlyAudioMinutesPerSeat: raw.monthly_audio_minutes_per_seat,
    dailyAudioMinutesPerSeat: raw.daily_audio_minutes_per_seat,
    trialStartsAt: raw.trial_starts_at ?? null,
    trialEndsAt: raw.trial_ends_at ?? null,
    periodStartAt: raw.period_start_at ?? null,
    periodEndAt: raw.period_end_at ?? null,
    gracePeriodEndsAt: raw.grace_period_ends_at ?? null,
  };
}

function mapPolicy(raw: RawPolicyResponse): FlowOrganizationPolicy {
  return {
    organizationId: raw.organization_id,
    allowMemberDictionaryEdits: Boolean(raw.allow_member_dictionary_edits),
    allowMemberSnippetEdits: Boolean(raw.allow_member_snippet_edits),
    allowMemberStyleEdits: Boolean(raw.allow_member_style_edits),
    allowMemberTransformEdits: Boolean(raw.allow_member_transform_edits),
    allowExternalMeetingSharing: Boolean(raw.allow_external_meeting_sharing),
    allowMcpAccess: Boolean(raw.allow_mcp_access),
    enforceZeroDataTraining: Boolean(raw.enforce_zero_data_training),
    requireVerifiedEmailForInvites: Boolean(raw.require_verified_email_for_invites),
    allowedEmailDomains: raw.allowed_email_domains || [],
    auditRetentionDays: raw.audit_retention_days,
    policyVersion: raw.policy_version,
    updatedAt: raw.updated_at,
  };
}

function mapMember(m: RawMemberResponse): FlowMemberRecord {
  const chips: FlowDepartmentChip[] = [];
  const names: string[] = [];
  for (const d of m.departments || []) {
    if (typeof d === "string") {
      if (d) names.push(d);
    } else if (d?.name) {
      names.push(d.name);
      if (d.id) chips.push({ id: d.id, name: d.name });
    }
  }
  return {
    membershipId: m.membership_id,
    userId: m.user_id,
    email: m.email,
    displayName: m.display_name || m.email,
    avatarUrl: m.avatar_url ?? null,
    role: m.role,
    status: m.status,
    seatStatus: m.seat_status,
    joinedAt: m.joined_at,
    departments: names,
    departmentChips: chips,
  };
}

function mapDepartment(raw: RawDepartmentResponse): FlowDepartmentRecord {
  return {
    id: raw.id,
    organizationId: raw.organization_id,
    name: raw.name,
    description: raw.description || "",
    memberCount: raw.member_count,
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
  };
}

function mapLeaderboardEntry(raw: RawLeaderboardEntry): FlowLeaderboardEntry {
  return {
    rank: raw.rank,
    userId: raw.user_id,
    displayName: raw.display_name,
    avatarUrl: raw.avatar_url ?? null,
    role: raw.role,
    departments: raw.departments || [],
    isCurrentUser: Boolean(raw.is_current_user),
    words: raw.words ?? 0,
    sessions: raw.sessions ?? 0,
    audioMinutes: raw.audio_minutes ?? 0,
    meetings: raw.meetings ?? 0,
    meetingMinutes: raw.meeting_minutes ?? 0,
    averageWpm: raw.average_wpm ?? 0,
    streakDays: raw.streak_days ?? 0,
    estimatedTimeSavedMinutes: raw.estimated_time_saved_minutes ?? 0,
    lastActiveAt: raw.last_active_at ?? null,
  };
}

function mapAuditEvent(raw: RawAuditEvent): FlowAuditEventRecord {
  return {
    id: raw.id,
    organizationId: raw.organization_id,
    actorUserId: raw.actor_user_id ?? null,
    actorDisplayName: raw.actor_display_name ?? null,
    actorEmail: raw.actor_email ?? null,
    actorRole: raw.actor_role,
    eventType: raw.event_type,
    targetType: raw.target_type,
    targetId: raw.target_id,
    outcome: raw.outcome,
    summaryEn: raw.summary_en || raw.event_type,
    summaryAr: raw.summary_ar || raw.summary_en || raw.event_type,
    correlationId: raw.correlation_id,
    metadata: raw.metadata || {},
    createdAt: raw.created_at,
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
    method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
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

export async function updateOrganizationProfile(
  orgId: string,
  payload: {
    name?: string;
    slug?: string;
    billing_email?: string | null;
    default_locale?: "en" | "ar";
  },
): Promise<AdapterResponse<FlowOrganizationSummary>> {
  const res = await bffJson<RawOrganizationSummary>(
    `/admin.flow/api/organizations/${encodeURIComponent(orgId)}`,
    { method: "PATCH", body: payload },
  );
  if (!res.ok) return res;
  return { ok: true, data: mapOrganization(res.data) };
}

export async function archiveOrganization(
  orgId: string,
  confirmSlug: string,
): Promise<AdapterResponse<FlowOrganizationSummary>> {
  const res = await bffJson<RawOrganizationSummary>(
    `/admin.flow/api/organizations/${encodeURIComponent(orgId)}/archive`,
    { method: "POST", body: { confirm_slug: confirmSlug } },
  );
  if (!res.ok) return res;
  return { ok: true, data: mapOrganization(res.data) };
}

export async function transferOrganizationOwnership(
  orgId: string,
  targetUserId: string,
  confirmOrgSlug: string,
): Promise<AdapterResponse<unknown>> {
  return bffJson(
    `/admin.flow/api/organizations/${encodeURIComponent(orgId)}/ownership/transfer`,
    {
      method: "POST",
      body: {
        target_user_id: targetUserId,
        confirm_org_slug: confirmOrgSlug,
      },
    },
  );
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
    policy?: RawPolicyResponse | null;
  }>(`/admin.flow/api/organizations/${encodeURIComponent(orgId)}/context`, {
    signal,
  });
  if (!res.ok) return res;

  const { organization, roles_info, allowed_sections, entitlement, policy } =
    res.data;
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
      entitlement: entitlement ? mapEntitlement(entitlement) : null,
      policy: policy ? mapPolicy(policy) : null,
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
  qs.set("limit", "100");

  const res = await bffJson<{ items?: RawMemberResponse[]; total?: number }>(
    `/admin.flow/api/organizations/${encodeURIComponent(orgId)}/members?${qs.toString()}`,
    { signal },
  );
  if (!res.ok) return res;
  return {
    ok: true,
    data: {
      total: res.data.total ?? (res.data.items?.length || 0),
      items: (res.data.items || []).map(mapMember),
    },
  };
}

export async function updateOrganizationMember(
  orgId: string,
  memberId: string,
  payload: { role?: string; status?: "active" | "suspended" },
): Promise<AdapterResponse<FlowMemberRecord>> {
  const res = await bffJson<RawMemberResponse>(
    `/admin.flow/api/organizations/${encodeURIComponent(orgId)}/members/${encodeURIComponent(memberId)}`,
    { method: "PATCH", body: payload },
  );
  if (!res.ok) return res;
  return { ok: true, data: mapMember(res.data) };
}

export async function removeOrganizationMember(
  orgId: string,
  memberId: string,
): Promise<AdapterResponse<{ removed: boolean }>> {
  return bffJson(
    `/admin.flow/api/organizations/${encodeURIComponent(orgId)}/members/${encodeURIComponent(memberId)}`,
    { method: "DELETE" },
  );
}

export async function manageOrganizationSeat(
  orgId: string,
  action: "assign" | "release",
  membershipId: string,
): Promise<AdapterResponse<unknown>> {
  return bffJson(
    `/admin.flow/api/organizations/${encodeURIComponent(orgId)}/seats`,
    { method: "POST", body: { action, membership_id: membershipId } },
  );
}

export async function fetchOrganizationDepartments(
  orgId: string,
  signal?: AbortSignal,
): Promise<AdapterResponse<{ items: FlowDepartmentRecord[]; total: number }>> {
  const res = await bffJson<{ items?: RawDepartmentResponse[]; total?: number }>(
    `/admin.flow/api/organizations/${encodeURIComponent(orgId)}/departments`,
    { signal },
  );
  if (!res.ok) return res;
  return {
    ok: true,
    data: {
      total: res.data.total ?? (res.data.items?.length || 0),
      items: (res.data.items || []).map(mapDepartment),
    },
  };
}

export async function createOrganizationDepartment(
  orgId: string,
  payload: { name: string; description?: string },
): Promise<AdapterResponse<FlowDepartmentRecord>> {
  const res = await bffJson<RawDepartmentResponse>(
    `/admin.flow/api/organizations/${encodeURIComponent(orgId)}/departments`,
    { method: "POST", body: payload },
  );
  if (!res.ok) return res;
  return { ok: true, data: mapDepartment(res.data) };
}

export async function updateOrganizationDepartment(
  orgId: string,
  deptId: string,
  payload: { name?: string; description?: string },
): Promise<AdapterResponse<FlowDepartmentRecord>> {
  const res = await bffJson<RawDepartmentResponse>(
    `/admin.flow/api/organizations/${encodeURIComponent(orgId)}/departments/${encodeURIComponent(deptId)}`,
    { method: "PATCH", body: payload },
  );
  if (!res.ok) return res;
  return { ok: true, data: mapDepartment(res.data) };
}

export async function deleteOrganizationDepartment(
  orgId: string,
  deptId: string,
): Promise<AdapterResponse<{ deleted: boolean }>> {
  return bffJson(
    `/admin.flow/api/organizations/${encodeURIComponent(orgId)}/departments/${encodeURIComponent(deptId)}`,
    { method: "DELETE" },
  );
}

export async function assignMemberToDepartment(
  orgId: string,
  deptId: string,
  memberId: string,
): Promise<AdapterResponse<unknown>> {
  return bffJson(
    `/admin.flow/api/organizations/${encodeURIComponent(orgId)}/departments/${encodeURIComponent(deptId)}/members/${encodeURIComponent(memberId)}`,
    { method: "PUT" },
  );
}

export async function removeMemberFromDepartment(
  orgId: string,
  deptId: string,
  memberId: string,
): Promise<AdapterResponse<unknown>> {
  return bffJson(
    `/admin.flow/api/organizations/${encodeURIComponent(orgId)}/departments/${encodeURIComponent(deptId)}/members/${encodeURIComponent(memberId)}`,
    { method: "DELETE" },
  );
}

export async function updateOrganizationPolicy(
  orgId: string,
  payload: {
    allow_member_dictionary_edits?: boolean;
    allow_member_snippet_edits?: boolean;
    allow_member_style_edits?: boolean;
    allow_member_transform_edits?: boolean;
    allow_external_meeting_sharing?: boolean;
    allow_mcp_access?: boolean;
    require_verified_email_for_invites?: boolean;
    allowed_email_domains?: string[];
    audit_retention_days?: number;
  },
): Promise<AdapterResponse<FlowOrganizationPolicy>> {
  const res = await bffJson<RawPolicyResponse>(
    `/admin.flow/api/organizations/${encodeURIComponent(orgId)}/policies`,
    { method: "PATCH", body: payload },
  );
  if (!res.ok) return res;
  return { ok: true, data: mapPolicy(res.data) };
}

export async function fetchOrganizationUsage(
  orgId: string,
  params: { fromUtc?: string; toUtc?: string; departmentId?: string } = {},
  signal?: AbortSignal,
): Promise<AdapterResponse<FlowUsageSummary>> {
  const qs = new URLSearchParams();
  if (params.fromUtc) qs.set("from_utc", params.fromUtc);
  if (params.toUtc) qs.set("to_utc", params.toUtc);
  if (params.departmentId && params.departmentId !== "all") {
    qs.set("department_id", params.departmentId);
  }
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  const res = await bffJson<RawUsageSummaryResponse>(
    `/admin.flow/api/organizations/${encodeURIComponent(orgId)}/usage${suffix}`,
    { signal },
  );
  if (!res.ok) return res;
  const d = res.data;
  return {
    ok: true,
    data: {
      organizationId: d.organization_id,
      fromUtc: d.from_utc,
      toUtc: d.to_utc,
      totalSessions: d.total_sessions,
      totalWords: d.total_words,
      totalAudioMinutes: d.total_audio_minutes,
      totalMeetings: d.total_meetings ?? 0,
      totalMeetingMinutes: d.total_meeting_minutes ?? 0,
      averageWpm: d.average_wpm ?? 0,
      estimatedTimeSavedMinutes: d.estimated_time_saved_minutes ?? 0,
      activeMembersCount: d.active_members_count,
      totalMembersCount: d.total_members_count ?? 0,
      dailySeries: (d.daily_series || []).map((p) => ({
        dateUtc: p.date_utc,
        sessions: p.sessions,
        words: p.words,
        audioMinutes: p.audio_minutes,
        meetings: p.meetings ?? 0,
        meetingMinutes: p.meeting_minutes ?? 0,
      })),
      departmentBreakdown: (d.department_breakdown || []).map((dep) => ({
        departmentId: dep.department_id ?? null,
        departmentName: dep.department_name,
        sessions: dep.sessions,
        words: dep.words,
        audioMinutes: dep.audio_minutes,
        meetings: dep.meetings ?? 0,
        meetingMinutes: dep.meeting_minutes ?? 0,
        activeMembersCount: dep.active_members_count ?? 0,
      })),
      memberBreakdown: (d.member_breakdown || []).map((m) => ({
        userId: m.user_id,
        displayName: m.display_name,
        email: m.email || "",
        avatarUrl: m.avatar_url ?? null,
        role: m.role,
        departments: m.departments || [],
        sessions: m.sessions ?? 0,
        words: m.words ?? 0,
        audioMinutes: m.audio_minutes ?? 0,
        meetings: m.meetings ?? 0,
        meetingMinutes: m.meeting_minutes ?? 0,
        averageWpm: m.average_wpm ?? 0,
        streakDays: m.streak_days ?? 0,
        estimatedTimeSavedMinutes: m.estimated_time_saved_minutes ?? 0,
        lastActiveAt: m.last_active_at ?? null,
      })),
    },
  };
}

export async function fetchOrganizationLeaderboard(
  orgId: string,
  params: {
    period?: "7d" | "30d" | "all";
    sortBy?: "words" | "time_saved" | "meetings" | "streak";
    fromUtc?: string;
    toUtc?: string;
    departmentId?: string;
  } = {},
  signal?: AbortSignal,
): Promise<AdapterResponse<FlowLeaderboardResponse>> {
  const qs = new URLSearchParams();
  if (params.period) qs.set("period", params.period);
  if (params.sortBy) qs.set("sort_by", params.sortBy);
  if (params.fromUtc) qs.set("from_utc", params.fromUtc);
  if (params.toUtc) qs.set("to_utc", params.toUtc);
  if (params.departmentId && params.departmentId !== "all") {
    qs.set("department_id", params.departmentId);
  }
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  const res = await bffJson<RawLeaderboardResponse>(
    `/admin.flow/api/organizations/${encodeURIComponent(orgId)}/usage/leaderboard${suffix}`,
    { signal },
  );
  if (!res.ok) return res;
  const d = res.data;
  return {
    ok: true,
    data: {
      organizationId: d.organization_id,
      organizationName: d.organization_name,
      period: d.period,
      sortBy: d.sort_by,
      fromUtc: d.from_utc,
      toUtc: d.to_utc,
      totals: {
        totalWords: d.totals?.total_words ?? 0,
        totalSessions: d.totals?.total_sessions ?? 0,
        totalAudioMinutes: d.totals?.total_audio_minutes ?? 0,
        totalMeetings: d.totals?.total_meetings ?? 0,
        totalMeetingMinutes: d.totals?.total_meeting_minutes ?? 0,
        averageWpm: d.totals?.average_wpm ?? 0,
        estimatedTimeSavedMinutes: d.totals?.estimated_time_saved_minutes ?? 0,
        activeMembersCount: d.totals?.active_members_count ?? 0,
        totalMembersCount: d.totals?.total_members_count ?? 0,
      },
      myRank: d.my_rank ?? null,
      myEntry: d.my_entry ? mapLeaderboardEntry(d.my_entry) : null,
      entries: (d.entries || []).map(mapLeaderboardEntry),
    },
  };
}

export function buildUsageExportUrl(
  orgId: string,
  params: { fromUtc?: string; toUtc?: string; departmentId?: string } = {},
): string {
  const qs = new URLSearchParams();
  if (params.fromUtc) qs.set("from_utc", params.fromUtc);
  if (params.toUtc) qs.set("to_utc", params.toUtc);
  if (params.departmentId && params.departmentId !== "all") {
    qs.set("department_id", params.departmentId);
  }
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return `/admin.flow/api/organizations/${encodeURIComponent(orgId)}/usage/export${suffix}`;
}

export async function fetchOrganizationAuditEvents(
  orgId: string,
  params: {
    eventType?: string;
    outcome?: string;
    fromUtc?: string;
    toUtc?: string;
    limit?: number;
    offset?: number;
  } = {},
  signal?: AbortSignal,
): Promise<AdapterResponse<FlowAuditEventsPage>> {
  const qs = new URLSearchParams();
  if (params.eventType && params.eventType !== "all") {
    qs.set("event_type", params.eventType);
  }
  if (params.outcome && params.outcome !== "all") {
    qs.set("outcome", params.outcome);
  }
  if (params.fromUtc) qs.set("from_utc", params.fromUtc);
  if (params.toUtc) qs.set("to_utc", params.toUtc);
  qs.set("limit", String(params.limit ?? 30));
  qs.set("offset", String(params.offset ?? 0));

  const res = await bffJson<{
    total: number;
    limit: number;
    offset: number;
    items?: RawAuditEvent[];
  }>(
    `/admin.flow/api/organizations/${encodeURIComponent(orgId)}/audit-events?${qs.toString()}`,
    { signal },
  );
  if (!res.ok) return res;
  return {
    ok: true,
    data: {
      total: res.data.total ?? 0,
      limit: res.data.limit ?? 30,
      offset: res.data.offset ?? 0,
      items: (res.data.items || []).map(mapAuditEvent),
    },
  };
}

export function buildAuditExportUrl(
  orgId: string,
  params: {
    format: "csv" | "json";
    eventType?: string;
    outcome?: string;
    fromUtc?: string;
    toUtc?: string;
    limit?: number;
  },
): string {
  const qs = new URLSearchParams();
  qs.set("format", params.format);
  if (params.eventType && params.eventType !== "all") {
    qs.set("event_type", params.eventType);
  }
  if (params.outcome && params.outcome !== "all") {
    qs.set("outcome", params.outcome);
  }
  if (params.fromUtc) qs.set("from_utc", params.fromUtc);
  if (params.toUtc) qs.set("to_utc", params.toUtc);
  if (params.limit) qs.set("limit", String(params.limit));
  return `/admin.flow/api/organizations/${encodeURIComponent(orgId)}/audit-events/export?${qs.toString()}`;
}

export async function fetchAuditEventsForPdfExport(
  orgId: string,
  params: {
    eventType?: string;
    outcome?: string;
    fromUtc?: string;
    toUtc?: string;
    limit?: number;
  } = {},
): Promise<AdapterResponse<FlowAuditEventRecord[]>> {
  const url = buildAuditExportUrl(orgId, {
    format: "json",
    eventType: params.eventType,
    outcome: params.outcome,
    fromUtc: params.fromUtc,
    toUtc: params.toUtc,
    limit: params.limit ?? 500,
  });
  const res = await bffJson<{ items?: RawAuditEvent[] }>(url);
  if (!res.ok) return res;
  return {
    ok: true,
    data: (res.data.items || []).map(mapAuditEvent),
  };
}

export async function fetchBillingPlans(
  signal?: AbortSignal,
): Promise<AdapterResponse<FlowBillingPlanCatalog>> {
  const res = await bffJson<RawBillingPlanCatalog>("/admin.flow/api/billing/plans", {
    signal,
  });
  if (!res.ok) return res;
  const d = res.data;
  return {
    ok: true,
    data: {
      provider: d.provider || "polar",
      billingEnabled: Boolean(d.billing_enabled),
      selectedCurrency: d.selected_currency || "USD",
      detectedCountry: d.detected_country ?? null,
      refundPolicyDays: d.refund_policy_days ?? 14,
      termsUrl: d.terms_url || "https://hirzexa.com/terms#billing",
      refundPolicyUrl: d.refund_policy_url || "https://hirzexa.com/terms#cancellation",
      plans: (d.plans || []).map((p) => ({
        planCode: p.plan_code,
        displayName: p.display_name,
        tagline: p.tagline,
        badge: p.badge ?? null,
        currency: p.currency || d.selected_currency || "USD",
        monthlyPriceUsd: p.monthly_price_usd,
        annualMonthlyPriceUsd: p.annual_monthly_price_usd,
        annualTotalUsd: p.annual_total_usd,
        displayMonthlyPrice: p.display_monthly_price ?? p.monthly_price_usd,
        displayAnnualMonthlyPrice:
          p.display_annual_monthly_price ?? p.annual_monthly_price_usd,
        displayAnnualTotal: p.display_annual_total ?? p.annual_total_usd,
        annualSavingsPercent: p.annual_savings_percent ?? 0,
        perSeat: Boolean(p.per_seat),
        dailyAudioMinutes: p.daily_audio_minutes,
        monthlyAudioMinutes: p.monthly_audio_minutes,
        maxSessionMinutes: p.max_session_minutes,
        maxDictionaryTerms: p.max_dictionary_terms,
        checkoutAvailable: Boolean(p.checkout_available),
        monthlyCheckoutAvailable: Boolean(p.monthly_checkout_available),
        annualCheckoutAvailable: Boolean(p.annual_checkout_available),
        highlights: p.highlights || [],
      })),
    },
  };
}

export async function createTeamBillingCheckout(payload: {
  organizationId: string;
  billingInterval: "monthly" | "annual";
  seats: number;
}): Promise<AdapterResponse<{ checkout_url: string; checkout_id: string }>> {
  return bffJson("/admin.flow/api/billing/checkout", {
    method: "POST",
    body: {
      organization_id: payload.organizationId,
      billing_interval: payload.billingInterval,
      seats: payload.seats,
    },
  });
}

export async function createTeamBillingPortal(
  organizationId: string,
): Promise<AdapterResponse<{ portal_url: string }>> {
  return bffJson("/admin.flow/api/billing/portal", {
    method: "POST",
    body: { organization_id: organizationId },
  });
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
