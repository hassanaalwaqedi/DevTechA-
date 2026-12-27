import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Clock } from "lucide-react";
import { canonicalUrlFor } from "@/lib/flow-metadata";
import { FLOW_GUIDES, type FlowGuide } from "@/lib/flow-guides";
import { SITE_URL } from "@/lib/site";
import { FlowFilmShowcase } from "./flow-film-showcase";
import { Campaign, FlowButton, WindowsDownloadButton } from "./primitives";

export function GuidesIndexPage({ ar }: { ar: boolean }) {
  const loc = (href: string) => (ar ? `/ar${href}` : href);
  const pageUrl = canonicalUrlFor("/guides", ar);
  const homeUrl = canonicalUrlFor("/", ar);

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: ar ? "هيرزيكسا فلو" : "HIRZEXA Flow", item: homeUrl },
          { "@type": "ListItem", position: 2, name: ar ? "الأدلة العملية" : "Practical Guides", item: pageUrl },
        ],
      },
      {
        "@type": "CollectionPage",
        inLanguage: ar ? "ar" : "en",
        name: ar ? "أدلة هيرزيكسا فلو العملية — الاجتماعات والإملاء الصوتي والترجمة" : "HIRZEXA Flow Practical Guides",
        url: pageUrl,
      },
    ],
  };

  return (
    <main id="flow-main" className="flow-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <section className="flow-hero flow-short-hero">
        <p className="flow-eyebrow">
          {ar ? "أدلة عملية خطوة بخطوة · الإملاء · الاجتماعات · واتساب · MCP" : "PRACTICAL PLAYBOOKS · DICTATION · MEETINGS · WHATSAPP · MCP"}
        </p>
        <h1>
          {ar ? "كيف تستفيد من صوتك" : "Practical guides for"}
          <br />
          <em>{ar ? "في عملك اليومي؟" : "faster voice workflows."}</em>
        </h1>
        <p className="flow-hero-copy">
          {ar
            ? "شروحات قصيرة ومباشرة للإجابة عن أكثر الأسئلة العملية شيوعًا: تلخيص Zoom وTeams بدون بوت، كتابة محضر اجتماع في دقيقتين، الكتابة بالصوت في Word باللهجات، ترجمة واتساب لـ 40 لغة، وربط Claude وChatGPT عبر MCP."
            : "Short, actionable step-by-step guides covering bot-free Zoom & Teams summaries, AI meeting minutes, Arabic dialect voice typing in Word, 40-language WhatsApp translation, and Claude/ChatGPT MCP setup."}
        </p>
      </section>

      <FlowFilmShowcase
        ar={ar}
        defaultFilm="full"
        eyebrow={ar ? "دليل الفيديو التفاعلي · كيف تستخدم هيرزيكسا فلو" : "VIDEO WALKTHROUGH · HOW TO USE HIRZEXA FLOW"}
        headingTop={ar ? "تعلّم استخدام فلو" : "Learn HIRZEXA Flow"}
        headingAccent={ar ? "في 85 ثانية." : "in 85 seconds."}
      />

      <section className="flow-wrap flow-seo-section" style={{ paddingTop: 12 }}>
        <div className="flow-seo-grid flow-seo-grid-2">
          {FLOW_GUIDES.map((guide) => {
            const c = ar ? guide.ar : guide.en;
            return (
              <article key={guide.slug} className="flow-seo-card">
                <div className="flow-seo-icon">
                  <BookOpen size={20} />
                </div>
                <p className="flow-eyebrow" style={{ marginBottom: 6 }}>
                  {c.eyebrow} · {c.readTime}
                </p>
                <h3>{c.title}</h3>
                <p>{c.description}</p>
                <Link
                  href={loc(`/guides/${guide.slug}`)}
                  className="flow-text-link"
                  style={{ marginTop: "auto", display: "inline-flex", alignItems: "center", gap: 6 }}
                >
                  {ar ? "اقرأ الدليل الكامل" : "Read full guide"}
                  {ar ? <ArrowLeft size={15} /> : <ArrowRight size={15} />}
                </Link>
              </article>
            );
          })}
        </div>

        <div className="flow-roadmap" style={{ marginTop: 32 }}>
          <h3>{ar ? "تصفح صفحات الميزات المتخصصة" : "Explore dedicated solution pages"}</h3>
          <div className="flow-company-links" style={{ marginTop: 14 }}>
            <Link href={loc("/voice-reply")}>{ar ? "الرد الصوتي بصوتك الشخصي (40+ لغة) ←" : "Personal Voice Reply Translator (40+ Languages) →"}</Link>
            <Link href={loc("/meeting-minutes")}>{ar ? "محضر الاجتماعات بالذكاء الاصطناعي ←" : "AI Meeting Minutes →"}</Link>
            <Link href={loc("/android")}>{ar ? "تطبيق أندرويد وترجمة واتساب (40 لغة) ←" : "Android & 40-Language WhatsApp Translator →"}</Link>
            <Link href={loc("/voice-to-text")}>{ar ? "تحويل الصوت إلى نص عربي باللهجات ←" : "Arabic Voice-to-Text in Word →"}</Link>
            <Link href={loc("/students-lectures")}>{ar ? "تلخيص المحاضرات وملفات PDF للطلاب ←" : "Lecture & PDF Summaries for Students →"}</Link>
          </div>
        </div>
      </section>

      <Campaign ar={ar} />
    </main>
  );
}

export function GuideArticlePage({ ar, guide }: { ar: boolean; guide: FlowGuide }) {
  const loc = (href: string) => (ar ? `/ar${href}` : href);
  const c = ar ? guide.ar : guide.en;
  const pagePath = `/guides/${guide.slug}`;
  const pageUrl = canonicalUrlFor(pagePath, ar);
  const guidesUrl = canonicalUrlFor("/guides", ar);
  const homeUrl = canonicalUrlFor("/", ar);

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: ar ? "هيرزيكسا فلو" : "HIRZEXA Flow", item: homeUrl },
          { "@type": "ListItem", position: 2, name: ar ? "الأدلة العملية" : "Guides", item: guidesUrl },
          { "@type": "ListItem", position: 3, name: c.title, item: pageUrl },
        ],
      },
      {
        "@type": "Article",
        headline: c.title,
        description: c.description,
        inLanguage: ar ? "ar" : "en",
        datePublished: guide.publishedAt,
        dateModified: guide.publishedAt,
        url: pageUrl,
        author: { "@type": "Organization", name: "HIRZEXA", url: SITE_URL },
        publisher: {
          "@type": "Organization",
          name: "HIRZEXA",
          url: SITE_URL,
          logo: { "@type": "ImageObject", url: `${SITE_URL}/brand/v2/social-card.png` },
        },
      },
      {
        "@type": "HowTo",
        name: c.title,
        description: c.description,
        inLanguage: ar ? "ar" : "en",
        step: c.steps.map((s, idx) => ({
          "@type": "HowToStep",
          position: idx + 1,
          name: s.title,
          text: s.body,
        })),
      },
      {
        "@type": "FAQPage",
        inLanguage: ar ? "ar" : "en",
        url: pageUrl,
        mainEntity: c.faqs.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };

  return (
    <main id="flow-main" className="flow-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <section className="flow-hero flow-short-hero">
        <p className="flow-eyebrow">
          {c.eyebrow} · <Clock size={12} style={{ display: "inline", verticalAlign: "-1px" }} /> {c.readTime}
        </p>
        <h1>{c.title}</h1>
        <p className="flow-hero-copy">{c.intro}</p>
        <div className="flow-seo-cta-row">
          <WindowsDownloadButton ar={ar} />
          <FlowButton href={loc(guide.relatedPath)} secondary>
            {ar ? guide.relatedLabelAr : guide.relatedLabelEn}
          </FlowButton>
        </div>
      </section>

      <section className="flow-wrap flow-seo-section" style={{ paddingTop: 12 }}>
        <div className="flow-section-top">
          <div>
            <p className="flow-eyebrow">{ar ? "خطوة بخطوة" : "STEP BY STEP"}</p>
            <h2>{c.stepsHeading}</h2>
          </div>
          <Link href={loc("/guides")} className="flow-text-link">
            {ar ? "← العودة إلى جميع الأدلة" : "← Back to all guides"}
          </Link>
        </div>
        <div className="flow-seo-grid flow-seo-grid-2">
          {c.steps.map((step) => (
            <article key={step.title} className="flow-seo-card">
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </article>
          ))}
        </div>

        <div className="flow-roadmap" style={{ marginTop: 28 }}>
          <h3>{c.proTipsHeading}</h3>
          <ul style={{ listStyle: "none", padding: 0, margin: "14px 0 0", display: "grid", gap: 10 }}>
            {c.proTips.map((tip) => (
              <li key={tip} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 3 }} />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="flow-seo-faq flow-wrap" aria-label={ar ? "أسئلة شائعة" : "FAQ"}>
        <div className="flow-seo-faq-head">
          <p className="flow-eyebrow">{ar ? "أسئلة شائعة" : "FAQ"}</p>
          <h2>{ar ? "إجابات سريعة حول هذا الدليل." : "Quick answers about this workflow."}</h2>
        </div>
        <div className="flow-seo-faq-grid">
          {c.faqs.map((item) => (
            <article key={item.q} className="flow-seo-faq-card">
              <h3>{item.q}</h3>
              <p>{item.a}</p>
            </article>
          ))}
        </div>
      </section>

      <Campaign ar={ar} />
    </main>
  );
}
