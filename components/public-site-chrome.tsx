"use client";

import { usePathname } from "next/navigation";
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
  return <div className={`flow-site${legal ? " flow-legal-shell" : ""}`}><FlowHeader /><VisitorTracker />{children}<CookieConsentBanner />{legal ? <footer className="flow-legal-footer"><span>HIRZEXA Flow · Hassan Alwaqedi</span><a href={locale === "ar" ? "/ar/privacy" : "/privacy"}>{locale === "ar" ? "الخصوصية" : "Privacy"}</a><a href={locale === "ar" ? "/ar/terms" : "/terms"}>{locale === "ar" ? "الشروط" : "Terms"}</a><a href={locale === "ar" ? "/ar/account-deletion" : "/account-deletion"}>{locale === "ar" ? "حذف الحساب" : "Account deletion"}</a><a href="mailto:support@hirzexa.com">support@hirzexa.com</a></footer> : <FlowFooter ar={locale === "ar"} />}</div>;
}
