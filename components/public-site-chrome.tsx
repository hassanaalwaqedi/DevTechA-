"use client";

import { usePathname } from "next/navigation";
import { useLanguage } from "@/components/language-provider";
import { VisitorTracker } from "@/components/visitor-tracker";
import { CookieConsentBanner } from "@/components/cookie-consent-banner";
import type { Locale } from "@/lib/locale";
import { FlowHeader, FlowFooter } from "@/components/flow/chrome";
import { isCorporateAdminPath, isFlowAdminPath } from "@/lib/admin-route-boundary";

/**
 * Isolates public marketing navigation, booking widgets, cookie banner, visitor tracker,
 * and marketing footer so `/admin/*` runs in its own authenticated application layout.
 */
export function PublicSiteChrome({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "";
  const activeLocale = useLanguage() || locale;
  const cleanPathname = pathname === "/ar" ? "/" : pathname.startsWith("/ar/") ? pathname.slice(3) : pathname;
  const isStandaloneApp =
    isCorporateAdminPath(cleanPathname) || isFlowAdminPath(cleanPathname) ||
    cleanPathname.startsWith("/interview") ||
    cleanPathname === "/book";

  if (isStandaloneApp) {
    return (
      <>
        {cleanPathname === "/book" ? <VisitorTracker /> : null}
        {children}
      </>
    );
  }

  const legal = cleanPathname === "/privacy" || cleanPathname === "/terms" || cleanPathname === "/account-deletion" || cleanPathname === "/integrations/google";
  return <div className={`flow-site${legal ? " flow-legal-shell" : ""}`}><FlowHeader /><VisitorTracker />{children}<CookieConsentBanner />{legal ? <footer className="flow-legal-footer"><span>HIRZEXA Flow · Hassan Alwaqedi</span><a href={activeLocale === "ar" ? "/ar/privacy" : "/privacy"}>{activeLocale === "ar" ? "الخصوصية" : "Privacy"}</a><a href={activeLocale === "ar" ? "/ar/terms" : "/terms"}>{activeLocale === "ar" ? "الشروط" : "Terms"}</a><a href={activeLocale === "ar" ? "/ar/account-deletion" : "/account-deletion"}>{activeLocale === "ar" ? "حذف الحساب" : "Account deletion"}</a><a href="mailto:support@hirzexa.com">support@hirzexa.com</a></footer> : <FlowFooter ar={activeLocale === "ar"} />}</div>;
}
