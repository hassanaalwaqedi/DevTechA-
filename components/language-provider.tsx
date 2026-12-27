"use client";

import { createContext, useContext, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Globe } from "lucide-react";
import type { Locale } from "@/lib/locale";

const LanguageContext = createContext<Locale>("en");

export function LanguageProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const effectiveLocale: Locale =
    pathname === "/ar" || pathname.startsWith("/ar/") ? "ar" : "en";
  const resolved = pathname ? effectiveLocale : locale;

  useEffect(() => {
    document.documentElement.lang = resolved;
    document.documentElement.dir = resolved === "ar" ? "rtl" : "ltr";
  }, [resolved]);

  return <LanguageContext.Provider value={resolved}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function LanguageSwitch() {
  const locale = useLanguage();
  function changeLanguage() {
    const nextLocale: Locale = locale === "ar" ? "en" : "ar";
    document.cookie = `devtech_locale=${nextLocale}; Path=/; Max-Age=31536000; SameSite=Lax`;
    const url = new URL(window.location.href);
    url.searchParams.delete("lang");
    const current =
      url.pathname === "/ar"
        ? "/"
        : url.pathname.startsWith("/ar/")
          ? url.pathname.slice(3)
          : url.pathname;
    url.pathname = nextLocale === "ar" ? (current === "/" ? "/ar" : `/ar${current}`) : current;
    window.location.assign(url);
  }
  return (
    <button
      className="language-switch"
      type="button"
      onClick={changeLanguage}
      aria-label={locale === "ar" ? "Switch language to English" : "التبديل إلى اللغة العربية"}
      lang={locale === "ar" ? "en" : "ar"}
    >
      <Globe size={15} className="language-switch-icon" aria-hidden="true" />
      <span>{locale === "ar" ? "EN" : "العربية"}</span>
    </button>
  );
}
