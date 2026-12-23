import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { ChangelogPage } from "@/components/flow/product-pages";

export const generateMetadata = () => flowMetadata("/changelog");

export default async function Page() {
  return <ChangelogPage ar={(await getLocale()) === "ar"} />;
}
