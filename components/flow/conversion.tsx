"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Monitor, Smartphone, Check } from "lucide-react";
import { FLOW_PLANS, FLOW_RELEASE, FLOW_WINDOWS_RELEASE } from "@/lib/flow-config";
import { COMPANY_EMAILS } from "@/lib/company-emails";
import { FAQ } from "./experiences";
import { FlowButton, WindowsMark } from "./primitives";

export function DownloadPage({ ar }: { ar: boolean }) {
  const [platform, setPlatform] = useState("Windows");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [reference, setReference] = useState("");
  const idempotency = useRef("");
  useEffect(() => { const ua = navigator.userAgent; setPlatform(/Android/i.test(ua) ? "Android" : /iPhone|iPad/i.test(ua) ? "iOS" : /Macintosh/i.test(ua) ? "macOS" : "Windows"); }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (status === "sending") return;
    const data = new FormData(event.currentTarget);
    setStatus("sending");
    idempotency.current ||= crypto.randomUUID();
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json", "x-idempotency-key": idempotency.current }, body: JSON.stringify({ name: data.get("name"), email: data.get("email"), company: "", category: "General Inquiries", budget: "", overview: `HIRZEXA Flow release-interest request. Preferred platform: ${platform}. Please contact me about public availability.`, website: data.get("website"), locale: ar ? "ar" : "en" }) });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error("delivery_failed");
      setReference(result.reference); setStatus("success");
    } catch { setStatus("error"); }
  }
  return (
    <main id="flow-main" className="flow-page">
      <section className="flow-hero flow-short-hero">
        <p className="flow-eyebrow">HIRZEXA FLOW</p>
        <h1>
          {ar ? "مساحة جديدة" : "Make room"}
          <br />
          <em>{ar ? "لصوتك." : "for your voice."}</em>
        </h1>
        <p className="flow-hero-copy">
          {ar
            ? "تحدّث بطبيعتك، ودع فلو يكتب عنك في كل تطبيق على جهازك."
            : "Speak naturally and write everywhere on your computer."}
        </p>
      </section>
      <section className="flow-download-layout flow-wrap">
        <div>
          <h2>{ar ? "اختر منصتك." : "Your platform."}</h2>
          <div className="flow-platforms">
            {[
              { name: "Windows", statusEn: "Available Now · Microsoft Store", statusAr: "متاح الآن · Microsoft Store" },
              { name: "Android", statusEn: "In Development", statusAr: "قيد التطوير" },
              { name: "macOS", statusEn: "Planned", statusAr: "مخطط قريبًا" },
              { name: "iOS", statusEn: "Planned", statusAr: "مخطط قريبًا" },
            ].map(({ name, statusEn, statusAr }) => (
              <button
                key={name}
                type="button"
                onClick={() => setPlatform(name)}
                aria-pressed={platform === name}
              >
                {name === "Windows" || name === "macOS" ? <Monitor /> : <Smartphone />}
                <span>
                  {name}
                  <small>{ar ? statusAr : statusEn}</small>
                </span>
                {platform === name ? <Check size={18} /> : null}
              </button>
            ))}
          </div>
          <p className="flow-small">
            {ar
              ? "Windows متاح الآن رسميًا على Microsoft Store · Android قيد التطوير · macOS و iOS ضمن الخارطة القادمة."
              : "Windows is Available Now via Microsoft Store · Android is In Development · macOS & iOS are Planned."}
          </p>
        </div>
        {platform === "Windows" ? (
          <div className="flow-interest-form">
            <p className="flow-eyebrow" style={{ margin: 0 }}>
              {ar
                ? `إصدار رسمي · v${FLOW_WINDOWS_RELEASE.version} · MICROSOFT STORE`
                : `OFFICIAL RELEASE · v${FLOW_WINDOWS_RELEASE.version} · MICROSOFT STORE`}
            </p>
            <h2 style={{ marginTop: 10 }}>
              {ar ? "حمّل لويندوز." : "Download for Windows."}
            </h2>
            <p>
              {ar
                ? "القناة الرسمية الموصى بها للتثبيت والتحديثات التلقائية على Windows 10 و Windows 11 (64-bit)."
                : "Our recommended official distribution channel for Windows 10 & 11 (64-bit), with signed installation and automatic updates."}
            </p>
            <a
              className="flow-button"
              href={FLOW_WINDOWS_RELEASE.downloadPath}
              target="_blank"
              rel="noopener noreferrer"
              style={{ width: "100%", gap: 10, marginTop: 8 }}
            >
              <WindowsMark size={15} />
              <span>
                {ar ? "تنزيل من Microsoft Store" : "Get on Microsoft Store"}
              </span>
            </a>
            <ul className="flow-release-meta">
              <li>
                <strong>{ar ? "القناة الرسمية:" : "Official Channel:"}</strong>{" "}
                {ar
                  ? `Microsoft Store (المعرّف ${FLOW_WINDOWS_RELEASE.microsoftStoreId}) — تحديثات تلقائية بدون الحاجة لملف تثبيت مستقل.`
                  : `Microsoft Store (ID ${FLOW_WINDOWS_RELEASE.microsoftStoreId}) — automatic updates; no separate standalone installer required.`}
              </li>
              <li>
                <strong>{ar ? "الناشر والمطور:" : "Publisher & Developer:"}</strong>{" "}
                {ar
                  ? "يُنشر عبر الحساب الفردي الموثّق للمؤسس Hassan AL-waqedi تحت العلامة التجارية HIRZEXA (Developed by: Hirzexa)."
                  : "Published via founder Hassan Alwaqedi’s verified individual account (“Hassan AL-waqedi”) under the HIRZEXA brand (“Developed by: Hirzexa”)."}
              </li>
              <li>
                <strong>{ar ? "البدء المجاني:" : "Pricing:"}</strong>{" "}
                {ar
                  ? "متاح مجانًا للبدء بدون بطاقة بنكية."
                  : "Free to download and start — no credit card required."}
              </li>
            </ul>
          </div>
        ) : (
          <form className="flow-interest-form" onSubmit={submit}>
            <h2>{ar ? "كن على اطلاع." : "Stay in the loop."}</h2>
            <p>
              {ar
                ? `أرسل استفسار إتاحة لمنصة ${platform}. لا يتضمن ذلك تسجيل حساب أو اشتراكًا مدفوعًا.`
                : `Send an availability inquiry for ${platform}. This does not create an account or a paid subscription.`}
            </p>
            <label htmlFor="flow-name">{ar ? "الاسم" : "Your name"}</label>
            <input id="flow-name" name="name" autoComplete="name" required maxLength={100} />
            <label htmlFor="flow-email">{ar ? "البريد الإلكتروني" : "Email address"}</label>
            <input id="flow-email" name="email" type="email" autoComplete="email" required maxLength={254} dir="ltr" />
            <div className="flow-honeypot" aria-hidden="true">
              <label htmlFor="flow-website">Website</label>
              <input id="flow-website" name="website" tabIndex={-1} autoComplete="off" />
            </div>
            <label className="flow-consent">
              <input type="checkbox" required />
              <span>
                {ar ? "أوافق على التواصل معي بشأن إتاحة فلو وفق " : "I agree to be contacted about Flow availability under the "}
                <Link href="/privacy">{ar ? "بيان الخصوصية." : "privacy notice."}</Link>
              </span>
            </label>
            <button className="flow-button" disabled={status === "sending" || status === "success"} type="submit">
              {status === "sending"
                ? ar
                  ? "جارٍ الإرسال…"
                  : "Sending…"
                : status === "success"
                  ? ar
                    ? "تم إرسال الاستفسار"
                    : "Inquiry sent"
                  : ar
                    ? "سجّل اهتمامي"
                    : "Register my interest"}
            </button>
            <div aria-live="polite" className={`flow-form-status ${status}`}>
              {status === "success" ? (
                <p>
                  {ar ? "تم استلام استفسارك. المرجع: " : "Your inquiry was received. Reference: "}
                  <bdi>{reference}</bdi>
                </p>
              ) : status === "error" ? (
                <p>
                  {ar ? "تعذّر تأكيد إرسال استفسارك. حاول مجددًا أو راسلنا مباشرة: " : "We couldn’t confirm delivery. Try again or email us directly: "}
                  <a href={`mailto:${COMPANY_EMAILS.general}?subject=HIRZEXA%20Flow%20availability`}>
                    {COMPANY_EMAILS.general}
                  </a>
                </p>
              ) : null}
            </div>
          </form>
        )}
      </section>

      <section className="flow-wrap flow-seo-section" style={{ paddingTop: 55, paddingBottom: 20 }}>
        <div className="flow-section-top">
          <div>
            <p className="flow-eyebrow">
              {ar ? "ما المتاح اليوم داخل التطبيق" : "PRODUCT CAPABILITIES & RELEASE STATUS"}
            </p>
            <h2>
              {ar ? "ميزات واضحة." : "What is live today."}
              <br />
              <em>{ar ? "بلا لبس." : "And what comes next."}</em>
            </h2>
          </div>
          <p>
            {ar
              ? "يجمع HIRZEXA Flow بين الإملاء الصوتي وتدوين الاجتماعات في تطبيق واحد لويندوز. إليك الحالة الفعلية لكل قدرة."
              : "HIRZEXA Flow brings system-wide voice dictation and AI meeting notes into one Windows app. Here is the exact status of every capability."}
          </p>
        </div>
        <div className="flow-seo-grid flow-seo-grid-2">
          {(ar
            ? [
                ["متاح الآن", "الإملاء الصوتي في كل التطبيقات (Voice Dictation)", "اكتب بصوتك مباشرة داخل Gmail وOutlook وWhatsApp وWord وVS Code وNotion عبر اختصار واحد على Windows."],
                ["متاح الآن", "التعرف على الكلام بالعربية واللهجات والإنجليزية", "يدعم الفصحى واللهجات السعودية والخليجية والمصرية والشامية واليمنية، مع المزج الطبيعي بالإنجليزية."],
                ["متاح الآن", "تحسين الصياغة بالذكاء الاصطناعي (AI Refinement)", "إزالة كلمات التردد وإضافة علامات الترقيم وضبط النبرة لتصبح رسائلك وتقاريرك جاهزة فورًا."],
                ["متاح الآن", "تفريغ وتلخيص الاجتماعات (AI Meeting Notetaker)", "التقاط صوت الميكروفون والجهاز وتوليد نص الاجتماع والملخص المنظم والقرارات والمهام ومشاركة الملاحظات."],
                ["قيد التطوير", "موصلات التقاويم الخارجية وGmail وZoom العامة", "التقويم المحلي متاح اليوم؛ بينما موصلات Google Calendar وGmail وZoom العامة تخضع حاليًا لمراجعة المزوّدين."],
                ["سجل الإصدارات", `الإصدار الحالي v${FLOW_WINDOWS_RELEASE.version} (ديسمبر 2026)`, "الإطلاق الرسمي الأول على Microsoft Store لنظام Windows 10 و 11 (64-bit) مع تحديثات تلقائية عبر المتجر."],
              ]
            : [
                ["Available Now", "System-Wide Voice Dictation", "Press one hotkey anywhere on Windows 10 & 11 to insert text directly into Gmail, Outlook, WhatsApp, Word, VS Code, Notion, and browsers."],
                ["Available Now", "Multilingual Speech-to-Text (Arabic & English)", "Recognizes English, Modern Standard Arabic, Gulf/Saudi, Egyptian, Levantine, Yemeni dialects, and mixed bilingual speech."],
                ["Available Now", "AI Text Enhancement & Tone Refinement", "Automatically removes filler words, adds punctuation, and refines clarity while preserving technical terminology."],
                ["Available Now", "Meeting Transcription & Summarization (AI Notetaker)", "Captures microphone and system audio on Windows to generate transcripts, structured summaries, decisions, action items, and shareable notes."],
                ["In Development", "Public External Calendar, Gmail & Zoom Connectors", "Built-in local scheduling is live today; public Google Calendar, Gmail, and Zoom connectors are undergoing provider verification."],
                ["Release Log", `Current Release v${FLOW_WINDOWS_RELEASE.version} (December 2026)`, "Official Microsoft Store release for Windows 10 & 11 (64-bit) featuring voice dictation, AI refinement, built-in Notetaker, and automatic Store updates."],
              ]
          ).map(([statusLabel, title, desc]) => (
            <article key={title} className="flow-seo-card">
              <span
                className={`flow-status-pill${
                  statusLabel === "Available Now" || statusLabel === "متاح الآن"
                    ? " is-live"
                    : statusLabel === "Release Log" || statusLabel === "سجل الإصدارات"
                      ? " is-release"
                      : ""
                }`}
              >
                {statusLabel}
              </span>
              <h3>{title}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
      </section>
      <FAQ ar={ar} />
    </main>
  );
}

export function PricingPage({ ar }: { ar: boolean }) {
  const [annual, setAnnual] = useState(false);
  return <main id="flow-main" className="flow-page"><section className="flow-hero flow-short-hero"><p className="flow-eyebrow">{ar ? "مساحة تناسب يومك" : "ROOM FOR THE WAY YOU WORK"}</p><h1>{ar ? "ابدأ مجانًا." : "Start free."}<br /><em>{ar ? "وتوسّع بثقة." : "Scale clearly."}</em></h1><p className="flow-hero-copy">{ar ? "الخطة المجانية متاحة اليوم على Windows عبر Microsoft Store. خطط Pro و Business المدفوعة قيد الإعداد وستُعلن أسعارها قبل تفعيل الدفع." : "The Free tier is available today on Windows via the Microsoft Store. Paid Pro and Business tiers are coming soon with full terms published before checkout opens."}</p><div className="flow-billing-toggle" role="group" aria-label={ar ? "فترة الفوترة المخططة" : "Planned billing interval"}><button aria-pressed={!annual} onClick={() => setAnnual(false)}>{ar ? "شهري" : "Monthly"}</button><button aria-pressed={annual} onClick={() => setAnnual(true)}>{ar ? "سنوي" : "Annual"}</button></div><p className="flow-small" aria-live="polite">{ar ? `الخطة المجانية متاحة الآن · تسعير Pro و Business (${annual ? "سنوي" : "شهري"}) قريبًا.` : `Free tier available now · Pro & Business (${annual ? "Annual" : "Monthly"}) pricing coming soon.`}</p></section><section className="flow-plans flow-wrap">{FLOW_PLANS.map((plan, index) => {
    const isFree = plan.name === "Free";
    return <article className={index === 1 ? "featured" : ""} key={plan.name}><p className="flow-eyebrow">{isFree ? (ar ? "متاح الآن · WINDOWS" : "AVAILABLE NOW · WINDOWS") : (ar ? "خطة قادمة" : "COMING SOON")}</p><h2>{plan.name}</h2><p>{ar ? plan.ar : plan.en}</p><div className="flow-price">{isFree ? (ar ? "مجانًا" : "$0") : (ar ? "قريبًا" : "Coming soon")}</div><p className="flow-small">{isFree ? (ar ? "حمّل وابدأ فورًا من Microsoft Store دون بطاقة بنكية." : "Download and start today on Microsoft Store — no credit card required.") : (ar ? "الأسعار وحدود الاستخدام ستُنشر بوضوح قبل فتح الاشتراكات." : "Final pricing and usage limits will be published before paid checkout opens.")}</p>{isFree ? <a className="flow-button" href={FLOW_WINDOWS_RELEASE.downloadPath} target="_blank" rel="noopener noreferrer" style={{ gap: 8 }}><WindowsMark size={14} /><span>{ar ? "تنزيل مجاني لويندوز" : "Download Free for Windows"}</span></a> : <FlowButton href={plan.name === "Business" ? "/book" : "/download"}>{ar ? (plan.name === "Business" ? "تحدث معنا" : "سجّل اهتمامك") : (plan.name === "Business" ? "Talk to us" : "Join waitlist")}</FlowButton>}</article>;
  })}</section><section className="flow-wrap flow-plan-comparison"><h2>{ar ? "نظرة على الخطط." : "A look at the plans."}</h2><p>{ar ? "يمكنك البدء اليوم بالخطة المجانية على Windows؛ ولا توجد أي عملية دفع أو تجديد تلقائي مفعّلة على الموقع حاليًا." : "Start today with the Free tier on Windows. No paid checkout or automatic billing is enabled on this site yet."}</p><div className="flow-table-scroll"><table><caption className="flow-sr-only">{ar ? "مقارنة الخطط" : "Plan comparison"}</caption><thead><tr><th>{ar ? "القدرة" : "Capability"}</th>{FLOW_PLANS.map(p => <th key={p.name}>{p.name}</th>)}</tr></thead><tbody>{(ar ? [
    ["الإملاء الصوتي وتحسين النصوص", "متاح على Windows", "قريبًا", "قريبًا"],
    ["العربية واللهجات والإنجليزية", "متاح على Windows", "قريبًا", "قريبًا"],
    ["تدوين وتلخيص الاجتماعات (Notetaker)", "متاح على Windows", "قريبًا", "قريبًا"],
    ["حدود الاستخدام الموسّعة وضوابط الفريق", "الحد الأساسي المجاني", "قريبًا", "قريبًا"],
    ["الدعم", "دعم عبر البريد", "أولوية (قريبًا)", "مخصّص للفرق"],
  ] : [
    ["AI voice dictation & text refinement", "Available on Windows", "Coming soon", "Coming soon"],
    ["Arabic dialects & multilingual speech", "Available on Windows", "Coming soon", "Coming soon"],
    ["AI Meeting Notetaker & summaries", "Available on Windows", "Coming soon", "Coming soon"],
    ["Extended usage & team controls", "Included free tier", "Coming soon", "Coming soon"],
    ["Support", "Email support", "Priority (coming soon)", "Dedicated team support"],
  ]).map(([feature, freeVal, proVal, bizVal]) => <tr key={feature}><th scope="row">{feature}</th><td>{freeVal}</td><td>{proVal}</td><td>{bizVal}</td></tr>)}</tbody></table></div><div className="flow-roadmap"><h3>{ar ? "احتياجات مؤسسية؟" : "Enterprise requirements?"}</h3><p>{ar ? "ناقش احتياجات فريقك معنا اليوم. لا توجد فوترة أو تجديد تلقائي عبر هذا الموقع حاليًا." : "Discuss your team’s workflow with us today. This site currently has no paid billing or automatic renewal."}</p><Link className="flow-text-link" href="/book">{ar ? "احجز محادثة" : "Book a conversation"}</Link></div>{!FLOW_RELEASE.billingEnabled ? <p className="flow-small">{ar ? "قبل أي اشتراك مدفوع مستقبلي سنوضح السعر والعملة والضرائب ودورة التجديد والإلغاء وسياسة الاسترداد." : "Before any future paid subscription opens, we will disclose full price, currency, taxes, renewal interval, cancellation, and refund terms."}</p> : null}</section><FAQ ar={ar} /></main>;
}
