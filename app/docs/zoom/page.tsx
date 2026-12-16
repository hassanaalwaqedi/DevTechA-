import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { ZoomDocsPage } from "@/components/flow/zoom-docs";

export const generateMetadata = () => flowMetadata("/docs/zoom");

export default async function Page() {
  return <ZoomDocsPage ar={(await getLocale()) === "ar"} />;
}
