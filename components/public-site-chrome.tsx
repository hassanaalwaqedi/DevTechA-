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
  const pathname = usePathname();
  const isStandaloneApp =
    isCorporateAdminPath(pathname || "") || isFlowAdminPath(pathname || "") ||
    pathname?.startsWith("/interview") ||
    pathname === "/book";

  if (isStandaloneApp) {
    return (
      <>
        {pathname === "/book" ? <VisitorTracker /> : null}
        {children}
      </>
    );
  }

  const legal = pathname === "/privacy" || pathname === "/terms" || pathname === "/account-deletion" || pathname === "/integrations/google";
  return <div className={`flow-site${legal ? " flow-legal-shell" : ""}`}><FlowHeader /><VisitorTracker />{children}<CookieConsentBanner />{legal ? <footer className="flow-legal-footer"><span>HIRZEXA Flow · Hassan Alwaqedi</span><a href="/privacy">{locale === "ar" ? "الخصوصية" : "Privacy"}</a><a href="/terms">{locale === "ar" ? "الشروط" : "Terms"}</a><a href="/account-deletion">{locale === "ar" ? "حذف الحساب" : "Account deletion"}</a><a href="mailto:support@hirzexa.com">support@hirzexa.com</a></footer> : <FlowFooter ar={locale === "ar"} />}</div>;
}
