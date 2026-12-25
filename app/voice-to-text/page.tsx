import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { VoiceToTextDialectsPage } from "@/components/flow/arabic-seo-pages";

export const generateMetadata = () => flowMetadata("/voice-to-text");

export default async function Page() {
  return <VoiceToTextDialectsPage ar={(await getLocale()) === "ar"} />;
}
