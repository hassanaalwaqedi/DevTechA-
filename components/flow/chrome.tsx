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
  const pathname = usePathname();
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
    const locale = ar ? "en" : "ar";
    document.cookie = `devtech_locale=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`;
    const url = new URL(window.location.href); url.searchParams.set("lang", locale); window.location.assign(url);
  };
  return <>
    <a href="#flow-main" className="flow-skip">{ar ? "انتقل إلى المحتوى" : "Skip to content"}</a>
    <div className="flow-announcement">{ar ? "هيرزيكسا فلو متاح الآن على ويندوز." : "HIRZEXA Flow is now available on Windows."}<a href={FLOW_WINDOWS_RELEASE.downloadPath} target="_blank" rel="noopener noreferrer">{ar ? "حمّل مجانًا" : "Download free"}</a></div>
    <header ref={header} className={`flow-header${dark ? " on-dark" : ""}`}>
      <Link href="/" className="flow-logo" aria-label={ar ? "هيرزيكسا فلو الرئيسية" : "HIRZEXA Flow home"} onClick={() => setOpen(false)}><Image src={HIRZEXA_BRAND.mark} alt="" width={31} height={31} priority /><span dir="ltr">HIRZEXA <b>Flow</b></span></Link>
      <nav className="flow-switcher" aria-label={ar ? "المنتجات" : "Products"}><span className={pathname === "/notetaker" ? "selected-note" : "selected-dictation"} aria-hidden="true" /><Link href="/" aria-current={pathname === "/" ? "page" : undefined}>{ar ? "الإملاء" : "Dictation"}</Link><Link href="/notetaker" aria-current={pathname === "/notetaker" ? "page" : undefined}>{ar ? "تدوين الاجتماعات" : "Notetaker"}</Link></nav>
      <nav id="flow-navigation" className={`flow-nav${open ? " is-open" : ""}`} aria-label={ar ? "القائمة الرئيسية" : "Main navigation"}>{[["/business", "Business", "للأعمال"], ["/pricing", "Pricing", "الأسعار"], ["/lab", "Lab", "المختبر"]].map(([href, en, arabic]) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} onClick={() => setOpen(false)}>{ar ? arabic : en}</Link>)}</nav>
      <button className="flow-language" onClick={changeLanguage} aria-label={ar ? "Switch to English" : "التبديل إلى العربية"}><Globe size={16} /><span>{ar ? "EN" : "العربية"}</span></button>
      <a href={FLOW_WINDOWS_RELEASE.downloadPath} target="_blank" rel="noopener noreferrer" className="flow-nav-cta" style={{ display: "inline-flex", alignItems: "center", gap: 7 }}><WindowsMark size={13} /><span>{ar ? "تنزيل لويندوز" : "Download for Windows"}</span></a>
      <button ref={menuButton} className="flow-menu" aria-expanded={open} aria-controls="flow-navigation" aria-label={ar ? "القائمة" : "Menu"} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    </header>
  </>;
}

export function FlowFooter({ ar }: { ar: boolean }) {
  const pathname = usePathname();
  const [motionPaused, setMotionPaused] = useState(false);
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
    [ar ? "المنتج" : "Product", [["/", ar ? "الإملاء" : "Dictation"], ["/notetaker", ar ? "تدوين الاجتماعات" : "Notetaker"], ["/download", ar ? "احصل على فلو" : "Get Flow"], ["/windows-ai-dictation", ar ? "إملاء ويندوز الذكي" : "Windows AI Dictation"]]],
    [ar ? "للمحترفين" : "Professionals", [["/#professionals", ar ? "لكل يوم عمل" : "Every working day"], ["/integrations", ar ? "تطبيقاتك" : "Your applications"], ["/arabic-voice-dictation", ar ? "الإملاء الصوتي العربي" : "Arabic Dictation"]]],
    [ar ? "للأعمال" : "Business", [["/business", ar ? "لفريقك" : "For your team"], ["/pricing", ar ? "الخطط" : "Plans"], ["/book", ar ? "احجز عرضًا" : "Book a demo"]]],
    [ar ? "المصادر" : "Resources", [["/help", ar ? "المساعدة" : "Help"], ["/security", ar ? "الأمان" : "Security"], ["/lab", ar ? "المختبر" : "Lab"], ["/compare/wispr-flow", ar ? "مقارنة مع Wispr Flow" : "Flow vs Wispr Flow"]]],
    [ar ? "الشركة" : "Company", [["/about", ar ? "عن هيرزيكسا" : "About"], ["/careers", ar ? "الوظائف" : "Careers"], ["/contact", ar ? "تواصل معنا" : "Contact"]]],
    [ar ? "الشؤون القانونية" : "Legal", [["/privacy", ar ? "الخصوصية" : "Privacy"], ["/terms", ar ? "الشروط" : "Terms"], ["/account-deletion", ar ? "حذف الحساب" : "Account deletion"], ["/contact?category=Legal%20Matters", ar ? "الاستفسارات القانونية" : "Legal inquiries"]]],
  ] as const;
  return <footer className="flow-footer"><div className="flow-footer-controls"><button onClick={() => window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT))}>{ar ? "إعدادات ملفات الارتباط" : "Cookie settings"}</button><button aria-pressed={motionPaused} onClick={() => setMotionPaused(!motionPaused)}>{ar ? (motionPaused ? "تشغيل الحركة" : "إيقاف الحركة") : (motionPaused ? "Resume motion" : "Pause motion")}</button></div><div className="flow-footer-previews"><Link href="/" className="flow-preview"><Mic size={25} /><div><h3>{ar ? "أفكارك. بصوتك." : "Your thoughts. Your voice."}</h3><p>{ar ? "اكتشف الإملاء" : "Explore Dictation"}</p></div><VoiceCapsule ar={ar} /></Link><Link href="/notetaker" className="flow-preview"><NotebookPen size={25} /><div><h3>{ar ? "حاضر في كل لحظة." : "Be there. Completely."}</h3><p>{ar ? "اكتشف تدوين الاجتماعات" : "Explore Notetaker"}</p></div></Link></div><div className="flow-footer-links">{groups.map(([title, links]) => <div key={title}><h3>{title}</h3>{links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</div>)}</div><div className="flow-footer-contact"><a href={`mailto:${COMPANY_EMAILS.general}`}>{COMPANY_EMAILS.general}</a><span>{ar ? "صُمّم لأفكارك. أينما تأخذك." : "Made for your ideas. Wherever they take you."}</span></div><div className="flow-wordmark" dir="ltr"><Image src={HIRZEXA_BRAND.mark} alt="" width={140} height={140} /><span>HIRZEXA <em>Flow</em></span></div><div className="flow-footer-bottom"><span>© {new Date().getFullYear()} HIRZEXA</span><span>{ar ? "الصور المهنية مولدة بالذكاء الاصطناعي لأغراض توضيحية؛ لا تمثل عملاء أو موظفين." : "AI-generated professional imagery is illustrative; people are not customers or employees."}</span></div></footer>;
}
