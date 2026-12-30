"use client";

import { HIRZEXA_BRAND } from "@/lib/brand";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X, Globe, Mic, NotebookPen } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { VoiceCapsule, WindowsMark } from "./primitives";
import { FLOW_WINDOWS_RELEASE } from "@/lib/flow-config";
import { COMPANY_EMAILS } from "@/lib/company-emails";
import { OPEN_COOKIE_SETTINGS_EVENT } from "@/lib/cookie-consent";

export function FlowHeader() {
  const ar = useLanguage() === "ar";
  const pathname = usePathname() || "/";
  const cleanPath = pathname === "/ar" ? "/" : pathname.startsWith("/ar/") ? pathname.slice(3) : pathname;
  const loc = (href: string) => {
    if (!ar) return href;
    if (href === "/") return "/ar";
    if (href.startsWith("/#")) return `/ar${href.slice(1)}`;
    return `/ar${href}`;
  };
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => {
      const y = (header.current?.getBoundingClientRect().bottom ?? 90) - 10;
      setDark([...document.querySelectorAll("[data-flow-dark]")].some(el => { const r = el.getBoundingClientRect(); return r.top <= y && r.bottom > y; }));
    }); };
    update(); window.addEventListener("scroll", update, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", update); };
  }, [pathname]);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => document.querySelectorAll<SVGSVGElement>(".flow-site svg").forEach(svg => { if (media.matches) svg.pauseAnimations?.(); });
    sync(); media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); menuButton.current?.focus(); } };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);
  const changeLanguage = () => {
    const nextLocale = ar ? "en" : "ar";
    document.cookie = `devtech_locale=${nextLocale}; Path=/; Max-Age=31536000; SameSite=Lax`;
    const url = new URL(window.location.href);
    url.searchParams.delete("lang");
    const current = url.pathname === "/ar" ? "/" : url.pathname.startsWith("/ar/") ? url.pathname.slice(3) : url.pathname;
    url.pathname = nextLocale === "ar" ? (current === "/" ? "/ar" : `/ar${current}`) : current;
    window.location.assign(url);
  };
  return <>
    <a href="#flow-main" className="flow-skip">{ar ? "انتقل إلى المحتوى" : "Skip to content"}</a>
    <div className="flow-announcement">{ar ? "جديد: ردّ صوتي مترجم بصوتك الشخصي بـ 40+ لغة داخل واتساب، بالإضافة إلى إملاء ويندوز وتدوين الاجتماعات بدون بوت." : "New: Send translated WhatsApp voice replies in your own voice across 40+ languages — plus instant Windows dictation & bot-free Notetaker."}<Link href={loc("/voice-reply")}>{ar ? "اكتشف الميزة" : "See Voice Reply"}</Link></div>
    <header ref={header} className={`flow-header${dark ? " on-dark" : ""}`}>
      <Link href={loc("/")} className="flow-logo" aria-label={ar ? "هيرزيكسا فلو الرئيسية" : "HIRZEXA Flow home"} onClick={() => setOpen(false)}><Image src={HIRZEXA_BRAND.mark} alt="" width={31} height={31} priority /><span dir="ltr">HIRZEXA <b>Flow</b></span></Link>
      <nav className="flow-switcher" aria-label={ar ? "المنتجات" : "Products"}><span className={cleanPath === "/notetaker" || cleanPath === "/arabic-meeting-notetaker" || cleanPath === "/meeting-minutes" || cleanPath === "/students-lectures" ? "selected-note" : "selected-dictation"} aria-hidden="true" /><Link href={loc("/")} aria-current={cleanPath === "/" ? "page" : undefined}>{ar ? "الإملاء" : "Dictation"}</Link><Link href={loc("/notetaker")} aria-current={cleanPath === "/notetaker" ? "page" : undefined}>{ar ? "تدوين الاجتماعات" : "Notetaker"}</Link></nav>
      <nav id="flow-navigation" className={`flow-nav${open ? " is-open" : ""}`} aria-label={ar ? "القائمة الرئيسية" : "Main navigation"}>{[["/business", "Business", "للأعمال"], ["/pricing", "Pricing", "الأسعار"], ["/lab", "Lab", "المختبر"]].map(([href, en, arabic]) => <Link key={href} href={loc(href)} aria-current={cleanPath === href ? "page" : undefined} onClick={() => setOpen(false)}>{ar ? arabic : en}</Link>)}</nav>
      <button className="flow-language" onClick={changeLanguage} aria-label={ar ? "Switch to English" : "التبديل إلى العربية"}><Globe size={16} /><span>{ar ? "EN" : "العربية"}</span></button>
      <a href={FLOW_WINDOWS_RELEASE.downloadPath} target="_blank" rel="noopener noreferrer" className="flow-nav-cta" style={{ display: "inline-flex", alignItems: "center", gap: 7 }}><WindowsMark size={13} /><span>{ar ? "تنزيل لويندوز" : "Download for Windows"}</span></a>
      <button ref={menuButton} className="flow-menu" aria-expanded={open} aria-controls="flow-navigation" aria-label={ar ? "القائمة" : "Menu"} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    </header>
  </>;
}

export function FlowFooter({ ar }: { ar: boolean }) {
  const pathname = usePathname();
  const [motionPaused, setMotionPaused] = useState(false);
  const loc = (href: string) => {
    if (!ar) return href;
    if (href === "/") return "/ar";
    if (href.startsWith("/#")) return `/ar${href.slice(1)}`;
    return `/ar${href}`;
  };
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      const paused = motionPaused || media.matches;
      const root = document.querySelector<HTMLElement>(".flow-site");
      if (root) root.dataset.motionPaused = String(paused);
      document.querySelectorAll<SVGSVGElement>(".flow-site svg").forEach(svg => { if (paused || svg.closest(".is-paused")) svg.pauseAnimations?.(); else svg.unpauseAnimations?.(); });
      window.dispatchEvent(new Event("flow:motion"));
    };
    sync(); media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, [motionPaused, pathname]);
  const groups = [
    [ar ? "المنتج" : "Product", [["/", ar ? "الإملاء الفوري" : "Instant Dictation"], ["/voice-reply", ar ? "الرد الصوتي بصوتك (40+ لغة)" : "Voice Reply (40+ Languages)"], ["/notetaker", ar ? "تدوين الاجتماعات" : "AI Notetaker"], ["/meeting-minutes", ar ? "محضر الاجتماعات" : "AI Meeting Minutes"], ["/android", ar ? "تطبيق أندرويد وواتساب" : "Android & WhatsApp"], ["/features", ar ? "جميع الميزات" : "All Features"], ["/vibe-coding-mcp", ar ? "Vibe Coding و MCP" : "Vibe Coding & MCP"], ["/download", ar ? "احصل على فلو" : "Get Flow"]]],
    [ar ? "للمحترفين والطلاب" : "Professionals & Students", [["/#professionals", ar ? "لكل يوم عمل" : "Every working day"], ["/voice-to-text", ar ? "تحويل الصوت لنص باللهجات" : "Arabic Voice-to-Text"], ["/students-lectures", ar ? "تلخيص المحاضرات وPDF" : "Students & Lectures"], ["/arabic-meeting-notetaker", ar ? "محرر اجتماعات عربي" : "Arabic Meeting Notetaker"], ["/integrations", ar ? "التكاملات وMCP" : "Connectors & MCP"], ["/docs/mcp", ar ? "دليل إعداد MCP" : "Knowledge MCP Docs"], ["/windows-ai-dictation", ar ? "إملاء ويندوز الذكي" : "Windows AI Dictation"]]],
    [ar ? "للأعمال" : "Business", [["/business", ar ? "لفريقك (تجربة 7 أيام)" : "For teams (7-day trial)"], ["/pricing", ar ? "الخطط والأسعار" : "Plans & Pricing"], ["/book", ar ? "احجز عرضًا" : "Book a demo"]]],
    [ar ? "الأدلة والمقارنات" : "Guides & Compare", [["/guides", ar ? "الأدلة العملية (كيف...؟)" : "Practical Guides"], ["/changelog", ar ? "سجل التحديثات" : "Changelog"], ["/compare/ai-meeting-notetakers", ar ? "مقارنة أدوات الاجتماعات" : "Compare AI Notetakers"], ["/compare/wispr-flow", ar ? "مقارنة مع Wispr Flow" : "Flow vs Wispr Flow"], ["/security", ar ? "الأمان والخصوصية" : "Security & Privacy"], ["/help", ar ? "المساعدة والاختصارات" : "Help & Shortcuts"]]],
    [ar ? "الشركة" : "Company", [["/about", ar ? "عن هيرزيكسا" : "About"], ["/careers", ar ? "الوظائف" : "Careers"], ["/contact", ar ? "تواصل معنا" : "Contact"]]],
    [ar ? "الشؤون القانونية" : "Legal", [["/privacy", ar ? "الخصوصية" : "Privacy"], ["/terms", ar ? "الشروط" : "Terms"], ["/account-deletion", ar ? "حذف الحساب" : "Account deletion"], ["/contact?category=Legal%20Matters", ar ? "الاستفسارات القانونية" : "Legal inquiries"]]],
  ] as const;
  return <footer className="flow-footer"><div className="flow-footer-controls"><button onClick={() => window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT))}>{ar ? "إعدادات ملفات الارتباط" : "Cookie settings"}</button><button aria-pressed={motionPaused} onClick={() => setMotionPaused(!motionPaused)}>{ar ? (motionPaused ? "تشغيل الحركة" : "إيقاف الحركة") : (motionPaused ? "Resume motion" : "Pause motion")}</button></div><div className="flow-footer-previews"><Link href={loc("/")} className="flow-preview"><Mic size={25} /><div><h3>{ar ? "أفكارك. بصوتك." : "Your thoughts. Your voice."}</h3><p>{ar ? "اكتشف الإملاء الفوري" : "Explore Instant Dictation"}</p></div><VoiceCapsule ar={ar} /></Link><Link href={loc("/notetaker")} className="flow-preview"><NotebookPen size={25} /><div><h3>{ar ? "حاضر في كل لحظة." : "Be there. Completely."}</h3><p>{ar ? "اكتشف تدوين الاجتماعات بدون بوت" : "Explore Bot-Free Notetaker"}</p></div></Link></div><div className="flow-footer-links">{groups.map(([title, links]) => <div key={title}><h3>{title}</h3>{links.map(([href, label]) => <Link key={href} href={loc(href)}>{label}</Link>)}</div>)}</div><div className="flow-footer-contact"><a href={`mailto:${COMPANY_EMAILS.general}`}>{COMPANY_EMAILS.general}</a><span>{ar ? "صُمّم لأفكارك. أينما تأخذك." : "Made for your ideas. Wherever they take you."}</span></div><div className="flow-wordmark" dir="ltr"><Image src={HIRZEXA_BRAND.mark} alt="" width={140} height={140} /><span>HIRZEXA <em>Flow</em></span></div><div className="flow-footer-bottom"><span>© {new Date().getFullYear()} HIRZEXA</span><span>{ar ? "الصور المهنية مولدة بالذكاء الاصطناعي لأغراض توضيحية؛ لا تمثل عملاء أو موظفين." : "AI-generated professional imagery is illustrative; people are not customers or employees."}</span></div></footer>;
}
