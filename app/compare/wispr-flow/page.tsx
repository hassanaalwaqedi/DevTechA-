import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { CompareWisprFlowPage } from "@/components/flow/seo-landing-pages";

export const generateMetadata = () => flowMetadata("/compare/wispr-flow");

export default async function Page() {
  return <CompareWisprFlowPage ar={(await getLocale()) === "ar"} />;
}
