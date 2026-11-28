import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { DictationPage } from "@/components/flow/pages";

export const generateMetadata = () => flowMetadata("/");
export default async function Page() { return <DictationPage ar={(await getLocale()) === "ar"} />; }
