import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { VibeCodingMcpPage } from "@/components/flow/seo-landing-pages";

export const generateMetadata = () => flowMetadata("/vibe-coding-mcp");

export default async function Page() {
  return <VibeCodingMcpPage ar={(await getLocale()) === "ar"} />;
}
