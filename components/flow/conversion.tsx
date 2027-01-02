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
              { name: "Android", statusEn: "Google Play Beta (40+ Lang Voice Reply)", statusAr: "أندرويد Beta (رد صوتي بصوتك بـ 40+ لغة)" },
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
                ? "إصدار رسمي · MICROSOFT STORE"
                : "OFFICIAL RELEASE · MICROSOFT STORE"}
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
                <Link href={ar ? "/ar/privacy" : "/privacy"}>{ar ? "بيان الخصوصية." : "privacy notice."}</Link>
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
                ["متاح الآن", "إملاء صوتي فوري (Hold-to-Talk)", "اضغط مع الاستمرار على Ctrl + Win أو مفتاح واحد مثل Right Ctrl أو Right Alt ليفتح الميكروفون محليًا فورًا دون أي تأخير، مع وضع Hands-Free بضغط Space."],
                ["متاح الآن", "العربية والفصحى واللهجات + 100 لغة والمزج بالإنجليزية", "يفهم الفصحى والسعودية والخليجية والمصرية والشامية واليمنية، ويُزيل التردد ويضبط الترقيم والنبرة. يُرسل صوتك عبر اتصال مشفر إلى خادم HIRZEXA وGoogle Gemini لتحويله إلى نص وترتيبه دون حفظ صوت الإملاء أو نصه في قاعدة بياناتنا، وسجل الإملاء اختياري، ومشفر على جهازك."],
                ["متاح الآن", "تدوين وتلخيص اجتماعات بدون بوت (Bot-Free AI Notetaker)", "يعمل مع Zoom وGoogle Meet وMicrosoft Teams والاجتماعات الحضورية بالتقاط الميكروفون وصوت النظام دون إدخال بوت، مع ملخصات وقرارات ومهام وتسمية المتحدثين وحل تداخل الاجتماعات."],
                ["متاح الآن", "اسأل الذكاء الاصطناعي (Ask AI) + استيراد الملفات", "اسأل عبر اجتماعاتك مع إجابات مدعومة بالتوقيت الزمني (Timestamps)، واستورد ملفات PDF وDOCX وMD وTXT مباشرة إلى مساحة عملك."],
                ["متاح الآن", "8 تكاملات عمل + Vibe Coding + Knowledge MCP", "تصدير بضغطة زر وتكاملات مع Google Calendar وOutlook وTeams وOneDrive وNotion وSlack وJira وGitHub وZoom، مع Vibe Coding (@file ورموز الكود) وربط اجتماعاتك بـ ChatGPT وClaude وCursor عبر OAuth 2.1 MCP."],
                ["سجل الإصدارات", "الإصدار الحالي على Microsoft Store", "يتضمن محرك الإملاء الفوري، اختصار Right Ctrl / Left Ctrl، باقات Pro وTeam عبر Polar.sh، تجربة فريق مجانية 7 أيام (حتى 5 مقاعد)، وبوابة إدارة الفرق على الويب وتحديثات Microsoft Store التلقائية."],
              ]
            : [
                ["Available Now", "Instant Hold-to-Talk Voice Dictation", "Hold Ctrl + Win or a single key (Right Ctrl, Left Ctrl, or Right Alt) for instant local WASAPI mic capture with zero wait, plus one-tap Space for Hands-Free mode."],
                ["Available Now", "Arabic Dialects, 100+ Languages & Clear Dictation Privacy", "Recognizes MSA, Saudi/Gulf, Egyptian, Levantine, Yemeni, English & mixed technical speech — your voice is sent over an encrypted connection to HIRZEXA's server and Google Gemini to be turned into clean text; we do not store dictation audio or text in our database, and optional dictation history stays encrypted on your PC."],
                ["Available Now", "Bot-Free AI Meeting Notetaker (Zoom, Meet & Teams)", "Captures microphone + system audio at the OS level with zero awkward bots joining your calls. Generates transcripts, structured summaries, decisions, action items, speaker names & overlapping meeting resolution."],
                ["Available Now", "Ask AI with Timestamp Citations & File Imports", "Query your meetings with timestamp-linked answers and import PDF (up to 120 pages on Pro), DOCX, Markdown, and TXT documents directly into your workspace."],
                ["Available Now", "8 Workspace Connectors, Vibe Coding & Knowledge MCP", "Connect calendars and 1-click export across Google Calendar, Outlook, Teams, OneDrive, Notion, Slack, Jira, GitHub & Zoom — plus @file Vibe Coding and read-only OAuth 2.1 MCP for ChatGPT, Claude & Cursor."],
                ["Release Log", "Current Microsoft Store Release", "Ships instant Hold-to-Talk dictation, single-key shortcuts, live Pro & Team billing via Polar.sh, a 7-day Team free trial (up to 5 seats), Web Admin Portal, and automatic Microsoft Store updates."],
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
  price_available?: boolean;
  pricing_source?: string;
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
  how_usage_works_url?: string;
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
  const liveProSavings = liveByCode.get("pro")?.annual_savings_percent;
  const usageGuideHref = `${liveCatalog?.how_usage_works_url || FLOW_RELEASE.howUsageWorksUrl}?lang=${ar ? "ar" : "en"}`;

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
            ? "نظام استخدام أسبوعي واضح يتجدد كل يوم اثنين الساعة 09:00. تابعه في أي وقت من الإعدادات ← الحساب مع إشعارات هادئة عند 75% و90%. ابدأ مجانًا دون بطاقة بنكية، وترقَّ إلى Pro لاستخدام أكبر بـ 10 أضعاف."
            : "Simple weekly usage that resets every Monday at 09:00. Track usage anytime in Settings → Account with quiet notices at 75% and 90%. Start free with no card required, and upgrade to Pro for 10x more weekly usage."}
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
              {liveProSavings && liveProSavings > 0
                ? (ar ? `سنوي (وفّر ${liveProSavings}%)` : `Annual (Save ${liveProSavings}%)`)
                : (ar ? "سنوي" : "Annual")}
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
            ? `تُعرض الأسعار مباشرة من Polar (${currency}) لويندوز والويب، ومن Google Play لأندرويد · إلغاء في أي وقت · ضمان استرداد خلال 14 يومًا.`
            : `Live prices from Polar (${currency}) on Windows/Web and Google Play on Android · Cancel anytime · 14-day refund policy.`}
          {" · "}
          <a href={usageGuideHref} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "underline" }}>
            {ar ? "كيف يعمل الاستخدام" : "How usage works"}
          </a>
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
          const hasLivePrice =
            isFree ||
            Boolean(
              localized
                ? (annual ? localized.annual_monthly_price : localized.monthly_price) > 0
                : live && live.price_available !== false && (annual ? live.display_annual_monthly_price : live.display_monthly_price) > 0,
            );
          const monthlyVal = localized ? localized.monthly_price : live ? live.display_monthly_price : 0;
          const annualMonthlyVal = localized
            ? localized.annual_monthly_price
            : live
              ? live.display_annual_monthly_price
              : 0;
          const annualTotalVal = localized
            ? localized.annual_total
            : live
              ? live.display_annual_total
              : 0;
          const displayPrice = annual ? annualMonthlyVal : monthlyVal;
          const unitLabel = isTeam
            ? (ar ? "/مقعد/شهر" : "/seat/mo")
            : (ar ? "/شهر" : "/mo");
          return (
            <article className={index === 1 ? "featured" : ""} key={plan.id}>
              <p className="flow-eyebrow">
                {isFree
                  ? (ar ? "استخدام أسبوعي للبدء" : "WEEKLY USAGE TO GET STARTED")
                  : index === 1
                    ? (ar ? "موصى به · 10 أضعاف Free" : "RECOMMENDED · 10X FREE USAGE")
                    : (ar ? "استخدام Pro لكل مقعد · تجربة 7 أيام" : "PRO USAGE PER SEAT · 7-DAY TRIAL")}
              </p>
              <h2>{plan.name}</h2>
              <p>{ar ? plan.ar : plan.en}</p>
              <div className="flow-price">
                {isFree
                  ? (ar ? "مجانًا" : formatPlanAmount(0, activeCurrency))
                  : hasLivePrice
                    ? formatPlanAmount(displayPrice, activeCurrency)
                    : (ar ? "السعر عند الدفع" : "See checkout")}
                {!isFree && hasLivePrice ? <span style={{ fontSize: "0.42em", fontWeight: 500, opacity: 0.72, marginInlineStart: 4 }}>{unitLabel}</span> : null}
              </div>
              <p className="flow-small">
                {isFree
                  ? (ar ? plan.quotaAr : plan.quotaEn)
                  : annual && hasLivePrice && annualTotalVal > 0
                    ? (ar
                        ? `يُفوتر سنويًا بقيمة ${formatPlanAmount(annualTotalVal, activeCurrency)}${isTeam ? "/مقعد" : ""}/سنة · ${plan.quotaAr}`
                        : `Billed annually (${formatPlanAmount(annualTotalVal, activeCurrency)}${isTeam ? "/seat" : ""}/yr) · ${plan.quotaEn}`)
                    : (ar
                        ? `تُعرض الأسعار مباشرة عبر Polar · إلغاء في أي وقت · ${plan.quotaAr}`
                        : `Live pricing via Polar · cancel anytime · ${plan.quotaEn}`)}
              </p>
              {isFree ? (
                <a className="flow-button" href={FLOW_WINDOWS_RELEASE.downloadPath} target="_blank" rel="noopener noreferrer" style={{ gap: 8 }}>
                  <WindowsMark size={14} />
                  <span>{ar ? "تنزيل مجاني لويندوز" : "Download Free for Windows"}</span>
                </a>
              ) : isTeam ? (
                <FlowButton href={ar ? "/ar/download" : "/download"}>{ar ? "ابدأ تجربة 7 أيام مجانًا في التطبيق" : "Start 7-Day Team Trial in App"}</FlowButton>
              ) : (
                <FlowButton href={ar ? "/ar/download" : "/download"}>{ar ? "ابدأ وقم بالترقية من التطبيق" : "Start & Upgrade in App"}</FlowButton>
              )}
              {!isFree ? (
                <p className="flow-small" style={{ marginTop: 10 }}>
                  <a href={usageGuideHref} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "underline" }}>
                    {ar ? "كيف يعمل الاستخدام" : "How usage works"}
                  </a>
                </p>
              ) : null}
            </article>
          );
        })}
      </section>

      <section className="flow-wrap flow-plan-comparison">
        <h2>{ar ? "مقارنة كاملة للباقات." : "Compare every plan."}</h2>
        <p>
          {ar
            ? "كل باقة تتضمن دعم العربية ولهجاتها وأكثر من 100 لغة ضمن رصيد أسبوعي واحد يتجدد كل اثنين الساعة 09:00، ويمكنك أيضًا ربح شهر Pro مجانيًا عند دعوة 3 أصدقاء يؤكدون بريدهم ويستخدمون التطبيق في 3 أيام مختلفة."
            : "Every plan includes Arabic dialects and 100+ languages under one shared weekly allowance resetting Monday at 09:00 — plus earn 1 free month of Pro when 3 invited friends verify their email and use Flow on 3 different days."}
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
                    ["الاستخدام الأسبوعي (يتجدد كل اثنين 09:00)", "استخدام أسبوعي للبدء", "10 أضعاف استخدام Free (رصيد مشترك واحد)", "رصيد Pro الأسبوعي لكل مقعد"],
                    ["ماذا يحدث عند الوصول إلى 100%؟", "تتوقف كل ميزات AI بما فيها الإملاء حتى الاثنين 09:00", "يستمر الإملاء ضمن الاستخدام العادل (~ساعة إضافية/أسبوع)", "يستمر الإملاء ضمن الاستخدام العادل (~ساعة إضافية/أسبوع)"],
                    ["الإملاء الفوري · Ctrl+Win أو Right Ctrl", "مشمول ضمن الاستخدام الأسبوعي (100+ لغة ولهجات)", "مشمول + استخدام عادل مستمر بعد 100%", "مشمول + استخدام عادل مستمر بعد 100%"],
                    ["تدوين الاجتماعات بدون بوت (Zoom / Meet / Teams)", "مشمول ضمن الاستخدام الأسبوعي (حتى ساعتين/اجتماع)", "مشمول (حتى ساعتين/اجتماع + تسمية المتحدثين)", "كامل (حتى ساعتين/اجتماع) + مساحة فريق مشتركة"],
                    ["اسأل الذكاء الاصطناعي (Ask AI بالتوقيت الزمني)", "مشمول ضمن الاستخدام الأسبوعي", "مشمول ضمن الاستخدام الأسبوعي (أكبر بـ 10 أضعاف)", "مشمول ضمن رصيد كل مقعد"],
                    ["استيراد الملفات (PDF / DOCX / MD / TXT)", "مشمول ضمن الاستخدام الأسبوعي (PDF حتى 20 صفحة)", "مشمول ضمن الاستخدام الأسبوعي (PDF حتى 120 صفحة)", "مشمول ضمن رصيد كل مقعد (PDF حتى 120 صفحة)"],
                    ["الترجمة الصوتية والرد الصوتي بصوتك (أندرويد)", "مشمول ضمن الاستخدام الأسبوعي", "مشمول ضمن الاستخدام الأسبوعي (أكبر بـ 10 أضعاف)", "مشمول ضمن رصيد كل مقعد"],
                    ["التكاملات الـ 8 (التقاويم + Notion/Slack/Jira/GitHub)", "تقويم واحد + تطبيق واحد (تبديل كل 30 يومًا)", "كل الـ 8 تكاملات + تصدير بضغطة زر", "كل الـ 8 تكاملات + ضوابط الفريق"],
                    ["Knowledge MCP (ChatGPT / Claude / Cursor)", "تجربة مجانية 7 أيام", "كامل (OAuth 2.1 للقراءة فقط)", "كامل + سياسة المؤسسة"],
                    ["Vibe Coding (@file + رموز الكود) و AI Transforms", "أساسي", "مشمول بالكامل", "مشمول بالكامل"],
                    ["القاموس الشخصي والاختصارات", "250 مصطلحًا", "1,000 مصطلح", "1,000 + قاموس واختصارات الفريق"],
                    ["بوابة إدارة الفرق (hirzexa.com/admin.flow)", "—", "—", "تجربة 7 أيام (حتى 5 مقاعد) · أقسام · لوحة صدارة · تقارير PDF/CSV"],
                    ["مكافأة الإحالة والإلغاء والاسترداد", "ادعُ 3 أصدقاء (تأكيد البريد + 3 أيام استخدام) = شهر Pro مجاني", "إلغاء بأي وقت · استرداد 14 يومًا", "إلغاء بأي وقت · استرداد 14 يومًا"],
                  ]
                : [
                    ["Weekly usage allowance (resets Monday 09:00)", "Weekly usage to get started", "10x more usage than Free (one combined week)", "Pro usage for every seat"],
                    ["What happens at 100%?", "All AI features (incl. dictation) pause until Monday 09:00", "Dictation continues within fair use (~1 extra hr/wk)", "Dictation continues within fair use (~1 extra hr/wk)"],
                    ["Instant Dictation (Ctrl+Win / Right Ctrl)", "Included in weekly usage (Arabic + 100+ languages)", "Included + fair-use dictation after 100%", "Included + fair-use dictation after 100%"],
                    ["Bot-Free AI Meeting Notetaker (Zoom / Meet / Teams)", "Included in weekly usage (up to 2 hrs/meeting)", "Up to 2 hrs/meeting + speaker naming", "Up to 2 hrs/meeting + shared team workspace"],
                    ["Ask AI across meetings (with timestamp citations)", "Included in weekly usage", "Included in weekly usage (10x Free)", "Included in every seat's weekly usage"],
                    ["Document imports (PDF / DOCX / MD / TXT)", "Included in weekly usage (up to 20-page PDF)", "Included in weekly usage (up to 120-page PDF)", "Included per seat (up to 120-page PDF)"],
                    ["Voice translation & Personal Voice reply (Android)", "Included in weekly usage", "Included in weekly usage (10x Free)", "Included in every seat's weekly usage"],
                    ["8 Calendar & Workspace Connectors", "1 calendar + 1 app (30-day swap)", "All 8 connectors + 1-click export", "All 8 + org controls"],
                    ["Knowledge MCP (ChatGPT, Claude & Cursor)", "7-day free trial", "Full read-only OAuth 2.1 MCP", "Full MCP + org policy"],
                    ["Vibe Coding (@file & symbols) & AI Transforms", "Basic", "Full access", "Full access"],
                    ["Personal & shared dictionary", "250 terms", "1,000 terms", "1,000 + shared org dictionary & snippets"],
                    ["Web Admin Portal (hirzexa.com/admin.flow)", "—", "—", "7-day trial (up to 5 seats), departments, leaderboard, PDF/CSV audit logs"],
                    ["Referrals, cancellation & refund policy", "Invite 3 friends (verified email + 3 active days) = 1 free mo Pro", "Cancel anytime · 14-day refund", "Cancel anytime · 14-day refund"],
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
          <Link className="flow-text-link" href={ar ? "/ar/book" : "/book"}>{ar ? "احجز محادثة" : "Book a conversation"}</Link>
        </div>
        <p className="flow-small">
          {ar ? (
            <>
              تُعالج الاشتراكات المدفوعة والضرائب عبر Polar.sh بصفتها التاجر المسجّل. راجع{" "}
              <Link href="/ar/terms#billing">شروط الفوترة</Link> و<Link href="/ar/terms#cancellation">سياسة الإلغاء والاسترداد (14 يومًا)</Link>{" "}
              و<Link href="/ar/privacy">سياسة الخصوصية</Link>.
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
