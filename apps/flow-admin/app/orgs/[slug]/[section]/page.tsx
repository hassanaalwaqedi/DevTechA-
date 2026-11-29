import { Suspense } from "react";
import { notFound } from "next/navigation";
import AuditLogs from "@/components/pages/audit";
import Billing from "@/components/pages/billing";
import Privacy from "@/components/pages/privacy";
import Settings from "@/components/pages/settings";
import Team from "@/components/pages/team";
import Usage from "@/components/pages/usage";
import { AdminRouteGuard } from "@/components/server-admin-guard";
import { DataState } from "@/components/ui";
import type { AdminSection } from "@/lib/bff/authorization";

const VALID_SLUG = /^[a-z0-9](?:[a-z0-9-]{0,78}[a-z0-9])?$/i;

export const dynamic = "force-dynamic";

export default async function OrganizationSectionPage({
  params,
}: {
  params: Promise<{ slug: string; section: string }>;
}) {
  const { slug, section } = await params;
  if (!VALID_SLUG.test(slug)) {
    notFound();
  }

  const validSections: Record<string, { section: AdminSection; node: React.ReactNode }> = {
    usage: { section: "usage", node: <Usage /> },
    team: {
      section: "team",
      node: (
        <Suspense fallback={<DataState state="loading" />}>
          <Team />
        </Suspense>
      ),
    },
    "audit-logs": { section: "audit-logs", node: <AuditLogs /> },
    settings: { section: "settings", node: <Settings /> },
    billing: { section: "billing", node: <Billing /> },
    privacy: { section: "privacy", node: <Privacy /> },
  };

  const matched = validSections[section];
  if (!matched) {
    notFound();
  }

  return (
    <AdminRouteGuard section={matched.section} orgSlug={slug}>
      {matched.node}
    </AdminRouteGuard>
  );
}
