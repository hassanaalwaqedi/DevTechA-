import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { WindowsAiDictationPage } from "@/components/flow/seo-landing-pages";

export const generateMetadata = () => flowMetadata("/windows-ai-dictation");

export default async function Page() {
  return <WindowsAiDictationPage ar={(await getLocale()) === "ar"} />;
}
