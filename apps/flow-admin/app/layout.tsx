import type { Metadata } from "next";
import { Inter, IBM_Plex_Sans_Arabic } from "next/font/google";
import { resolveServerAdminAuthz } from "@/lib/bff/server-authz";
import { EMPTY_CAPABILITIES } from "@/lib/integration/adapter";
import type { FlowCapabilities, FlowIdentity } from "@/lib/integration/types";
import { getPreferences } from "@/lib/preferences";
import { PortalShell } from "@/components/shell";
import "./portal.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});
const arabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600"],
  variable: "--font-arabic",
  display: "swap",
});
export const metadata: Metadata = {
  title: {
    default: "Administration | HIRZEXA Flow",
    template: "%s | HIRZEXA Flow",
  },
  robots: { index: false, follow: false },
  icons: { icon: "/admin.flow/brand/hirzexa-mark.svg" },
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [{ locale, theme }, authz] = await Promise.all([
    getPreferences(),
    resolveServerAdminAuthz({ section: "home" }),
  ]);

  let initialIdentity: FlowIdentity | null = null;
  let initialShellMode: "unauthenticated" | "admin" | "member_only" =
    "unauthenticated";
  let initialAllowedSections: string[] = [];
  let initialCapabilities: FlowCapabilities = EMPTY_CAPABILITIES;

  if (authz.kind === "authorized") {
    initialIdentity = {
      userId: authz.user.id,
      email: authz.user.email,
      emailVerified: true,
      displayName: authz.user.display_name,
    };
    initialShellMode = "admin";
    initialAllowedSections = authz.allowedSections;
    const permSet = new Set(authz.permissions);
    const canInvite =
      permSet.has("invitations:create") && authz.invitableRoles.length > 0;
    initialCapabilities = {
      canInviteMembers: canInvite,
      canViewPendingInvitations: permSet.has("invitations:list"),
      canResendInvitations: canInvite,
      canRevokeInvitations: permSet.has("invitations:revoke"),
      canManageMembers:
        permSet.has("members:update_role") ||
        permSet.has("members:suspend") ||
        permSet.has("members:remove"),
    };
  } else if (authz.kind === "no_organizations") {
    initialIdentity = {
      userId: authz.user.id,
      email: authz.user.email,
      emailVerified: true,
      displayName: authz.user.display_name,
    };
    initialShellMode = "admin";
    initialAllowedSections = ["home"];
  } else if (authz.kind === "member_denied") {
    initialIdentity = {
      userId: authz.user.id,
      email: authz.user.email,
      emailVerified: true,
      displayName: authz.user.display_name,
    };
    initialShellMode = authz.adminOrgs.length > 0 ? "admin" : "member_only";
    initialAllowedSections = [];
  }

  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      data-theme={theme}
    >
      <body className={`${inter.variable} ${arabic.variable}`}>
        <PortalShell
          locale={locale}
          initialTheme={theme}
          initialIdentity={initialIdentity}
          initialShellMode={initialShellMode}
          initialAllowedSections={initialAllowedSections}
          initialCapabilities={initialCapabilities}
        >
          {children}
        </PortalShell>
      </body>
    </html>
  );
}
