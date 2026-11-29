import { Suspense } from "react";
import Team from "@/components/pages/team";
import { DataState } from "@/components/ui";
export default function Page() {
  return (
    <Suspense fallback={<DataState state="loading" />}>
      <Team />
    </Suspense>
  );
}
