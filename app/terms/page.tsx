import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { LegalPage } from "@/components/flow/legal";
export const generateMetadata = () => flowMetadata("/terms");
export default async function Page() { return <LegalPage kind="terms" ar={(await getLocale()) === "ar"} />; }
