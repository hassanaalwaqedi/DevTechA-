import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { BusinessPage } from "@/components/flow/pages";

export const generateMetadata = () => flowMetadata("/business");
export default async function Page() { return <BusinessPage ar={(await getLocale()) === "ar"} />; }
