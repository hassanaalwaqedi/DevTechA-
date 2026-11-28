import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { InformationPage } from "@/components/flow/information";
export const generateMetadata = () => flowMetadata("/integrations");
export default async function Page() { return <InformationPage kind="integrations" ar={(await getLocale()) === "ar"} />; }
