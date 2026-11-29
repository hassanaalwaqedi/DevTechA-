/**
 * Server-side portal authorization resolver for Next.js Server Components.
 *
 * Calls the authoritative Flow backend on every authenticated page load so
 * ordinary members, suspended/removed members, and cross-tenant requests are
 * denied on the server before any administrative HTML or RSC payload is created.
 */

import { cookies } from "next/headers";
import {
  canAccessAdminSection,
  getAllowedAdminSections,
  hasAdminPortalAccess,
  type AdminSection,
} from "./authorization";
import {
  flowAuthedRequest,
  type PortalSessionUser,
  type SealedPortalSession,
} from "./client";
import {
  PORTAL_MEMBER_JOINED_COOKIE,
  PORTAL_SESSION_COOKIE,
} from "./config";
import { unsealPayload } from "./crypto";

export interface MinimalOrgRef {
  id: string;
  slug: string;
  name: string;
  role: string;
  membershipStatus: string;
}

export interface MemberJoinedConfirmation {
  organization_id: string;
  organization_name: string;
  role: string;
  joined_at: string;
  user_id: string;
}

interface RawOrgListItem {
  id: string;
  slug?: string;
  name: string;
  my_role: string;
  my_membership_status: string;
  is_active_context?: boolean;
}

interface RawRolesInfo {
  organization_id: string;
  my_role: string;
  my_permissions: string[];
  invitable_roles: string[];
  assignable_roles: string[];
}

export type ServerPortalAuthzResult =
  | { kind: "unauthenticated" }
  | { kind: "session_expired" }
  | { kind: "no_organizations"; user: PortalSessionUser; teamsEnabled: boolean }
  | {
      kind: "member_denied";
      user: PortalSessionUser;
      reason:
        | "member_only"
        | "org_not_admin"
        | "section_forbidden"
        | "membership_revoked"
        | "membership_suspended";
      requestedSlug?: string;
      requestedOrgName?: string;
      requestedRole?: string;
      memberOrgs: MinimalOrgRef[];
      adminOrgs: MinimalOrgRef[];
    }
  | {
      kind: "authorized";
      user: PortalSessionUser;
      organization: MinimalOrgRef;
      allowedSections: AdminSection[];
      permissions: string[];
      invitableRoles: string[];
      adminOrgs: MinimalOrgRef[];
    };

export async function readServerPortalSession(): Promise<{
  session: SealedPortalSession | null;
  hadCookie: boolean;
}> {
  const store = await cookies();
  const raw = store.get(PORTAL_SESSION_COOKIE)?.value;
  if (!raw) return { session: null, hadCookie: false };
  const session = unsealPayload<SealedPortalSession>(raw);
  if (!session || !session.access_token || !session.user) {
    return { session: null, hadCookie: true };
  }
  return { session, hadCookie: true };
}

export async function readMemberJoinedCookie(): Promise<MemberJoinedConfirmation | null> {
  const store = await cookies();
  const raw = store.get(PORTAL_MEMBER_JOINED_COOKIE)?.value;
  return unsealPayload<MemberJoinedConfirmation>(raw);
}

/**
 * Evaluates live server-side authorization for an administrative portal page.
 * Deny-by-default: any backend error or missing permission denies admin rendering.
 */
export async function resolveServerAdminAuthz(options: {
  section: AdminSection;
  orgSlug?: string;
}): Promise<ServerPortalAuthzResult> {
  const { session, hadCookie } = await readServerPortalSession();
  if (!session) {
    return hadCookie ? { kind: "session_expired" } : { kind: "unauthenticated" };
  }

  const [capCall, orgsCall] = await Promise.all([
    flowAuthedRequest<{ teams_enabled?: boolean }>(
      session,
      "/api/v1/organizations/capabilities",
    ),
    flowAuthedRequest<{ items?: RawOrgListItem[] }>(
      session,
      "/api/v1/organizations?limit=50&offset=0",
    ),
  ]);

  if (
    capCall.invalidated ||
    orgsCall.invalidated ||
    capCall.result.status === 401 ||
    orgsCall.result.status === 401
  ) {
    return { kind: "session_expired" };
  }

  if (!orgsCall.result.ok) {
    return {
      kind: "member_denied",
      user: session.user,
      reason: "membership_revoked",
      requestedSlug: options.orgSlug,
      memberOrgs: [],
      adminOrgs: [],
    };
  }

  const activeSession = orgsCall.session;
  const rawOrgs = orgsCall.result.data?.items || [];
  const teamsEnabled = Boolean(capCall.result.data?.teams_enabled);

  if (rawOrgs.length === 0) {
    if (options.orgSlug) {
      return {
        kind: "member_denied",
        user: activeSession.user,
        reason: "membership_revoked",
        requestedSlug: options.orgSlug,
        memberOrgs: [],
        adminOrgs: [],
      };
    }
    return { kind: "no_organizations", user: activeSession.user, teamsEnabled };
  }

  // Evaluate authoritative live backend permissions for each organization membership.
  const evaluated = await Promise.all(
    rawOrgs.map(async (org) => {
      const rolesCall = await flowAuthedRequest<RawRolesInfo>(
        activeSession,
        `/api/v1/organizations/${encodeURIComponent(org.id)}/roles`,
      );
      const permissions =
        rolesCall.result.ok && rolesCall.result.data
          ? rolesCall.result.data.my_permissions || []
          : [];
      const invitableRoles =
        rolesCall.result.ok && rolesCall.result.data
          ? rolesCall.result.data.invitable_roles || []
          : [];
      const isSuspended =
        rolesCall.result.status === 403 &&
        rolesCall.result.error?.code === "membership_suspended";
      const membershipStatus = isSuspended
        ? "suspended"
        : org.my_membership_status || "active";
      const isAdmin =
        rolesCall.result.ok && hasAdminPortalAccess(permissions, membershipStatus);

      return {
        ref: {
          id: org.id,
          slug: org.slug || org.id,
          name: org.name,
          role: rolesCall.result.data?.my_role || org.my_role,
          membershipStatus,
        },
        isActiveContext: Boolean(org.is_active_context),
        isAdmin,
        isSuspended,
        permissions,
        invitableRoles,
      };
    }),
  );

  const adminEntries = evaluated.filter((e) => e.isAdmin);
  const memberOrgs = evaluated.filter((e) => !e.isAdmin).map((e) => e.ref);
  const adminOrgs = adminEntries.map((e) => e.ref);

  // If a specific org slug was requested in the URL, enforce strict org-specific authz.
  if (options.orgSlug) {
    const target = evaluated.find(
      (e) =>
        e.ref.slug.toLowerCase() === options.orgSlug!.toLowerCase() ||
        e.ref.id === options.orgSlug,
    );
    if (!target) {
      return {
        kind: "member_denied",
        user: activeSession.user,
        reason: "membership_revoked",
        requestedSlug: options.orgSlug,
        memberOrgs,
        adminOrgs,
      };
    }
    if (target.isSuspended) {
      return {
        kind: "member_denied",
        user: activeSession.user,
        reason: "membership_suspended",
        requestedSlug: options.orgSlug,
        requestedOrgName: target.ref.name,
        requestedRole: target.ref.role,
        memberOrgs,
        adminOrgs,
      };
    }
    if (!target.isAdmin) {
      return {
        kind: "member_denied",
        user: activeSession.user,
        reason: "org_not_admin",
        requestedSlug: options.orgSlug,
        requestedOrgName: target.ref.name,
        requestedRole: target.ref.role,
        memberOrgs,
        adminOrgs,
      };
    }
    if (
      !canAccessAdminSection(
        options.section,
        target.permissions,
        target.ref.membershipStatus,
      )
    ) {
      return {
        kind: "member_denied",
        user: activeSession.user,
        reason: "section_forbidden",
        requestedSlug: options.orgSlug,
        requestedOrgName: target.ref.name,
        requestedRole: target.ref.role,
        memberOrgs,
        adminOrgs,
      };
    }
    return {
      kind: "authorized",
      user: activeSession.user,
      organization: target.ref,
      allowedSections: getAllowedAdminSections(
        target.permissions,
        target.ref.membershipStatus,
      ),
      permissions: target.permissions,
      invitableRoles: target.invitableRoles,
      adminOrgs,
    };
  }

  // No slug in URL: user must have at least one admin-eligible organization.
  if (adminEntries.length === 0) {
    const anySuspended = evaluated.some((e) => e.isSuspended);
    return {
      kind: "member_denied",
      user: activeSession.user,
      reason: anySuspended ? "membership_suspended" : "member_only",
      requestedOrgName: evaluated[0]?.ref.name,
      requestedRole: evaluated[0]?.ref.role,
      memberOrgs,
      adminOrgs: [],
    };
  }

  const chosen =
    adminEntries.find((e) => e.isActiveContext) || adminEntries[0];
  if (
    !canAccessAdminSection(
      options.section,
      chosen.permissions,
      chosen.ref.membershipStatus,
    )
  ) {
    return {
      kind: "member_denied",
      user: activeSession.user,
      reason: "section_forbidden",
      requestedOrgName: chosen.ref.name,
      requestedRole: chosen.ref.role,
      memberOrgs,
      adminOrgs,
    };
  }

  return {
    kind: "authorized",
    user: activeSession.user,
    organization: chosen.ref,
    allowedSections: getAllowedAdminSections(
      chosen.permissions,
      chosen.ref.membershipStatus,
    ),
    permissions: chosen.permissions,
    invitableRoles: chosen.invitableRoles,
    adminOrgs,
  };
}

/**
 * Verifies live Flow membership for `/admin.flow/member/welcome`.
 * Never trusts client state or displays confirmed membership without backend proof.
 */
export async function resolveServerMemberOnboarding(): Promise<
  | { kind: "unauthenticated" }
  | { kind: "session_expired" }
  | { kind: "no_membership"; user: PortalSessionUser }
  | {
      kind: "confirmed";
      user: PortalSessionUser;
      organization: MinimalOrgRef;
      hasAnyAdminOrg: boolean;
      firstAdminOrgSlug: string | null;
    }
> {
  const { session, hadCookie } = await readServerPortalSession();
  if (!session) {
    return hadCookie ? { kind: "session_expired" } : { kind: "unauthenticated" };
  }

  const [orgsCall, joinedCookie] = await Promise.all([
    flowAuthedRequest<{ items?: RawOrgListItem[] }>(
      session,
      "/api/v1/organizations?limit=50&offset=0",
    ),
    readMemberJoinedCookie(),
  ]);

  if (orgsCall.invalidated || orgsCall.result.status === 401) {
    return { kind: "session_expired" };
  }

  const items = orgsCall.result.ok ? orgsCall.result.data?.items || [] : [];
  const activeMemberships = items.filter(
    (o) => (o.my_membership_status || "").toLowerCase() === "active",
  );
  if (activeMemberships.length === 0) {
    return { kind: "no_membership", user: orgsCall.session.user };
  }

  const matchedJoined =
    joinedCookie && joinedCookie.user_id === orgsCall.session.user.id
      ? activeMemberships.find((o) => o.id === joinedCookie.organization_id)
      : null;
  const memberOnly = activeMemberships.find((o) => o.my_role === "member");
  const chosen = matchedJoined || memberOnly || activeMemberships[0];

  // Check if user also administers any org (live roles check) so we never guess from role name.
  let firstAdminOrgSlug: string | null = null;
  for (const org of activeMemberships) {
    const r = await flowAuthedRequest<RawRolesInfo>(
      orgsCall.session,
      `/api/v1/organizations/${encodeURIComponent(org.id)}/roles`,
    );
    if (
      r.result.ok &&
      r.result.data &&
      hasAdminPortalAccess(r.result.data.my_permissions, org.my_membership_status)
    ) {
      firstAdminOrgSlug = org.slug || org.id;
      break;
    }
  }

  return {
    kind: "confirmed",
    user: orgsCall.session.user,
    organization: {
      id: chosen.id,
      slug: chosen.slug || chosen.id,
      name: chosen.name,
      role: chosen.my_role,
      membershipStatus: chosen.my_membership_status,
    },
    hasAnyAdminOrg: Boolean(firstAdminOrgSlug),
    firstAdminOrgSlug,
  };
}
