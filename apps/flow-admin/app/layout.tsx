import type { Metadata } from "next";
import { Inter, IBM_Plex_Sans_Arabic } from "next/font/google";
import { getPreferences } from "@/lib/preferences";
import { PortalShell } from "@/components/shell";
import "./portal.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});
const arabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600"],
  variable: "--font-arabic",
  display: "swap",
});
export const metadata: Metadata = {
  title: {
    default: "Administration | HIRZEXA Flow",
    template: "%s | HIRZEXA Flow",
  },
  robots: { index: false, follow: false },
  icons: { icon: "/admin.flow/brand/hirzexa-mark.svg" },
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { locale, theme } = await getPreferences();
  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      data-theme={theme}
    >
      <body className={`${inter.variable} ${arabic.variable}`}>
        <PortalShell locale={locale} initialTheme={theme}>
          {children}
        </PortalShell>
      </body>
    </html>
  );
}
