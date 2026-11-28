"use client";

import { HIRZEXA_BRAND } from "@/lib/brand";

import Link from "next/link";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { LanguageSwitch, useLanguage } from "@/components/language-provider";
import { GradientButton } from "@/components/ui/GradientButton";

const navItems = [
  { en: "Services", ar: "الخدمات", href: "/services", aliases: ["/technology", "/expertise"] },
  { en: "Solutions", ar: "الحلول", href: "/solutions", aliases: ["/applications"] },
  { en: "Products", ar: "المنتجات", href: "/products", aliases: ["/work"] },
  { en: "AEGIS", ar: "AEGIS", href: "/products/aegis-ai", aliases: [] },
  { en: "Engineering", ar: "الهندسة", href: "/engineering", aliases: [] },
  { en: "About", ar: "الشركة", href: "/about", aliases: [] },
  { en: "Careers", ar: "الوظائف", href: "/careers", aliases: [] },
  { en: "Contact", ar: "تواصل معنا", href: "/contact", aliases: [] },
] as const;

export function HirzexaLogoMark() {
  return (
    <span className="dt-brand-mark" aria-hidden="true">
      <Image src={HIRZEXA_BRAND.markPng} alt="" width={36} height={36} priority />
    </span>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const ar = useLanguage() === "ar";

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return (
    <header className="site-header dt-header">
      <div className="container dt-nav">
        <Link
          href="/"
          className="dt-brand"
          dir="ltr"
          onClick={() => setOpen(false)}
          aria-label={ar ? "HIRZEXA - الصفحة الرئيسية" : "HIRZEXA home"}
        >
          <HirzexaLogoMark />
          <span className="dt-brand-text">HIRZEXA</span>
        </Link>

        <nav
          id="primary-navigation"
          className={`dt-nav-links nav-links${open ? " open" : ""}`}
          aria-label={ar ? "القائمة الرئيسية" : "Primary navigation"}
        >
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/products" && pathname.startsWith(`${item.href}/`)) ||
              item.aliases.some((alias) => pathname === alias || pathname.startsWith(`${alias}/`));
            return (
              <Link
                href={item.href}
                key={item.href}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                {ar ? item.ar : item.en}
              </Link>
            );
          })}
          <div className="dt-nav-mobile-actions">
            <GradientButton
              href="/book"
              variant="primary"
              className="dt-nav-mobile-cta"
              onClick={() => setOpen(false)}
            >
              {ar ? "احجز جلسة اكتشاف" : "Book a Discovery Call"}
            </GradientButton>
          </div>
        </nav>

        <div className="dt-nav-actions">
          <LanguageSwitch />
          <GradientButton href="/book" variant="nav" className="nav-cta dt-nav-cta">
            {ar ? "احجز جلسة اكتشاف" : "Book a Discovery Call"}
          </GradientButton>
          <button
            className="menu-button dt-menu-button"
            type="button"
            aria-controls="primary-navigation"
            aria-expanded={open}
            aria-label={
              ar
                ? open
                  ? "إغلاق القائمة"
                  : "فتح القائمة"
                : open
                ? "Close navigation"
                : "Open navigation"
            }
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>
    </header>
  );
}

