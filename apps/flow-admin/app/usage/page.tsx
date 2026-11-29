import Usage from "@/components/pages/usage";
import { AdminRouteGuard } from "@/components/server-admin-guard";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <AdminRouteGuard section="usage">
      <Usage />
    </AdminRouteGuard>
  );
}
