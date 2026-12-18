import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { ArabicVoiceDictationPage } from "@/components/flow/seo-landing-pages";

export const generateMetadata = () => flowMetadata("/arabic-voice-dictation");

export default async function Page() {
  return <ArabicVoiceDictationPage ar={(await getLocale()) === "ar"} />;
}
