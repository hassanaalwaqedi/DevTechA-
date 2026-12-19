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

type LiveLocalizedPrice = {
  currency: string;
  monthly_price: number;
  annual_monthly_price: number;
  annual_total: number;
};

type LiveBillingPlan = {
  plan_code: "free" | "pro" | "team";
  currency: string;
  display_monthly_price: number;
  display_annual_monthly_price: number;
  display_annual_total: number;
  prices_by_currency?: Record<string, LiveLocalizedPrice>;
  annual_savings_percent?: number;
  daily_audio_minutes?: number;
  monthly_audio_minutes?: number;
  max_dictionary_terms?: number;
  checkout_available?: boolean;
};

type LiveBillingCatalog = {
  billing_enabled: boolean;
  selected_currency: string;
  detected_country?: string | null;
  available_currencies: string[];
  plans: LiveBillingPlan[];
};

function formatPlanAmount(amount: number, currency: string): string {
  const code = currency.trim().toUpperCase();
  const isWhole = Math.abs(amount - Math.round(amount)) < 0.005;
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: isWhole ? 0 : 2,
    maximumFractionDigits: isWhole ? 0 : 2,
  }).format(isWhole ? Math.round(amount) : amount);
  switch (code) {
    case "USD":
      return `$${formatted}`;
    case "TRY":
      return `₺${formatted}`;
    case "EUR":
      return `€${formatted}`;
    case "GBP":
      return `£${formatted}`;
    case "JPY":
    case "CNY":
      return `¥${formatted}`;
    case "INR":
      return `₹${formatted}`;
    default:
      return `${code} ${formatted}`;
  }
}

export function PricingPage({ ar }: { ar: boolean }) {
  const [annual, setAnnual] = useState(true);
  const [liveCatalog, setLiveCatalog] = useState<LiveBillingCatalog | null>(null);
  const [currency, setCurrency] = useState("USD");

  useEffect(() => {
    const controller = new AbortController();
    fetch(FLOW_RELEASE.billingPlansApiUrl, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: LiveBillingCatalog | null) => {
        if (!data || !Array.isArray(data.plans) || data.plans.length === 0) return;
        setLiveCatalog(data);
        const avail = Array.isArray(data.available_currencies) && data.available_currencies.length > 0
          ? data.available_currencies.map((c) => c.toUpperCase())
          : ["USD"];
        const detected = (data.selected_currency || "USD").toUpperCase();
        setCurrency(avail.includes(detected) ? detected : avail[0]);
      })
      .catch(() => {
        // Keep static USD fallback cleanly if the API is temporarily unreachable.
      });
    return () => controller.abort();
  }, []);

  const availableCurrencies =
    liveCatalog && liveCatalog.available_currencies.length > 0
      ? liveCatalog.available_currencies.map((c) => c.toUpperCase())
      : ["USD"];

  const liveByCode = new Map<string, LiveBillingPlan>(
    (liveCatalog?.plans ?? []).map((p) => [p.plan_code, p]),
  );

  return (
    <main id="flow-main" className="flow-page">
      <section className="flow-hero flow-short-hero">
        <p className="flow-eyebrow">{ar ? "تسعير واضح وشفاف" : "TRANSPARENT PRICING"}</p>
        <h1>
          {ar ? "ابدأ مجانًا." : "Start free."}
          <br />
          <em>{ar ? "وتوسّع بقيمة أفضل." : "Scale for less."}</em>
        </h1>
        <p className="flow-hero-copy">
          {ar
            ? "ابدأ بالخطة المجانية فورًا على Windows عبر Microsoft Store دون بطاقة بنكية، أو انتقل إلى Pro وTeam بأسعار واضحة تشمل تدوين الاجتماعات وVibe Coding."
            : "Start free today on Windows via the Microsoft Store with no credit card required, or upgrade to Pro and Team with AI Meeting Notetaker and Vibe Coding included."}
        </p>
        <div
          style={{
            display: "inline-flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            marginBottom: 15,
          }}
        >
          <div
            className="flow-billing-toggle"
            role="group"
            aria-label={ar ? "دورة الفوترة" : "Billing interval"}
            style={{ marginBottom: 0 }}
          >
            <button aria-pressed={!annual} onClick={() => setAnnual(false)}>
              {ar ? "شهري" : "Monthly"}
            </button>
            <button aria-pressed={annual} onClick={() => setAnnual(true)}>
              {ar ? "سنوي (وفّر 22%)" : "Annual (Save 22%)"}
            </button>
          </div>
          {availableCurrencies.length > 1 ? (
            <label style={{ display: "inline-flex", alignItems: "center" }}>
              <span className="flow-sr-only">{ar ? "اختر العملة" : "Select currency"}</span>
              <select
                aria-label={ar ? "العملة" : "Currency"}
                value={currency}
                onChange={(e) => setCurrency(e.target.value.toUpperCase())}
                style={{
                  background: "#f5eee9",
                  border: "1px solid #18181b18",
                  borderRadius: 9,
                  padding: "13px 14px",
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  color: "#18181b",
                  cursor: "pointer",
                }}
              >
                {availableCurrencies.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
        </div>
        <p className="flow-small" aria-live="polite">
          {ar
            ? `الأسعار المعروضة بعملة ${currency} (متزامنة مباشرة مع Polar.sh) · تُعالج المدفوعات والضرائب بأمان · ضمان استرداد خلال 14 يومًا للمشتركين الجدد.`
            : `Prices shown in ${currency} (synced live from Polar.sh) · Secure checkout & global VAT · 14-day refund policy for new subscribers.`}
        </p>
      </section>

      <section className="flow-plans flow-wrap">
        {FLOW_PLANS.map((plan, index) => {
          const isFree = plan.id === "free";
          const isTeam = plan.id === "team";
          const live = liveByCode.get(plan.id);
          const localized =
            live?.prices_by_currency?.[currency] ??
            live?.prices_by_currency?.["USD"];
          const activeCurrency = localized?.currency?.toUpperCase() || live?.currency?.toUpperCase() || "USD";
          const monthlyVal = localized ? localized.monthly_price : live ? live.display_monthly_price : plan.monthlyUsd;
          const annualMonthlyVal = localized
            ? localized.annual_monthly_price
            : live
              ? live.display_annual_monthly_price
              : plan.annualMonthlyUsd;
          const annualTotalVal = localized
            ? localized.annual_total
            : live
              ? live.display_annual_total
              : plan.annualTotalUsd;
          const displayPrice = annual ? annualMonthlyVal : monthlyVal;
          const unitLabel = isTeam
            ? (ar ? "/مقعد/شهر" : "/seat/mo")
            : (ar ? "/شهر" : "/mo");
          return (
            <article className={index === 1 ? "featured" : ""} key={plan.id}>
              <p className="flow-eyebrow">
                {isFree
                  ? (ar ? "متاح الآن · مجانًا" : "AVAILABLE NOW · FREE")
                  : index === 1
                    ? (ar ? "الأكثر طلبًا · أفراد" : "MOST POPULAR · INDIVIDUAL")
                    : (ar ? "للفرق والشركات" : "FOR TEAMS")}
              </p>
              <h2>{plan.name}</h2>
              <p>{ar ? plan.ar : plan.en}</p>
              <div className="flow-price">
                {isFree ? (ar ? "مجانًا" : formatPlanAmount(0, activeCurrency)) : formatPlanAmount(displayPrice, activeCurrency)}
                {!isFree ? <span style={{ fontSize: "0.42em", fontWeight: 500, opacity: 0.72, marginInlineStart: 4 }}>{unitLabel}</span> : null}
              </div>
              <p className="flow-small">
                {isFree
                  ? (ar ? plan.quotaAr : plan.quotaEn)
                  : annual
                    ? (ar
                        ? `يُفوتر سنويًا بقيمة ${formatPlanAmount(annualTotalVal, activeCurrency)}${isTeam ? "/مقعد" : ""}/سنة · ${plan.quotaAr}`
                        : `Billed annually (${formatPlanAmount(annualTotalVal, activeCurrency)}${isTeam ? "/seat" : ""}/yr) · ${plan.quotaEn}`)
                    : (ar
                        ? `فوترة شهرية مرنة · إلغاء في أي وقت · ${plan.quotaAr}`
                        : `Flexible monthly billing · cancel anytime · ${plan.quotaEn}`)}
              </p>
              {isFree ? (
                <a className="flow-button" href={FLOW_WINDOWS_RELEASE.downloadPath} target="_blank" rel="noopener noreferrer" style={{ gap: 8 }}>
                  <WindowsMark size={14} />
                  <span>{ar ? "تنزيل مجاني لويندوز" : "Download Free for Windows"}</span>
                </a>
              ) : isTeam ? (
                <FlowButton href="/download">{ar ? "ابدأ مع فريقك في التطبيق" : "Upgrade Team in App"}</FlowButton>
              ) : (
                <FlowButton href="/download">{ar ? "ابدأ وقم بالترقية من التطبيق" : "Start & Upgrade in App"}</FlowButton>
              )}
            </article>
          );
        })}
      </section>

      <section className="flow-wrap flow-plan-comparison">
        <h2>{ar ? "مقارنة كاملة للباقات." : "Compare every plan."}</h2>
        <p>
          {ar
            ? "كل باقة تتضمن دعم العربية ولهجاتها وأكثر من 100 لغة، ويمكنك أيضًا الحصول على شهر Pro مجانًا بدعوة 3 أصدقاء."
            : "Every plan includes Arabic dialects and 100+ languages, and you can also earn a free month of Pro by referring 3 friends."}
        </p>
        <div className="flow-table-scroll">
          <table>
            <caption className="flow-sr-only">{ar ? "مقارنة الخطط" : "Plan comparison"}</caption>
            <thead>
              <tr>
                <th>{ar ? "القدرة" : "Capability"}</th>
                {FLOW_PLANS.map((p) => (
                  <th key={p.id}>{p.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(ar
                ? [
                    ["الدقائق الصوتية اليومية", "30 دقيقة/يوم", "180 دقيقة/يوم", "180 دقيقة/مقعد/يوم"],
                    ["الدقائق الصوتية الشهرية", "120 دقيقة/شهر", "1,200 دقيقة/شهر (~20 ساعة)", "1,200 دقيقة/مقعد/شهر"],
                    ["الإملاء الصوتي وتحسين النصوص (العربية + 100 لغة)", "مشمول", "مشمول (أولوية)", "مشمول (أولوية)"],
                    ["تدوين وتلخيص الاجتماعات (AI Notetaker)", "أساسي (ضمن الحصة)", "كامل + ملخصات ومهام", "كامل + مشاركة الفريق"],
                    ["Vibe Coding (تاق @file ورموز الكود)", "مشمول", "مشمول بالكامل", "مشمول بالكامل"],
                    ["القاموس الشخصي والمشترك", "250 مصطلحًا", "1,000 مصطلح", "1,000 + قاموس فريق مشترك"],
                    ["الموصلات (Google Calendar / Outlook / Zoom / MCP)", "متاح", "كامل", "كامل + ضوابط المؤسسة"],
                    ["الأقسام وإدارة المقاعد وسجل التدقيق", "—", "—", "مشمول"],
                    ["الإلغاء وضمان الاسترداد", "مجاني بلا بطاقة", "إلغاء بأي وقت · استرداد 14 يومًا", "إلغاء بأي وقت · استرداد 14 يومًا"],
                  ]
                : [
                    ["Daily voice audio allowance", "30 min / day", "180 min / day", "180 min / seat / day"],
                    ["Monthly voice audio allowance", "120 min / month", "1,200 min / month (~20 hrs)", "1,200 min / seat / month"],
                    ["AI voice dictation & refinement (Arabic + 100 languages)", "Included", "Included (Priority)", "Included (Priority)"],
                    ["AI Meeting Notetaker & summaries", "Included (within quota)", "Full Notetaker & summaries", "Full + team workspace"],
                    ["Vibe Coding (@file mentions & code symbols)", "Included", "Full Vibe Coding", "Full Vibe Coding"],
                    ["Personal & shared dictionary", "250 terms", "1,000 terms", "1,000 + shared org dictionary"],
                    ["Connectors (Google Calendar, Outlook, Zoom & MCP)", "Available", "Full access", "Full + org policy controls"],
                    ["Departments, seat management & audit log", "—", "—", "Included"],
                    ["Cancellation & refund policy", "Free, no card required", "Cancel anytime · 14-day refund", "Cancel anytime · 14-day refund"],
                  ]
              ).map(([feature, freeVal, proVal, teamVal]) => (
                <tr key={feature}>
                  <th scope="row">{feature}</th>
                  <td>{freeVal}</td>
                  <td>{proVal}</td>
                  <td>{teamVal}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flow-roadmap">
          <h3>{ar ? "احتياجات مؤسسية مخصصة (Enterprise)؟" : "Need custom Enterprise limits or SSO?"}</h3>
          <p>
            {ar
              ? "ناقش احتياجات مؤسستك وعدد المقاعد المخصص واتفاقيات مستوى الخدمة مباشرة معنا."
              : "Talk to us about custom seat counts, enterprise security reviews, and dedicated onboarding."}
          </p>
          <Link className="flow-text-link" href="/book">{ar ? "احجز محادثة" : "Book a conversation"}</Link>
        </div>
        <p className="flow-small">
          {ar ? (
            <>
              تُعالج الاشتراكات المدفوعة والضرائب عبر Polar.sh بصفتها التاجر المسجّل. راجع{" "}
              <Link href="/terms#billing">شروط الفوترة</Link> و<Link href="/terms#cancellation">سياسة الإلغاء والاسترداد (14 يومًا)</Link>{" "}
              و<Link href="/privacy">سياسة الخصوصية</Link>.
            </>
          ) : (
            <>
              Paid subscriptions and taxes are processed by Polar.sh (Merchant of Record). See our{" "}
              <Link href="/terms#billing">Billing Terms</Link>, <Link href="/terms#cancellation">14-Day Refund &amp; Cancellation Policy</Link>, and{" "}
              <Link href="/privacy">Privacy Policy</Link>.
            </>
          )}
        </p>
      </section>
      <FAQ ar={ar} />
    </main>
  );
}
