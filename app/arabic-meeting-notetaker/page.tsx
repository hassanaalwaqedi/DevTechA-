import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { ArabicMeetingNotetakerPage } from "@/components/flow/seo-landing-pages";

export const generateMetadata = () => flowMetadata("/arabic-meeting-notetaker");

export default async function Page() {
  return <ArabicMeetingNotetakerPage ar={(await getLocale()) === "ar"} />;
}
