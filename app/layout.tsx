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
import { getLocale } from "@/lib/locale";
import { CONTACT_EMAIL, SITE_URL } from "@/lib/site";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans" });
const editorial = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500"], style: ["normal", "italic"], variable: "--font-flow-serif", display: "swap" });
const arabicSans = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600"], variable: "--font-flow-ar-sans", display: "swap" });
const arabicSerif = Amiri({ subsets: ["arabic"], weight: ["400"], variable: "--font-flow-ar-serif", display: "swap" });

const defaultSocialImage = "/images/flow/og.png";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "HIRZEXA Flow | Voice productivity", template: "%s | HIRZEXA" },
  description: "HIRZEXA builds intelligent software and HIRZEXA Flow, an Arabic-first voice productivity platform for dictation, writing, and meeting notes.",
  applicationName: "HIRZEXA",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [{ url: "/brand/flow-favicon-32.png", sizes: "32x32", type: "image/png" }, { url: "/brand/flow-icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/brand/flow-apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "HIRZEXA Flow | Voice productivity",
    description: "HIRZEXA builds intelligent software and HIRZEXA Flow, an Arabic-first voice productivity platform for dictation, writing, and meeting notes.",
    type: "website",
    siteName: "HIRZEXA",
    images: [{ url: defaultSocialImage, width: 1200, height: 630, type: "image/png", alt: "HIRZEXA — Speak naturally. Work effortlessly." }],
  },
  alternates: { canonical: "/" },
  twitter: {
    card: "summary_large_image",
    title: "HIRZEXA Flow | Voice productivity",
    description: "HIRZEXA builds intelligent software and HIRZEXA Flow, an Arabic-first voice productivity platform for dictation, writing, and meeting notes.",
    images: [defaultSocialImage],
  },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#FFF9F5" };

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();
  const organization = {"@context": "https://schema.org", "@type": "Organization", name: "HIRZEXA", url: SITE_URL, logo: `${SITE_URL}/brand/flow-symbol.svg`, email: CONTACT_EMAIL, description: "HIRZEXA builds intelligent software and HIRZEXA Flow, an Arabic-first voice productivity platform for dictation, writing, and meeting notes."};
  return <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}><body className={`corporate-site ${sans.variable} ${editorial.variable} ${arabicSans.variable} ${arabicSerif.variable}`}><LanguageProvider locale={locale}><PublicSiteChrome locale={locale}>{children}</PublicSiteChrome></LanguageProvider><script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(organization)}} /></body></html>;
}
