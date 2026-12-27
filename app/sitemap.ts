import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { flowRoutes } from "@/lib/flow-config";
import { FLOW_GUIDES } from "@/lib/flow-guides";

const WEEKLY_ROUTES = new Set([
  "/",
  "/features",
  "/changelog",
  "/download",
  "/notetaker",
  "/arabic-meeting-notetaker",
  "/meeting-minutes",
  "/voice-reply",
  "/android",
  "/voice-to-text",
  "/students-lectures",
  "/guides",
  "/compare/ai-meeting-notetakers",
  "/vibe-coding-mcp",
  "/compare/wispr-flow",
  "/arabic-voice-dictation",
  "/windows-ai-dictation",
  "/business",
  "/pricing",
  "/integrations",
  "/docs/mcp",
  "/careers",
  "/about",
]);
const HIGH_PRIORITY_ROUTES = new Set([
  "/features",
  "/changelog",
  "/download",
  "/notetaker",
  "/arabic-meeting-notetaker",
  "/meeting-minutes",
  "/voice-reply",
  "/android",
  "/voice-to-text",
  "/students-lectures",
  "/guides",
  "/compare/ai-meeting-notetakers",
  "/vibe-coding-mcp",
  "/docs/mcp",
  "/compare/wispr-flow",
  "/arabic-voice-dictation",
  "/windows-ai-dictation",
  "/pricing",
]);
const LOW_PRIORITY_ROUTES = new Set(["/privacy", "/terms", "/account-deletion"]);

function buildEntry(path: string, ar: boolean): MetadataRoute.Sitemap[number] {
  const normalized = path === "/" ? "" : path;
  const enUrl = `${SITE_URL}${normalized}`;
  const arUrl = `${SITE_URL}/ar${normalized}`;
  const isHome = path === "/";
  const isHigh = HIGH_PRIORITY_ROUTES.has(path) || path.startsWith("/guides/");
  const isLow = LOW_PRIORITY_ROUTES.has(path);
  return {
    url: ar ? arUrl : enUrl,
    lastModified: new Date(),
    changeFrequency: WEEKLY_ROUTES.has(path) || path.startsWith("/guides/") ? "weekly" : "monthly",
    priority: isHome ? 1.0 : isHigh ? 0.95 : isLow ? 0.5 : 0.8,
    alternates: {
      languages: {
        en: enUrl,
        ar: arUrl,
        "ar-SA": arUrl,
      },
    },
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  const guideRoutes = FLOW_GUIDES.map((g) => `/guides/${g.slug}`);
  const routes = [...flowRoutes, ...guideRoutes, "/book"];
  const entries: MetadataRoute.Sitemap = [];
  for (const path of routes) {
    entries.push(buildEntry(path, false));
    entries.push(buildEntry(path, true));
  }
  return entries;
}
