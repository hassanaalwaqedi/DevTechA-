import type { ReactNode } from "react";
import type { AdminSection } from "@/lib/bff/authorization";
import { resolveServerAdminAuthz } from "@/lib/bff/server-authz";
import { MemberAccessDeniedView } from "./pages/member-onboarding";

/**
 * Server-side route authorization guard for every Admin Portal route.
 *
 * Deny-by-default:
 * - Ordinary members, suspended/removed members, and cross-tenant non-admin
 *   requests NEVER render administrative children or serialize org admin data.
 * - Unauthenticated visitors receive the disconnected sign-in shell cleanly
 *   with zero login redirect loops.
 */
export async function AdminRouteGuard({
  section,
  orgSlug,
  children,
}: {
  section: AdminSection;
  orgSlug?: string;
  children: ReactNode;
}) {
  const authz = await resolveServerAdminAuthz({ section, orgSlug });
  const approvedLaunchUri = process.env.FLOW_APP_LAUNCH_URI || null;

  if (authz.kind === "session_expired") {
    return (
      <MemberAccessDeniedView
        reason="session_expired"
        approvedLaunchUri={approvedLaunchUri}
      />
    );
  }

  if (authz.kind === "member_denied") {
    const firstAdminOrg = authz.adminOrgs[0]
      ? { slug: authz.adminOrgs[0].slug, name: authz.adminOrgs[0].name }
      : null;
    return (
      <MemberAccessDeniedView
        reason={authz.reason}
        userEmail={authz.user.email}
        requestedOrgName={authz.requestedOrgName}
        requestedRole={authz.requestedRole}
        firstAdminOrg={firstAdminOrg}
        approvedLaunchUri={approvedLaunchUri}
      />
    );
  }

  if (authz.kind === "no_organizations" && section !== "home") {
    return (
      <MemberAccessDeniedView
        reason="no_membership"
        userEmail={authz.user.email}
        approvedLaunchUri={approvedLaunchUri}
      />
    );
  }

  return <>{children}</>;
}
