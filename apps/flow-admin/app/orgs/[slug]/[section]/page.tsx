import { Suspense } from "react";
import { notFound } from "next/navigation";
import AuditLogs from "@/components/pages/audit";
import Billing from "@/components/pages/billing";
import Privacy from "@/components/pages/privacy";
import Settings from "@/components/pages/settings";
import Team from "@/components/pages/team";
import Usage from "@/components/pages/usage";
import { DataState } from "@/components/ui";

const VALID_SLUG = /^[a-z0-9](?:[a-z0-9-]{0,78}[a-z0-9])?$/i;

export default async function OrganizationSectionPage({
  params,
}: {
  params: Promise<{ slug: string; section: string }>;
}) {
  const { slug, section } = await params;
  if (!VALID_SLUG.test(slug)) {
    notFound();
  }

  switch (section) {
    case "usage":
      return <Usage />;
    case "team":
      return (
        <Suspense fallback={<DataState state="loading" />}>
          <Team />
        </Suspense>
      );
    case "audit-logs":
      return <AuditLogs />;
    case "settings":
      return <Settings />;
    case "billing":
      return <Billing />;
    case "privacy":
      return <Privacy />;
    default:
      notFound();
  }
}
