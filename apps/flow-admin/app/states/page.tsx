import { notFound } from "next/navigation";
import { StatePreview } from "@/components/pages/system";
export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <StatePreview />;
}
