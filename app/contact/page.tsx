import { FlowContactPage } from "@/components/flow/contact";
import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";

export const generateMetadata = () => flowMetadata("/contact");
export default async function ContactPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const [locale, params] = await Promise.all([getLocale(), searchParams]);
  const category = typeof params.category === "string" ? params.category : "";
  return <FlowContactPage key={category} ar={locale === "ar"} initialCategory={category} />;
}
