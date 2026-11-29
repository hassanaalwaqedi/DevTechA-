/**
 * Deny-by-default RBAC authorization rules for HIRZEXA Flow Admin Portal.
 *
 * Security invariants:
 * - Decisions are evaluated strictly from authoritative `my_permissions` and
 *   `my_membership_status` returned live by the Flow backend — never from
 *   hardcoded role-name assumptions alone, localStorage, or client-only state.
 * - Ordinary members (`org:read`, `members:list`, `entitlements:read`,
 *   `policies:read`, `departments:read`, `resources:read` only) possess ZERO
 *   administrative permissions and are denied access to the Admin Portal.
 */

export type AdminSection =
  | "home"
  | "usage"
  | "team"
  | "audit-logs"
  | "settings"
  | "billing"
  | "privacy";

export const ALL_ADMIN_SECTIONS: readonly AdminSection[] = [
  "home",
  "usage",
  "team",
  "audit-logs",
  "settings",
  "billing",
  "privacy",
] as const;

/**
 * Authoritative backend permissions that qualify a user for organization
 * administration in the Flow Admin Portal.
 */
export const ADMIN_PORTAL_PERMISSIONS: ReadonlySet<string> = new Set([
  "admin_portal:access",
  "org:update",
  "org:archive",
  "org:transfer_ownership",
  "members:update_role",
  "members:suspend",
  "members:remove",
  "invitations:create",
  "invitations:list",
  "invitations:revoke",
  "departments:manage",
  "policies:update",
  "usage:read_org",
  "audit:read",
  "seats:manage",
]);

export const TEAM_ADMIN_PERMISSIONS: readonly string[] = [
  "members:update_role",
  "members:suspend",
  "members:remove",
  "invitations:create",
  "invitations:list",
  "invitations:revoke",
  "seats:manage",
];

export const SETTINGS_ADMIN_PERMISSIONS: readonly string[] = [
  "org:update",
  "policies:update",
  "org:archive",
  "org:transfer_ownership",
];

export const BILLING_ADMIN_PERMISSIONS: readonly string[] = [
  "seats:manage",
  "org:update",
  "org:archive",
  "org:transfer_ownership",
];

export const PRIVACY_ADMIN_PERMISSIONS: readonly string[] = [
  "policies:update",
  "org:update",
];

export function isActiveMembership(membershipStatus: string | null | undefined): boolean {
  return (membershipStatus || "").toLowerCase() === "active";
}

export function hasAnyPermission(
  permissions: readonly string[] | null | undefined,
  requiredAny: Iterable<string>,
): boolean {
  if (!permissions || permissions.length === 0) return false;
  const set = new Set(permissions);
  for (const perm of requiredAny) {
    if (set.has(perm)) return true;
  }
  return false;
}

/**
 * Core deny-by-default Admin Portal gate.
 * Ordinary members return false. Suspended/removed members return false.
 */
export function hasAdminPortalAccess(
  permissions: readonly string[] | null | undefined,
  membershipStatus: string | null | undefined = "active",
): boolean {
  if (!isActiveMembership(membershipStatus)) return false;
  return hasAnyPermission(permissions, ADMIN_PORTAL_PERMISSIONS);
}

/**
 * Granular per-section authorization evaluated from backend permissions.
 */
export function canAccessAdminSection(
  section: AdminSection,
  permissions: readonly string[] | null | undefined,
  membershipStatus: string | null | undefined = "active",
): boolean {
  if (!hasAdminPortalAccess(permissions, membershipStatus)) return false;
  const perms = permissions || [];
  switch (section) {
    case "home":
      return true;
    case "usage":
      return hasAnyPermission(perms, ["usage:read_org"]);
    case "team":
      return hasAnyPermission(perms, TEAM_ADMIN_PERMISSIONS);
    case "audit-logs":
      return hasAnyPermission(perms, ["audit:read"]);
    case "settings":
      return hasAnyPermission(perms, SETTINGS_ADMIN_PERMISSIONS);
    case "billing":
      return (
        hasAnyPermission(perms, ["entitlements:read"]) &&
        hasAnyPermission(perms, BILLING_ADMIN_PERMISSIONS)
      );
    case "privacy":
      return hasAnyPermission(perms, PRIVACY_ADMIN_PERMISSIONS);
    default:
      return false;
  }
}

export function getAllowedAdminSections(
  permissions: readonly string[] | null | undefined,
  membershipStatus: string | null | undefined = "active",
): AdminSection[] {
  return ALL_ADMIN_SECTIONS.filter((section) =>
    canAccessAdminSection(section, permissions, membershipStatus),
  );
}
