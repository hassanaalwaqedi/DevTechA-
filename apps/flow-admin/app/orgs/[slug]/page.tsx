import { notFound } from "next/navigation";
import Home from "@/components/pages/home";

const VALID_SLUG = /^[a-z0-9](?:[a-z0-9-]{0,78}[a-z0-9])?$/i;

export default async function OrganizationHomePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!VALID_SLUG.test(slug)) {
    notFound();
  }
  return <Home />;
}
