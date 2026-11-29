import { Suspense } from "react";
import Team from "@/components/pages/team";
import { AdminRouteGuard } from "@/components/server-admin-guard";
import { DataState } from "@/components/ui";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <AdminRouteGuard section="team">
      <Suspense fallback={<DataState state="loading" />}>
        <Team />
      </Suspense>
    </AdminRouteGuard>
  );
}
