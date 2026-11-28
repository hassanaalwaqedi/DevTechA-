import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { NotetakerPage } from "@/components/flow/pages";

export const generateMetadata = () => flowMetadata("/notetaker");
export default async function Page() { return <NotetakerPage ar={(await getLocale()) === "ar"} />; }
