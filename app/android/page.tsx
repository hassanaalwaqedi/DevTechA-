import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { AndroidVoiceKeyboardPage } from "@/components/flow/arabic-seo-pages";

export const generateMetadata = () => flowMetadata("/android");

export default async function Page() {
  return <AndroidVoiceKeyboardPage ar={(await getLocale()) === "ar"} />;
}
