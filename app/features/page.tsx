import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { FeaturesPage } from "@/components/flow/product-pages";

export const generateMetadata = () => flowMetadata("/features");

export default async function Page() {
  return <FeaturesPage ar={(await getLocale()) === "ar"} />;
}
