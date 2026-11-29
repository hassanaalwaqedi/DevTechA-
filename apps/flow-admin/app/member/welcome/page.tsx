import type { Metadata } from "next";
import { resolveServerMemberOnboarding } from "@/lib/bff/server-authz";
import {
  MemberAccessDeniedView,
  MemberOnboardingView,
} from "@/components/pages/member-onboarding";

export const metadata: Metadata = {
  title: "Welcome to HIRZEXA Flow",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function MemberWelcomePage() {
  const state = await resolveServerMemberOnboarding();
  const approvedLaunchUri = process.env.FLOW_APP_LAUNCH_URI || null;

  if (state.kind === "unauthenticated" || state.kind === "session_expired") {
    return (
      <MemberAccessDeniedView
        reason="session_expired"
        approvedLaunchUri={approvedLaunchUri}
      />
    );
  }

  if (state.kind === "no_membership") {
    return (
      <MemberAccessDeniedView
        reason="no_membership"
        userEmail={state.user.email}
        approvedLaunchUri={approvedLaunchUri}
      />
    );
  }

  return (
    <MemberOnboardingView
      organizationName={state.organization.name}
      organizationSlug={state.organization.slug}
      role={state.organization.role}
      userEmail={state.user.email}
      approvedLaunchUri={approvedLaunchUri}
      adminOrgSlug={state.firstAdminOrgSlug}
    />
  );
}
