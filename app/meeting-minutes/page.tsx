import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { MeetingMinutesPage } from "@/components/flow/arabic-seo-pages";

export const generateMetadata = () => flowMetadata("/meeting-minutes");

export default async function Page() {
  return <MeetingMinutesPage ar={(await getLocale()) === "ar"} />;
}
