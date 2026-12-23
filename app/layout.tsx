import type { Metadata, Viewport } from "next";
import { Inter, Cormorant_Garamond, IBM_Plex_Sans_Arabic, Amiri } from "next/font/google";
import "./globals.css";
import "./art-direction.css";
import "./motion.css";
import "./startup.css";
import "./rtl.css";
import "./corporate.css";
import "./flow.css";
import { LanguageProvider } from "@/components/language-provider";
import { PublicSiteChrome } from "@/components/public-site-chrome";
import { FLOW_WINDOWS_RELEASE } from "@/lib/flow-config";
import { getLocale } from "@/lib/locale";
import { CONTACT_EMAIL, SITE_URL } from "@/lib/site";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans" });
const editorial = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500"], style: ["normal", "italic"], variable: "--font-flow-serif", display: "swap" });
const arabicSans = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600"], variable: "--font-flow-ar-sans", display: "swap" });
const arabicSerif = Amiri({ subsets: ["arabic"], weight: ["400"], variable: "--font-flow-ar-serif", display: "swap" });

const defaultSocialImage = "/brand/v2/social-card.png";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "HIRZEXA Flow — AI Voice Dictation & Meeting Notetaker", template: "%s | HIRZEXA" },
  description: "HIRZEXA builds intelligent software and HIRZEXA Flow, an Arabic-first and multilingual AI voice dictation and meeting notetaker for Windows. Free on Microsoft Store.",
  applicationName: "HIRZEXA",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/brand/v2/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/brand/v2/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/brand/v2/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: [{ url: "/favicon.ico" }],
    apple: [{ url: "/brand/v2/icon-180.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "HIRZEXA Flow — AI Voice Dictation & Bot-Free Meeting Notetaker",
    description: "HIRZEXA builds HIRZEXA Flow, an Arabic-first and multilingual AI voice dictation (<50ms Hold-to-Talk) and bot-free meeting notetaker for Windows with Ask AI, Vibe Coding, 8 workspace connectors & Knowledge MCP. Free on Microsoft Store.",
    type: "website",
    siteName: "HIRZEXA",
    images: [{ url: defaultSocialImage, width: 1200, height: 630, type: "image/png", alt: "HIRZEXA Flow — Speak naturally. Work effortlessly." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "HIRZEXA Flow — AI Voice Dictation & Bot-Free Meeting Notetaker",
    description: "HIRZEXA builds HIRZEXA Flow, an Arabic-first and multilingual AI voice dictation and bot-free meeting notetaker for Windows. Free on Microsoft Store.",
    images: [defaultSocialImage],
  },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#FFF9F5" };

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();
  const orgId = SITE_URL + "/#organization";
  const websiteId = SITE_URL + "/#website";
  const appId = SITE_URL + "/#hirzexa-flow";
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId,
        name: "HIRZEXA",
        alternateName: ["HIRZEXA Flow", "HirzexaFlow", "هيرزيكسا", "هيرزيكسا فلو"],
        url: SITE_URL,
        logo: SITE_URL + "/brand/v2/hirzexa-mark.png",
        email: CONTACT_EMAIL,
        description: "HIRZEXA builds intelligent software and HIRZEXA Flow, an Arabic-first and multilingual AI voice dictation and meeting notetaker for Windows.",
        sameAs: [
          "https://www.linkedin.com/company/144674058",
          FLOW_WINDOWS_RELEASE.microsoftStoreUrl,
          "https://github.com/HIRZEXA",
        ],
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        name: "HIRZEXA",
        alternateName: ["HIRZEXA Flow", "هيرزيكسا"],
        url: SITE_URL,
        inLanguage: ["en", "ar"],
        publisher: { "@id": orgId },
      },
      {
        "@type": "SoftwareApplication",
        "@id": appId,
        name: "HIRZEXA Flow",
        alternateName: ["HirzexaFlow", "هيرزيكسا فلو", "محرر اجتماعات هيرزيكسا فلو"],
        applicationCategory: "ProductivityApplication",
        applicationSubCategory: "AI Voice Dictation & Meeting Notetaker",
        operatingSystem: "Windows 10, Windows 11",
        softwareVersion: FLOW_WINDOWS_RELEASE.version,
        inLanguage: ["ar", "ar-SA", "en"],
        url: SITE_URL + "/download",
        downloadUrl: FLOW_WINDOWS_RELEASE.microsoftStoreUrl,
        installUrl: FLOW_WINDOWS_RELEASE.microsoftStoreUrl,
        image: SITE_URL + "/brand/v2/social-card.png",
        description:
          locale === "ar"
            ? "هيرزيكسا فلو تطبيق إملاء صوتي فوري وتدوين وتلخيص اجتماعات أونلاين بالذكاء الاصطناعي بدون بوت لويندوز يدعم العربية الفصحى واللهجات (السعودي، المصري، الشامي، اليمني) و100+ لغة مع Ask AI وVibe Coding و8 تكاملات وKnowledge MCP."
            : "Arabic-first and multilingual AI voice dictation (<50ms Hold-to-Talk) and bot-free AI meeting notetaker for Windows supporting Zoom, Google Meet, and Microsoft Teams with Ask AI, Vibe Coding, 8 connectors, and Knowledge MCP.",
        featureList: [
          "Instant <50ms Hold-to-Talk voice dictation with Ctrl+Win or Right Ctrl",
          "Arabic dialects (MSA, Saudi/Gulf, Egyptian, Levantine, Yemeni) & 100+ languages with English code-switching",
          "Bot-free AI Meeting Notetaker for Zoom, Google Meet & Microsoft Teams",
          "Ask AI across meetings with timestamp citations and PDF/DOCX/MD/TXT imports",
          "8 calendar & workspace integrations (Google Calendar, Outlook, Teams, OneDrive, Notion, Slack, Jira, GitHub & Zoom)",
          "Vibe Coding voice dictation with @file mentions and live code symbols",
          "Read-only OAuth 2.1 Knowledge MCP for ChatGPT, Claude & Cursor",
          "Zero AI model training & local Windows DPAPI-encrypted dictation history",
        ],
        offers: [
          {
            "@type": "Offer",
            name: "Free",
            price: "0",
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
            url: FLOW_WINDOWS_RELEASE.microsoftStoreUrl,
          },
          {
            "@type": "Offer",
            name: "Pro (Annual)",
            price: "7",
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
            url: SITE_URL + "/pricing",
          },
          {
            "@type": "Offer",
            name: "Team (Annual, per seat)",
            price: "12",
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
            url: SITE_URL + "/pricing",
          },
        ],
        publisher: { "@id": orgId },
      },
    ],
  };
  return <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}><body className={`corporate-site ${sans.variable} ${editorial.variable} ${arabicSans.variable} ${arabicSerif.variable}`}><LanguageProvider locale={locale}><PublicSiteChrome locale={locale}>{children}</PublicSiteChrome></LanguageProvider><script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(structuredData)}} /></body></html>;
}
