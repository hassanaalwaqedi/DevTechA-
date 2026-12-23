import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { McpDocsPage } from "@/components/flow/product-pages";

export const generateMetadata = () => flowMetadata("/docs/mcp");

export default async function Page() {
  return <McpDocsPage ar={(await getLocale()) === "ar"} />;
}
