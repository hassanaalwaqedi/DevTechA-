import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale } from "@/lib/locale";
import { canonicalUrlFor } from "@/lib/flow-metadata";
import { getFlowGuide } from "@/lib/flow-guides";
import { GuideArticlePage } from "@/components/flow/guides-pages";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getFlowGuide(slug);
  if (!guide) return {};

  const ar = (await getLocale()) === "ar";
  const c = ar ? guide.ar : guide.en;
  const path = `/guides/${guide.slug}`;
  const enUrl = canonicalUrlFor(path, false);
  const arUrl = canonicalUrlFor(path, true);
  const canonical = ar ? arUrl : enUrl;
  const isPreviewNoindex =
    process.env.PREVIEW_NOINDEX === "1" || process.env.VERCEL_ENV === "preview";

  return {
    title: { absolute: c.seoTitle },
    description: c.description,
    keywords: c.keywords,
    ...(isPreviewNoindex ? { robots: { index: false, follow: false } } : {}),
    alternates: {
      canonical,
      languages: {
        en: enUrl,
        ar: arUrl,
        "ar-SA": arUrl,
        "x-default": enUrl,
      },
    },
    openGraph: {
      title: c.seoTitle,
      description: c.description,
      url: canonical,
      siteName: "HIRZEXA Flow",
      locale: ar ? "ar_SA" : "en_US",
      alternateLocale: ar ? "en_US" : "ar_SA",
      type: "article",
      publishedTime: guide.publishedAt,
      modifiedTime: guide.modifiedAt ?? guide.publishedAt,
      images: [
        {
          url: "/brand/v2/social-card.png",
          width: 1200,
          height: 630,
          alt: c.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: c.seoTitle,
      description: c.description,
      images: ["/brand/v2/social-card.png"],
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getFlowGuide(slug);
  if (!guide) notFound();

  return <GuideArticlePage ar={(await getLocale()) === "ar"} guide={guide} />;
}
