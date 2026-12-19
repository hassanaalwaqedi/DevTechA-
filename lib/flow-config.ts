/** Public release configuration for HIRZEXA Flow website. */
export const FLOW_WINDOWS_RELEASE = {
  version: "0.1.2",
  channel: "Stable",
  fileName: "HirzexaFlow-Setup-0.1.2.exe",
  sizeLabel: "60.5 MB",
  sha256: "12b14b9e6af4829246de4eec4c1f85dad96e75e7d0264984e9defe3b8a967a05",
  downloadPath: "/download/windows",
  microsoftStoreId: "9N6NHN4CH5ST",
  microsoftStoreUrl: "https://apps.microsoft.com/detail/9N6NHN4CH5ST",
  releaseUrl:
    "https://github.com/HIRZEXA/hirzexa-flow-releases/releases/download/v0.1.2/HirzexaFlow-Setup-0.1.2.exe",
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
    en: "Start dictating in Arabic and 100+ languages — free forever.",
    ar: "ابدأ الإملاء بالعربية وأكثر من ١٠٠ لغة — مجانًا للأبد.",
    quotaEn: "10 min/day · 120 min/month · 250 dictionary terms",
    quotaAr: "١٠ دقائق/يوم · ١٢٠ دقيقة/شهر · ٢٥٠ مصطلح قاموس",
    features: ["dictation", "languages"],
  },
  {
    id: "pro",
    name: "Pro",
    monthlyUsd: 9,
    annualMonthlyUsd: 7,
    annualTotalUsd: 84,
    en: "Full AI voice dictation, Meeting Notetaker, Vibe Coding & MCP.",
    ar: "إملاء صوتي متقدم، وتدوين وتلخيص الاجتماعات، وVibe Coding وMCP.",
    quotaEn: "180 min/day · 1,200 min/month (~20 hrs) · 1,000 dictionary terms",
    quotaAr: "١٨٠ دقيقة/يوم · ١٬٢٠٠ دقيقة/شهر (~٢٠ ساعة) · ١٬٠٠٠ مصطلح قاموس",
    features: ["dictation", "languages", "meetings", "vibe-coding", "mcp"],
  },
  {
    id: "team",
    name: "Team",
    monthlyUsd: 15,
    annualMonthlyUsd: 12,
    annualTotalUsd: 144,
    en: "Shared voice intelligence, departments, and centralized seat controls.",
    ar: "ذكاء صوتي مشترك للفرق، وأقسام، وإدارة مركزية للمقاعد.",
    quotaEn: "180 min/day · 1,200 min/seat/month · Shared dictionary & snippets",
    quotaAr: "١٨٠ دقيقة/يوم · ١٬٢٠٠ دقيقة/مقعد/شهر · قاموس واختصارات مشتركة",
    features: ["dictation", "languages", "meetings", "vibe-coding", "team"],
  },
] as const;

export const flowRoutes = [
  "/",
  "/notetaker",
  "/business",
  "/pricing",
  "/lab",
  "/download",
  "/compare/wispr-flow",
  "/arabic-voice-dictation",
  "/windows-ai-dictation",
  "/integrations",
  "/integrations/google",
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
