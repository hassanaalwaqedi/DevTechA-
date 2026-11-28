import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { InformationPage } from "@/components/flow/information";
export const generateMetadata = () => flowMetadata("/security");
export default async function Page() { return <InformationPage kind="security" ar={(await getLocale()) === "ar"} />; }
