import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { StudentsLecturesPage } from "@/components/flow/arabic-seo-pages";

export const generateMetadata = () => flowMetadata("/students-lectures");

export default async function Page() {
  return <StudentsLecturesPage ar={(await getLocale()) === "ar"} />;
}
