import { AdminOffersClient } from "@/components/admin-offers-client";
import { AdminShell } from "@/components/admin-shell";
import { requirePermission } from "@/lib/auth";
import { isResendConfigured } from "@/lib/email/transactional";
import { listInternshipOffers } from "@/lib/offers/service";
import { hasPermission } from "@/lib/rbac";

export const dynamic = "force-dynamic";

export default async function AdminOffersPage({
  searchParams,
}: {
  searchParams: Promise<{
    new?: string;
    name?: string;
    email?: string;
    role?: string;
    appId?: string;
  }>;
}) {
  const [{ actor }, sp] = await Promise.all([
    requirePermission("certificates", "view"),
    searchParams,
  ]);
  const { items, stats, migrationRequired } = await listInternshipOffers();

  return (
    <AdminShell active="offers">
      <AdminOffersClient
        initialItems={items}
        initialStats={stats}
        migrationRequired={Boolean(migrationRequired)}
        resendConfigured={isResendConfigured()}
        prefill={
          sp.new === "1" || sp.name || sp.email || sp.role
            ? {
                openCreate: true,
                internFullName: sp.name || "",
                internEmail: sp.email || "",
                positionTitle: sp.role || "",
                applicationId: sp.appId || "",
              }
            : undefined
        }
        permissions={{
          canCreate: hasPermission(actor, "certificates", "create"),
          canManage: hasPermission(actor, "certificates", "manage"),
        }}
      />
    </AdminShell>
  );
}
