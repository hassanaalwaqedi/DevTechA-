import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { GuidesIndexPage } from "@/components/flow/guides-pages";

export const generateMetadata = () => flowMetadata("/guides");

export default async function Page() {
  return <GuidesIndexPage ar={(await getLocale()) === "ar"} />;
}
