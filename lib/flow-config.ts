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
  billingEnabled: false,
  windows: "available",
  android: "development",
  macos: "planned",
  ios: "planned",
} as const;

export const FLOW_PLANS = [
  { name: "Free", en: "A little more room for your ideas.", ar: "مساحة أكبر لأفكارك.", features: ["dictation", "languages"] },
  { name: "Pro", en: "For a day that moves with you.", ar: "ليوم عمل يواكب أفكارك.", features: ["dictation", "languages", "meetings"] },
  { name: "Business", en: "Better communication, together.", ar: "تواصل أفضل، معًا.", features: ["dictation", "languages", "meetings", "consultation"] },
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
