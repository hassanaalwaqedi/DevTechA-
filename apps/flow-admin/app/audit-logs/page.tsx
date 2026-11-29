import AuditLogs from "@/components/pages/audit";
import { AdminRouteGuard } from "@/components/server-admin-guard";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <AdminRouteGuard section="audit-logs">
      <AuditLogs />
    </AdminRouteGuard>
  );
}
