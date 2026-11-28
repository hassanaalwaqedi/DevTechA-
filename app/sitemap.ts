import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { flowRoutes } from "@/lib/flow-config";

export default function sitemap(): MetadataRoute.Sitemap {
  return [...flowRoutes, "/book"].map(path => ({
    url: `${SITE_URL}${path === "/" ? "" : path}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : 0.8,
    alternates: { languages: { en: `${SITE_URL}${path}?lang=en`, ar: `${SITE_URL}${path}?lang=ar` } },
  }));
}
