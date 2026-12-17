import { AdminCertificatesClient } from "@/components/admin-certificates-client";
import { AdminShell } from "@/components/admin-shell";
import { requirePermission } from "@/lib/auth";
import { listAuditLogs } from "@/lib/intelligence/audit";
import { hasPermission } from "@/lib/rbac";
import { getCertificateSettings, listCertificates } from "@/lib/certificates/service";

export const dynamic = "force-dynamic";

export default async function AdminCertificatesPage({
  searchParams,
}: {
  searchParams: Promise<{ name?: string; start?: string; end?: string }>;
}) {
  const [{ actor }, resolvedParams] = await Promise.all([
    requirePermission("certificates", "view"),
    searchParams,
  ]);
  const [{ items, stats }, settings, recentActivity] = await Promise.all([
    listCertificates(),
    getCertificateSettings(),
    listAuditLogs({ module: "certificates", limit: 15 }).catch(() => []),
  ]);

  return (
    <AdminShell active="certificates">
      <AdminCertificatesClient
        initialItems={items}
        initialStats={stats}
        initialSettings={settings}
        initialActivity={recentActivity}
        initialPrefill={
          resolvedParams.name || resolvedParams.start || resolvedParams.end
            ? {
                internFullName: resolvedParams.name || "",
                startDate: resolvedParams.start || "",
                endDate: resolvedParams.end || "",
              }
            : undefined
        }
        permissions={{
          canCreate: hasPermission(actor, "certificates", "create"),
          canExport: hasPermission(actor, "certificates", "export"),
          canManage: hasPermission(actor, "certificates", "manage"),
        }}
      />
    </AdminShell>
  );
}
