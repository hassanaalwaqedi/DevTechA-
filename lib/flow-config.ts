/** Public release gates. Change only after signed artifacts and commercial terms are approved. */
export const FLOW_RELEASE = {
  publicDownloads: false,
  billingEnabled: false,
  windows: "development",
  android: "development",
  macos: "planned",
  ios: "planned",
} as const;

export const FLOW_PLANS = [
  { name: "Free", en: "A little more room for your ideas.", ar: "مساحة أكبر لأفكارك.", features: ["dictation", "languages"] },
  { name: "Pro", en: "For a day that moves with you.", ar: "ليوم عمل يواكب أفكارك.", features: ["dictation", "languages", "meetings"] },
  { name: "Business", en: "Better communication, together.", ar: "تواصل أفضل، معًا.", features: ["dictation", "languages", "meetings", "consultation"] },
] as const;

export const flowRoutes = ["/", "/notetaker", "/business", "/pricing", "/lab", "/download", "/integrations", "/integrations/google", "/security", "/help", "/about", "/careers", "/contact", "/privacy", "/terms", "/account-deletion"];
