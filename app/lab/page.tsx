import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { LabPage } from "@/components/flow/pages";

export const generateMetadata = () => flowMetadata("/lab");
export default async function Page() { return <LabPage ar={(await getLocale()) === "ar"} />; }
