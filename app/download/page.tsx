import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { DownloadPage } from "@/components/flow/conversion";

export const generateMetadata = () => flowMetadata("/download");
export default async function Page() { return <DownloadPage ar={(await getLocale()) === "ar"} />; }
