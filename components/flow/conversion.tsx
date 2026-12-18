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
            {["Windows", "Android", "macOS", "iOS"].map((name) => {
              const isWindows = name === "Windows";
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => setPlatform(name)}
                  aria-pressed={platform === name}
                >
                  {name === "Windows" || name === "macOS" ? <Monitor /> : <Smartphone />}
                  <span>
                    {name}
                    <small>
                      {isWindows
                        ? ar
                          ? "متاح الآن"
                          : "Available now"
                        : ar
                          ? "قريبًا"
                          : "Coming soon"}
                    </small>
                  </span>
                  {platform === name ? <Check size={18} /> : null}
                </button>
              );
            })}
          </div>
          <p className="flow-small">
            {ar
              ? "متاح الآن على ويندوز. نسخ أندرويد وماك وآيفون قريبًا."
              : "Available now on Windows. Android, macOS, and iOS are coming soon."}
          </p>
        </div>
        {platform === "Windows" ? (
          <div className="flow-interest-form">
            <p className="flow-eyebrow" style={{ margin: 0 }}>
              {ar ? "HIRZEXA FLOW لويندوز" : "HIRZEXA FLOW FOR WINDOWS"}
            </p>
            <h2 style={{ marginTop: 10 }}>
              {ar ? "حمّل لويندوز." : "Download for Windows."}
            </h2>
            <p>
              {ar
                ? "متوافق مع Windows 10 و Windows 11. يثبّت في ثوانٍ."
                : "Ready for Windows 10 & 11. Installs in seconds."}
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
                {ar ? "تنزيل لويندوز" : "Download for Windows"}
              </span>
            </a>
            <p className="flow-small" style={{ marginTop: 16 }}>
              {ar
                ? "متوفر رسميًا على Microsoft Store · Windows 10 و 11 · ابدأ مجانًا"
                : "Official Microsoft Store app · Windows 10 & 11 (64-bit) · Free to start"}
            </p>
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
      <FAQ ar={ar} />
    </main>
  );
}

export function PricingPage({ ar }: { ar: boolean }) {
  const [annual, setAnnual] = useState(false);
  return <main id="flow-main" className="flow-page"><section className="flow-hero flow-short-hero"><p className="flow-eyebrow">{ar ? "مساحة تناسب يومك" : "ROOM FOR THE WAY YOU WORK"}</p><h1>{ar ? "أفكار كبيرة." : "Big ideas."}<br /><em>{ar ? "خيارات واضحة." : "Clear choices."}</em></h1><p className="flow-hero-copy">{ar ? "نجهّز خطط فلو. الأسعار والحدود النهائية ستُنشر قبل فتح الاشتراكات." : "We’re preparing Flow’s plans. Final pricing and limits will be published before subscriptions open."}</p><div className="flow-billing-toggle" role="group" aria-label={ar ? "فترة الفوترة المخططة" : "Planned billing interval"}><button aria-pressed={!annual} onClick={() => setAnnual(false)}>{ar ? "شهري" : "Monthly"}</button><button aria-pressed={annual} onClick={() => setAnnual(true)}>{ar ? "سنوي" : "Annual"}</button></div><p className="flow-small" aria-live="polite">{ar ? `تسعير ${annual ? "سنوي" : "شهري"} — لم يُعلن بعد.` : `${annual ? "Annual" : "Monthly"} pricing — not yet announced.`}</p></section><section className="flow-plans flow-wrap">{FLOW_PLANS.map((plan, index) => <article className={index === 1 ? "featured" : ""} key={plan.name}><p className="flow-eyebrow">{ar ? "خطة مقترحة" : "PLANNED TIER"}</p><h2>{plan.name}</h2><p>{ar ? plan.ar : plan.en}</p><div className="flow-price">{ar ? "قريبًا" : "Coming soon"}</div><p className="flow-small">{ar ? "الأسعار والميزات المضمّنة لم تُعتمد بعد." : "Pricing and included features are not yet approved."}</p><FlowButton href={plan.name === "Business" ? "/book" : "/download"}>{ar ? (plan.name === "Business" ? "تحدث معنا" : "سجّل اهتمامك") : (plan.name === "Business" ? "Talk to us" : "Register interest")}</FlowButton></article>)}</section><section className="flow-wrap flow-plan-comparison"><h2>{ar ? "نظرة على الخطط." : "A look at the plans."}</h2><p>{ar ? "لا تعني القائمة التالية تخصيص ميزات أو حصص. جميع الاستحقاقات التجارية تنتظر الاعتماد." : "This is not an allocation of features or quotas. All commercial entitlements await approval."}</p><div className="flow-table-scroll"><table><caption className="flow-sr-only">{ar ? "مقارنة الخطط المقترحة" : "Planned tier comparison"}</caption><thead><tr><th>{ar ? "القدرة" : "Capability"}</th>{FLOW_PLANS.map(p => <th key={p.name}>{p.name}</th>)}</tr></thead><tbody>{(ar ? ["الإملاء وصياغة النصوص", "اللغات واللهجات", "تدوين الاجتماعات", "حدود الاستخدام", "الدعم"] : ["Dictation & writing refinement", "Languages & dialects", "Meeting notes", "Usage limits", "Support"]).map(feature => <tr key={feature}><th scope="row">{feature}</th>{FLOW_PLANS.map(p => <td key={p.name}>{ar ? "سيُعلن لاحقًا" : "To be announced"}</td>)}</tr>)}</tbody></table></div><div className="flow-roadmap"><h3>{ar ? "احتياجات مؤسسية؟" : "Enterprise requirements?"}</h3><p>{ar ? "ناقش احتياجات فريقك قبل الإطلاق. لا توجد فوترة أو تجديد تلقائي عبر هذا الموقع حاليًا." : "Discuss your team’s needs ahead of launch. This site currently has no billing or automatic renewal."}</p><Link className="flow-text-link" href="/book">{ar ? "احجز محادثة" : "Book a conversation"}</Link></div>{!FLOW_RELEASE.billingEnabled ? <p className="flow-small">{ar ? "قبل الشراء سنوضح السعر والعملة والضرائب ودورة التجديد والإلغاء وسياسة الاسترداد." : "Before purchase, we will disclose price, currency, taxes, renewal interval, cancellation, and refund terms."}</p> : null}</section><FAQ ar={ar} /></main>;
}
