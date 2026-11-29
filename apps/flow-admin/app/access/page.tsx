import { Suspense } from "react";
import { AccessPage } from "@/components/pages/system";
import { DataState } from "@/components/ui";

export default function Page() {
  return (
    <Suspense fallback={<DataState state="loading" />}>
      <AccessPage />
    </Suspense>
  );
}
