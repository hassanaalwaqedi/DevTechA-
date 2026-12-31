/** Public release configuration for HIRZEXA Flow website. */
export const FLOW_WINDOWS_RELEASE = {
  version: "0.1.4",
  channel: "Stable",
  fileName: "HirzexaFlow-Setup-0.1.4.exe",
  sizeLabel: "61.3 MB",
  sha256: "b8aa693ed627b72c13db18b3ab9d72234d3f221922f7570d2bce47733aab8fd3",
  downloadPath: "/download/windows",
  microsoftStoreId: "9N6NHN4CH5ST",
  microsoftStoreUrl: "https://apps.microsoft.com/detail/9N6NHN4CH5ST",
  releaseUrl:
    "https://github.com/HIRZEXA/hirzexa-flow-releases/releases/download/v0.1.4/HirzexaFlow-Setup-0.1.4.exe",
} as const;

export const FLOW_RELEASE = {
  publicDownloads: true,
  billingEnabled: process.env.NEXT_PUBLIC_FLOW_BILLING_ENABLED !== "false",
  billingProvider: "Polar.sh",
  billingPlansApiUrl:
    (process.env.NEXT_PUBLIC_FLOW_API_BASE_URL?.replace(/\/+$/, "") ||
      "https://api.hirzexa.com") + "/api/v1/billing/plans",
  howUsageWorksUrl:
    (process.env.NEXT_PUBLIC_FLOW_API_BASE_URL?.replace(/\/+$/, "") ||
      "https://api.hirzexa.com") + "/usage-guide",
  windows: "available",
  android: "beta",
  macos: "planned",
  ios: "planned",
} as const;

export const FLOW_PLANS = [
  {
    id: "free",
    name: "Free",
    en: "Weekly usage to get started — instant dictation in Arabic & 100+ languages plus bot-free Notetaker.",
    ar: "استخدام أسبوعي للبدء — إملاء صوتي فوري بالعربية وأكثر من ١٠٠ لغة مع تدوين اجتماعات بدون بوت.",
    quotaEn: "Shared weekly allowance · resets Monday 09:00 · all AI (incl. dictation) pauses at 100% · 7-day MCP trial",
    quotaAr: "رصيد أسبوعي مشترك · يتجدد الاثنين 09:00 · عند 100% تتوقف كل ميزات AI بما فيها الإملاء · تجربة MCP ٧ أيام",
    features: ["dictation", "languages"],
  },
  {
    id: "pro",
    name: "Pro",
    en: "10x more usage than Free — bot-free AI Meeting Notetaker, Ask AI, file imports, 8 connectors, Vibe Coding & MCP.",
    ar: "استخدام أكبر بـ 10 أضعاف من Free — تدوين اجتماعات بدون بوت، أسئلة Ask AI، استيراد الملفات، ٨ تكاملات، Vibe Coding وMCP.",
    quotaEn: "10x Free weekly usage · fair-use dictation (~1 extra hr/wk after 100%) · up to 2 hrs/meeting · 1,000 terms",
    quotaAr: "10 أضعاف استخدام Free أسبوعيًا · إملاء عادل مستمر (~ساعة إضافية/أسبوع بعد 100%) · حتى ساعتين/اجتماع · ١٬٠٠٠ مصطلح",
    features: ["dictation", "languages", "meetings", "vibe-coding", "mcp"],
  },
  {
    id: "team",
    name: "Team",
    en: "Pro usage for every seat — 7-day free trial (up to 5 seats), Web Admin Portal, departments, shared dictionary & audit logs.",
    ar: "استخدام Pro لكل مقعد — تجربة مجانية ٧ أيام (حتى ٥ مقاعد)، بوابة إدارة ويب، أقسام، قاموس مشترك، وسجلات تدقيق PDF/CSV.",
    quotaEn: "Pro weekly usage per seat · fair-use dictation (~1 extra hr/wk) · Web Admin Portal & audit logs",
    quotaAr: "رصيد Pro الأسبوعي لكل مقعد · إملاء عادل مستمر (~ساعة إضافية/أسبوع) · بوابة إدارة وتقارير تدقيق",
    features: ["dictation", "languages", "meetings", "vibe-coding", "team"],
  },
] as const;

export const flowRoutes = [
  "/",
  "/features",
  "/changelog",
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
  "/business",
  "/pricing",
  "/lab",
  "/download",
  "/compare/wispr-flow",
  "/arabic-voice-dictation",
  "/windows-ai-dictation",
  "/integrations",
  "/integrations/google",
  "/docs/mcp",
  "/docs/zoom",
  "/security",
  "/help",
  "/about",
  "/careers",
  "/contact",
  "/privacy",
  "/terms",
  "/account-deletion",
];
