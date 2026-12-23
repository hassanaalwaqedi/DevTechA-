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
  windows: "available",
  android: "development",
  macos: "planned",
  ios: "planned",
} as const;

export const FLOW_PLANS = [
  {
    id: "free",
    name: "Free",
    monthlyUsd: 0,
    annualMonthlyUsd: 0,
    annualTotalUsd: 0,
    en: "Instant <50ms AI dictation in Arabic & 100+ languages plus basic Notetaker — free forever.",
    ar: "إملاء صوتي فوري بالعربية واللهجات وأكثر من ١٠٠ لغة مع تدوين اجتماعات أساسي — مجانًا للأبد.",
    quotaEn: "10 min/day · 120 min/mo · 3 file imports/mo · 5 Ask AI/day · 7-day MCP trial",
    quotaAr: "١٠ دقائق/يوم · ١٢٠ دقيقة/شهر · ٣ ملفات/شهر · ٥ أسئلة AI/يوم · تجربة MCP ٧ أيام",
    features: ["dictation", "languages"],
  },
  {
    id: "pro",
    name: "Pro",
    monthlyUsd: 9,
    annualMonthlyUsd: 7,
    annualTotalUsd: 84,
    en: "Bot-free AI Meeting Notetaker, unlimited Ask AI & file imports, 8 connectors, Vibe Coding & MCP.",
    ar: "تدوين وتلخيص اجتماعات بدون بوت، أسئلة Ask AI واستيراد غير محدود، ٨ تكاملات، Vibe Coding وMCP.",
    quotaEn: "180 min/day · 1,200 min/mo (~20 hrs) · Unlimited Ask AI & imports · 1,000 terms",
    quotaAr: "١٨٠ دقيقة/يوم · ١٬٢٠٠ دقيقة/شهر (~٢٠ ساعة) · Ask AI واستيراد غير محدود · ١٬٠٠٠ مصطلح",
    features: ["dictation", "languages", "meetings", "vibe-coding", "mcp"],
  },
  {
    id: "team",
    name: "Team",
    monthlyUsd: 15,
    annualMonthlyUsd: 12,
    annualTotalUsd: 144,
    en: "7-day free trial (up to 5 seats), Web Admin Portal, departments, shared dictionary & audit logs.",
    ar: "تجربة مجانية ٧ أيام (حتى ٥ مقاعد)، بوابة إدارة ويب، أقسام، قاموس مشترك، وسجلات تدقيق PDF/CSV.",
    quotaEn: "180 min/day · 1,200 min/seat/mo · Web Admin Portal · Shared dictionary & audit logs",
    quotaAr: "١٨٠ دقيقة/يوم · ١٬٢٠٠ دقيقة/مقعد/شهر · بوابة إدارة · قاموس مشترك وتقارير تدقيق",
    features: ["dictation", "languages", "meetings", "vibe-coding", "team"],
  },
] as const;

export const flowRoutes = [
  "/",
  "/features",
  "/changelog",
  "/notetaker",
  "/arabic-meeting-notetaker",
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
