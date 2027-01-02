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

const MS_WORD_DICTATE_URL =
  "https://support.microsoft.com/en-us/office/dictate-your-documents-in-word-3876e05f-3fcc-418f-b8ab-db7ce0d11d3c";
const MS_WINDOWS_VOICE_TYPING_URL =
  "https://support.microsoft.com/en-us/accessibility/windows/use-voice-typing-to-talk-instead-of-type-on-your-pc";

function WordVoiceTypingArabicGuide({ guide }: { guide: FlowGuide }) {
  const c = guide.ar;
  const pagePath = `/guides/${guide.slug}`;
  const pageUrl = canonicalUrlFor(pagePath, true);
  const guidesUrl = canonicalUrlFor("/guides", true);
  const homeUrl = canonicalUrlFor("/", true);
  const modifiedAt = guide.modifiedAt ?? guide.publishedAt;

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "هيرزيكسا فلو", item: homeUrl },
          { "@type": "ListItem", position: 2, name: "الأدلة العملية", item: guidesUrl },
          { "@type": "ListItem", position: 3, name: c.title, item: pageUrl },
        ],
      },
      {
        "@type": "Article",
        headline: c.title,
        description: c.description,
        inLanguage: "ar",
        datePublished: guide.publishedAt,
        dateModified: modifiedAt,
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
        "@type": "FAQPage",
        inLanguage: "ar",
        url: pageUrl,
        mainEntity: c.faqs.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };

  const extraOptions = [
    {
      key: "dialects",
      title: <>اختيار اللهجة والمزج مع الإنجليزية</>,
      body: (
        <>
          يمكنك اختيار الفصحى أو اللهجة الخليجية أو المصرية أو الشامية أو اليمنية (أو الكشف التلقائي)
          من الإعدادات، ومزج المصطلحات الإنجليزية وسط الجملة العربية دون تبديل لوحة المفاتيح.
        </>
      ),
    },
    {
      key: "shortcuts",
      title: <>اختصارات بديلة ووضع اليدين الحرتين</>,
      body: (
        <>
          بالإضافة إلى <bdi dir="ltr" className="flow-nowrap">Ctrl + Win</bdi>، يمكنك التبديل من الإعدادات إلى مفتاح واحد مثل{" "}
          <bdi dir="ltr" className="flow-nowrap">Right Ctrl</bdi> أو <bdi dir="ltr" className="flow-nowrap">Right Alt</bdi>، أو الضغط على{" "}
          <bdi dir="ltr" className="flow-nowrap">Space</bdi> أثناء الضغط على الاختصار لتثبيت وضع اليدين الحرتين (
          <bdi dir="ltr" className="flow-nowrap">Hands-Free</bdi>) عند إملاء الفقرات الطويلة.
        </>
      ),
    },
    {
      key: "styles",
      title: (
        <>
          الأساليب حسب التطبيق (<bdi dir="ltr">Per-App Styles</bdi>)
        </>
      ),
      body: (
        <>
          اضبط أسلوبًا رسميًا داخل <bdi dir="ltr">Word</bdi> و<bdi dir="ltr">Outlook</bdi>، وأسلوبًا
          مختصرًا داخل <bdi dir="ltr">WhatsApp</bdi> و<bdi dir="ltr">Slack</bdi>.
        </>
      ),
    },
    {
      key: "snippets",
      title: (
        <>
          الاختصارات الصوتية (<bdi dir="ltr">Voice Snippets</bdi>)
        </>
      ),
      body: (
        <>
          أنشئ عبارة قصيرة محفوظة — مثل توقيع البريد أو رابط اجتماع — ليُدرج النص المحفوظ كما هو عند
          نطقها.
        </>
      ),
    },
    {
      key: "transforms",
      title: (
        <>
          تحويل النص المحدد (<bdi dir="ltr">AI Transforms</bdi>)
        </>
      ),
      body: (
        <>
          حدّد أي نص داخل المستند أو البريد لتحويله إلى صياغة رسمية أو ترجمته من قائمة التحويلات.
        </>
      ),
    },
    {
      key: "privacy",
      title: <>الخصوصية ومسار بيانات الإملاء</>,
      body: (
        <>
          يُرسل صوت الإملاء والنص عبر اتصال مشفر (<bdi dir="ltr">TLS</bdi>) إلى خادم{" "}
          <bdi dir="ltr">HIRZEXA</bdi> وواجهة <bdi dir="ltr">Google Gemini API</bdi> المدفوعة لتحويل
          الصوت إلى نص وتحسين الصياغة؛ ولا تُحفظ نصوص الإملاء في قاعدة بياناتنا السحابية (تُحفظ بيانات
          وصفية للجلسة فقط مثل المدة وعدد الكلمات)، بينما يُحفظ سجل الإملاء الاختياري محليًا على
          جهازك بتشفير <bdi dir="ltr">Windows DPAPI</bdi>.
        </>
      ),
    },
  ];

  return (
    <main id="flow-main" className="flow-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <article className="flow-guide-article">
        <header className="flow-hero flow-short-hero flow-guide-hero">
          <nav className="flow-guide-breadcrumb" aria-label="مسار التنقل">
            <Link href="/ar">هيرزيكسا فلو</Link>
            <span aria-hidden="true">/</span>
            <Link href="/ar/guides">الأدلة العملية</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{c.title}</span>
          </nav>
          <p className="flow-eyebrow">
            {c.eyebrow} · <Clock size={12} aria-hidden="true" style={{ display: "inline", verticalAlign: "-1px" }} />{" "}
            {c.readTime}
          </p>
          <h1>{c.title}</h1>
          <div className="flow-guide-intro">
            <p>هناك طريقتان على ويندوز:</p>
            <ul>
              <li>
                أداة <bdi dir="ltr">Dictate</bdi> داخل <bdi dir="ltr">Word</bdi>، إن كان عندك اشتراك{" "}
                <bdi dir="ltr">Microsoft 365</bdi>.
              </li>
              <li>
                برنامج <bdi dir="ltr">HIRZEXA Flow</bdi>، إن كنت تتكلم بلهجتك، أو تمزج العربي
                بالإنجليزي، أو تكتب في <bdi dir="ltr">Outlook</bdi> وبرامج أخرى.
              </li>
            </ul>
          </div>
        </header>

        <div className="flow-wrap flow-guide-body">
          <section className="flow-guide-section" aria-labelledby="method-word">
            <h2 id="method-word">
              الطريقة الأولى: أداة <bdi dir="ltr">Word</bdi> المدمجة
            </h2>
            <ol className="flow-guide-steps">
              <li>
                افتح <bdi dir="ltr">Word</bdi> وسجّل الدخول بحساب <bdi dir="ltr">Microsoft 365</bdi>.
              </li>
              <li>
                من تبويب <bdi dir="ltr">Home</bdi> (الشريط الرئيسي) اضغط{" "}
                <bdi dir="ltr">Dictate</bdi> (إملاء).
              </li>
              <li>
                اضغط أيقونة الترس، ومن <bdi dir="ltr">Spoken Language</bdi> اختر العربية: السعودية أو
                مصر أو البحرين.
              </li>
              <li>انتظر حتى يبدأ الميكروفون، ثم تكلم.</li>
              <li>لعلامات الترقيم قل: «فاصلة» أو «علامة استفهام» أو «أول السطر».</li>
            </ol>
            <div className="flow-guide-callout">
              <p className="flow-guide-callout-title">ما يجب أن تعرفه:</p>
              <ul>
                <li>
                  تحتاج إلى اشتراك <bdi dir="ltr">Microsoft 365</bdi> وإنترنت.
                </li>
                <li>
                  تصنّف <bdi dir="ltr">Microsoft</bdi> العربية كلغة تجريبية، وقد تكون دقتها أو علامات
                  الترقيم فيها أقل.
                </li>
              </ul>
            </div>
            <p className="flow-guide-source">
              المصدر:{" "}
              <a href={MS_WORD_DICTATE_URL} target="_blank" rel="noopener noreferrer">
                صفحة <bdi dir="ltr">Microsoft</bdi> الرسمية — <bdi dir="ltr">Dictate your documents in Word</bdi>
              </a>
            </p>
          </section>

          <section className="flow-guide-section" aria-labelledby="why-win-h">
            <h2 id="why-win-h">
              لماذا لا يعمل <bdi dir="ltr" className="flow-nowrap">Win + H</bdi> بالعربي؟
            </h2>
            <p>
              هذا الاختصار يفتح الكتابة بالصوت في ويندوز 11، لكن العربية غير موجودة في قائمة اللغات
              التي تدعمها <bdi dir="ltr">Microsoft</bdi> حتى الآن. المشكلة ليست في جهازك.
            </p>
            <p className="flow-guide-source">
              المصدر:{" "}
              <a href={MS_WINDOWS_VOICE_TYPING_URL} target="_blank" rel="noopener noreferrer">
                صفحة <bdi dir="ltr">Microsoft</bdi> الرسمية —{" "}
                <bdi dir="ltr">Use voice typing to talk instead of type on your PC</bdi>
              </a>
            </p>
          </section>

          <section className="flow-guide-section" aria-labelledby="method-flow">
            <h2 id="method-flow">
              الطريقة الثانية: <bdi dir="ltr">HIRZEXA Flow</bdi> داخل <bdi dir="ltr">Word</bdi> و
              <bdi dir="ltr">Outlook</bdi>
            </h2>
            <ol className="flow-guide-steps">
              <li>
                ثبّت <bdi dir="ltr">Flow</bdi> من متجر <bdi dir="ltr">Microsoft</bdi>، وسجّل الدخول،
                واختر لهجتك من الإعدادات.
              </li>
              <li>ضع المؤشر في المكان الذي تريد الكتابة فيه.</li>
              <li>
                اضغط مع الاستمرار على <kbd dir="ltr">Ctrl + Win</kbd>، وتكلم بشكل طبيعي.
              </li>
              <li>ارفع يدك، ويظهر النص مرتبًا مكان المؤشر.</li>
            </ol>
            <p className="flow-guide-note">لا تحتاج إلى نطق علامات الترقيم.</p>

            {guide.realExample ? (
              <div className="flow-guide-example" aria-label="مثال حقيقي">
                <div className="flow-guide-example-row">
                  <span className="flow-guide-example-label">قلت:</span>
                  <p>{guide.realExample.spoken}</p>
                </div>
                <div className="flow-guide-example-row is-output">
                  <span className="flow-guide-example-label">
                    كتب <bdi dir="ltr">Flow</bdi>:
                  </span>
                  <p>{guide.realExample.written}</p>
                </div>
              </div>
            ) : null}

            {guide.demoVideo ? (
              <figure className="flow-guide-video">
                <video
                  controls
                  muted
                  playsInline
                  preload="none"
                  poster={guide.demoVideo.poster}
                >
                  <source src={guide.demoVideo.src} type="video/mp4" />
                </video>
                {guide.demoVideo.caption ? <figcaption>{guide.demoVideo.caption}</figcaption> : null}
              </figure>
            ) : null}
          </section>

          <section className="flow-guide-section" aria-labelledby="which-to-choose">
            <h2 id="which-to-choose">أيهما تختار؟</h2>
            <div className="flow-guide-compare-wrap">
              <table className="flow-guide-compare">
                <thead>
                  <tr>
                    <th scope="col">
                      <span className="flow-sr-only">المقارنة</span>
                    </th>
                    <th scope="col">
                      أداة <bdi dir="ltr">Word</bdi>
                    </th>
                    <th scope="col" className="is-highlight">
                      <bdi dir="ltr">HIRZEXA Flow</bdi>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">السعر</th>
                    <td>
                      ضمن اشتراك <bdi dir="ltr">Microsoft 365</bdi>
                    </td>
                    <td className="is-highlight">
                      مجاني برصيد أسبوعي، و<bdi dir="ltr">Pro</bdi> لاستخدام أكثر
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">العربية</th>
                    <td>تجريبية: السعودية ومصر والبحرين</td>
                    <td className="is-highlight">الفصحى والخليجية والمصرية والشامية واليمنية</td>
                  </tr>
                  <tr>
                    <th scope="row">علامات الترقيم</th>
                    <td>تنطقها بصوتك</td>
                    <td className="is-highlight">تُضاف تلقائيًا</td>
                  </tr>
                  <tr>
                    <th scope="row">أين يعمل</th>
                    <td>
                      تطبيقات <bdi dir="ltr">Microsoft 365</bdi>
                    </td>
                    <td className="is-highlight">
                      <bdi dir="ltr">Word</bdi> و<bdi dir="ltr">Outlook</bdi> وأغلب برامج ويندوز
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="flow-guide-summary">
              إن كنت مشتركًا في <bdi dir="ltr">Microsoft 365</bdi> وتكتب بالفصحى داخل{" "}
              <bdi dir="ltr">Word</bdi> فقط، فجرّب الأداة المدمجة أولًا. وإن كنت تتكلم بلهجتك أو
              تتنقل بين البرامج، فقد يناسبك <bdi dir="ltr">Flow</bdi> أكثر.
            </p>
            <div className="flow-guide-cta">
              <WindowsDownloadButton ar={true} label="نزّل Flow مجانًا لويندوز" />
            </div>
          </section>

          <section className="flow-guide-section" aria-labelledby="extra-flow-options">
            <h2 id="extra-flow-options">
              خيارات إضافية داخل <bdi dir="ltr">HIRZEXA Flow</bdi>
            </h2>
            <div className="flow-guide-extra-grid">
              {extraOptions.map((item) => (
                <div key={item.key} className="flow-guide-extra-card">
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
              ))}
            </div>
            <div className="flow-guide-related">
              <Link href="/ar/arabic-voice-dictation">الإملاء الصوتي العربي لويندوز</Link>
              <Link href="/ar/voice-to-text">{guide.relatedLabelAr}</Link>
              <Link href="/ar/guides">جميع الأدلة العملية</Link>
            </div>
          </section>

          <section className="flow-guide-section flow-guide-faq" aria-labelledby="faq-heading">
            <h2 id="faq-heading">أسئلة شائعة</h2>
            <div className="flow-guide-faq-list">
              {c.faqs.map((item) => (
                <div key={item.q} className="flow-guide-faq-item">
                  <h3>{item.q}</h3>
                  <p>{item.a}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </article>

      <Campaign ar={true} />
    </main>
  );
}

export function GuideArticlePage({ ar, guide }: { ar: boolean; guide: FlowGuide }) {
  if (ar && guide.slug === "voice-typing-word-arabic-dialects") {
    return <WordVoiceTypingArabicGuide guide={guide} />;
  }

  const loc = (href: string) => (ar ? `/ar${href}` : href);
  const c = ar ? guide.ar : guide.en;
  const pagePath = `/guides/${guide.slug}`;
  const pageUrl = canonicalUrlFor(pagePath, ar);
  const guidesUrl = canonicalUrlFor("/guides", ar);
  const homeUrl = canonicalUrlFor("/", ar);
  const modifiedAt = guide.modifiedAt ?? guide.publishedAt;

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
        dateModified: modifiedAt,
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
