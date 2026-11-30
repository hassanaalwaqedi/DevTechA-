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
import { isValidPortalAccessToken, unsealPayload } from "./crypto";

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

interface RawMeAccessWorkspace {
  organization_id: string;
  name: string;
  slug: string;
  status: string;
  role: string;
  membership_status: string;
  is_active_context?: boolean;
  admin_portal_eligible: boolean;
  effective_permissions?: string[];
  invitable_roles?: string[];
  native_app_deep_link?: string;
}

interface RawMeAccessContext {
  user: PortalSessionUser;
  teams_enabled: boolean;
  has_any_organization: boolean;
  has_any_admin_portal_access: boolean;
  recommended_web_destination: "admin_portal" | "member_onboarding" | "create_team";
  workspaces?: RawMeAccessWorkspace[];
}

export async function readServerPortalSession(): Promise<{
  session: SealedPortalSession | null;
  hadCookie: boolean;
}> {
  const store = await cookies();
  const raw = store.get(PORTAL_SESSION_COOKIE)?.value;
  if (!raw) return { session: null, hadCookie: false };
  const session = unsealPayload<SealedPortalSession>(raw);
  if (
    !session ||
    !session.access_token ||
    !session.user ||
    !isValidPortalAccessToken(session.access_token)
  ) {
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

  // Primary v1.4.0 authoritative access context: GET /api/v1/organizations/me/access.
  const accessCall = await flowAuthedRequest<RawMeAccessContext>(
    session,
    "/api/v1/organizations/me/access",
  );
  if (accessCall.invalidated || accessCall.result.status === 401) {
    return { kind: "session_expired" };
  }

  let activeSession = accessCall.session;
  let teamsEnabled = false;
  let evaluated: Array<{
    ref: MinimalOrgRef;
    isActiveContext: boolean;
    isAdmin: boolean;
    isSuspended: boolean;
    permissions: string[];
    invitableRoles: string[];
  }> = [];

  if (accessCall.result.ok && accessCall.result.data) {
    const ctx = accessCall.result.data;
    teamsEnabled = Boolean(ctx.teams_enabled);
    const workspaces = ctx.workspaces || [];
    if (workspaces.length === 0) {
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

    evaluated = workspaces.map((ws) => {
      const permissions = ws.effective_permissions || [];
      const membershipStatus = ws.membership_status || "active";
      const isSuspended = membershipStatus.toLowerCase() === "suspended";
      const isAdmin =
        Boolean(ws.admin_portal_eligible) &&
        hasAdminPortalAccess(permissions, membershipStatus);
      return {
        ref: {
          id: ws.organization_id,
          slug: ws.slug || ws.organization_id,
          name: ws.name,
          role: ws.role,
          membershipStatus,
        },
        isActiveContext: Boolean(ws.is_active_context),
        isAdmin,
        isSuspended,
        permissions,
        invitableRoles: ws.invitable_roles || [],
      };
    });
  } else {
    // Compatibility fallback only when /me/access is unavailable (404 in older fixtures).
    const [capCall, orgsCall] = await Promise.all([
      flowAuthedRequest<{ teams_enabled?: boolean }>(
        activeSession,
        "/api/v1/organizations/capabilities",
      ),
      flowAuthedRequest<{ items?: RawOrgListItem[] }>(
        activeSession,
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

    activeSession = orgsCall.session;
    const rawOrgs = orgsCall.result.data?.items || [];
    teamsEnabled = Boolean(capCall.result.data?.teams_enabled);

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

    evaluated = await Promise.all(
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
  }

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

  const [accessCall, joinedCookie] = await Promise.all([
    flowAuthedRequest<RawMeAccessContext>(
      session,
      "/api/v1/organizations/me/access",
    ),
    readMemberJoinedCookie(),
  ]);

  if (accessCall.invalidated || accessCall.result.status === 401) {
    return { kind: "session_expired" };
  }

  if (accessCall.result.ok && accessCall.result.data) {
    const workspaces = (accessCall.result.data.workspaces || []).filter(
      (w) => (w.membership_status || "").toLowerCase() === "active",
    );
    if (workspaces.length === 0) {
      return { kind: "no_membership", user: accessCall.session.user };
    }
    const matchedJoined =
      joinedCookie && joinedCookie.user_id === accessCall.session.user.id
        ? workspaces.find((w) => w.organization_id === joinedCookie.organization_id)
        : null;
    const memberOnly = workspaces.find((w) => !w.admin_portal_eligible);
    const chosen = matchedJoined || memberOnly || workspaces[0];
    const firstAdmin = workspaces.find(
      (w) =>
        w.admin_portal_eligible &&
        hasAdminPortalAccess(w.effective_permissions, w.membership_status),
    );
    return {
      kind: "confirmed",
      user: accessCall.session.user,
      organization: {
        id: chosen.organization_id,
        slug: chosen.slug || chosen.organization_id,
        name: chosen.name,
        role: chosen.role,
        membershipStatus: chosen.membership_status,
      },
      hasAnyAdminOrg: Boolean(firstAdmin),
      firstAdminOrgSlug: firstAdmin ? firstAdmin.slug || firstAdmin.organization_id : null,
    };
  }

  const orgsCall = await flowAuthedRequest<{ items?: RawOrgListItem[] }>(
    accessCall.session,
    "/api/v1/organizations?limit=50&offset=0",
  );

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
