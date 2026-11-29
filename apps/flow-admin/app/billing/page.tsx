import Billing from "@/components/pages/billing";
import { AdminRouteGuard } from "@/components/server-admin-guard";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <AdminRouteGuard section="billing">
      <Billing />
    </AdminRouteGuard>
  );
}
