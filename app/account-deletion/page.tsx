import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { LegalPage } from "@/components/flow/legal";

export const generateMetadata = () => flowMetadata("/account-deletion");

export default async function Page() {
  return <LegalPage kind="account-deletion" ar={(await getLocale()) === "ar"} />;
}
