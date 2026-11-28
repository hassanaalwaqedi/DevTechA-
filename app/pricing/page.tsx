import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { PricingPage } from "@/components/flow/conversion";

export const generateMetadata = () => flowMetadata("/pricing");
export default async function Page() { return <PricingPage ar={(await getLocale()) === "ar"} />; }
