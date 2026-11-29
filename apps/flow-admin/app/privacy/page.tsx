import Privacy from "@/components/pages/privacy";
import { AdminRouteGuard } from "@/components/server-admin-guard";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <AdminRouteGuard section="privacy">
      <Privacy />
    </AdminRouteGuard>
  );
}
