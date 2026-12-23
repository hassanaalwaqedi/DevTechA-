import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { CompareMeetingNotetakersPage } from "@/components/flow/seo-landing-pages";

export const generateMetadata = () => flowMetadata("/compare/ai-meeting-notetakers");

export default async function Page() {
  return <CompareMeetingNotetakersPage ar={(await getLocale()) === "ar"} />;
}
