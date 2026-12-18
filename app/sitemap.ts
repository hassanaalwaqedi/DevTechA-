import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { flowRoutes } from "@/lib/flow-config";

const WEEKLY_ROUTES = new Set([
  "/",
  "/download",
  "/notetaker",
  "/compare/wispr-flow",
  "/arabic-voice-dictation",
  "/windows-ai-dictation",
  "/business",
  "/pricing",
  "/careers",
  "/about",
]);
const HIGH_PRIORITY_ROUTES = new Set([
  "/download",
  "/notetaker",
  "/compare/wispr-flow",
  "/arabic-voice-dictation",
  "/windows-ai-dictation",
]);
const LOW_PRIORITY_ROUTES = new Set(["/privacy", "/terms", "/account-deletion"]);

export default function sitemap(): MetadataRoute.Sitemap {
  return [...flowRoutes, "/book"].map(path => ({
    url: `${SITE_URL}${path === "/" ? "" : path}`,
    lastModified: new Date(),
    changeFrequency: WEEKLY_ROUTES.has(path) ? "weekly" : "monthly",
    priority: path === "/" ? 1.0 : HIGH_PRIORITY_ROUTES.has(path) ? 0.9 : LOW_PRIORITY_ROUTES.has(path) ? 0.5 : 0.8,
    alternates: { languages: { en: `${SITE_URL}${path}?lang=en`, ar: `${SITE_URL}${path}?lang=ar` } },
  }));
}
