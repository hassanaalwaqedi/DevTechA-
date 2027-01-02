import type { Metadata } from "next";
import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { DictationPage } from "@/components/flow/pages";

export async function generateMetadata(): Promise<Metadata> {
  const base = await flowMetadata("/");
  const isPreviewNoindex =
    process.env.PREVIEW_NOINDEX === "1" || process.env.VERCEL_ENV === "preview";
  return isPreviewNoindex ? { ...base, robots: { index: false, follow: false } } : base;
}

export default async function Page() { return <DictationPage ar={(await getLocale()) === "ar"} />; }
