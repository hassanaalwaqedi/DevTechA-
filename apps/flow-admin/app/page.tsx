import Home from "@/components/pages/home";
import { AdminRouteGuard } from "@/components/server-admin-guard";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <AdminRouteGuard section="home">
      <Home />
    </AdminRouteGuard>
  );
}
