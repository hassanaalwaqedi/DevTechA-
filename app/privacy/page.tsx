import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { LegalPage } from "@/components/flow/legal";
export const generateMetadata = () => flowMetadata("/privacy");
export default async function Page() { return <LegalPage kind="privacy" ar={(await getLocale()) === "ar"} />; }
