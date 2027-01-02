import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { flowRoutes } from "@/lib/flow-config";
import { FLOW_GUIDES } from "@/lib/flow-guides";
import { FLOW_LEGAL } from "@/lib/flow-legal-config";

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

// Verified real content change dates per route; routes in shared multi-page files
// without an independently tracked edit date omit lastModified rather than guessing.
const VERIFIED_ROUTE_LASTMOD: Record<string, string | { en?: string; ar?: string }> = {
  "/voice-reply": "2026-12-30",
  "/integrations/google": "2026-12-31",
  "/docs/zoom": "2026-12-17",
  "/contact": "2026-12-27",
  "/careers": "2026-11-28",
  "/book": "2026-11-28",
  "/privacy": FLOW_LEGAL.updatedDate,
  "/terms": FLOW_LEGAL.updatedDate,
  "/account-deletion": FLOW_LEGAL.updatedDate,
  "/guides": { en: "2026-12-27", ar: "2027-01-02" },
  "/arabic-voice-dictation": { ar: "2027-01-02" },
};

const GUIDE_LASTMOD = new Map<string, string>(
  FLOW_GUIDES.map((g) => [`/guides/${g.slug}`, g.modifiedAt ?? g.publishedAt])
);

function resolveLastModified(path: string, ar: boolean): string | undefined {
  const guideDate = GUIDE_LASTMOD.get(path);
  if (guideDate) return guideDate;
  const entry = VERIFIED_ROUTE_LASTMOD[path];
  if (!entry) return undefined;
  if (typeof entry === "string") return entry;
  return ar ? entry.ar : entry.en;
}

function buildEntry(path: string, ar: boolean): MetadataRoute.Sitemap[number] {
  const normalized = path === "/" ? "" : path;
  const enUrl = `${SITE_URL}${normalized}`;
  const arUrl = `${SITE_URL}/ar${normalized}`;
  const isHome = path === "/";
  const isHigh = HIGH_PRIORITY_ROUTES.has(path) || path.startsWith("/guides/");
  const isLow = LOW_PRIORITY_ROUTES.has(path);
  const lastModified = resolveLastModified(path, ar);
  return {
    url: ar ? arUrl : enUrl,
    ...(lastModified ? { lastModified } : {}),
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
