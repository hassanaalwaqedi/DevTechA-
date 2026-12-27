import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { VoiceReplyLandingPage } from "@/components/flow/voice-reply-page";

export const generateMetadata = () => flowMetadata("/voice-reply");

export default async function Page() {
  return <VoiceReplyLandingPage ar={(await getLocale()) === "ar"} />;
}
