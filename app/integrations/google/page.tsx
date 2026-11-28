import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { GoogleIntegrationPage } from "@/components/flow/google-integration";
export const generateMetadata = () => flowMetadata("/integrations/google");
export default async function Page() { return <GoogleIntegrationPage ar={(await getLocale()) === "ar"} />; }
