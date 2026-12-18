import Link from "next/link";
import {
  Check,
  Globe,
  Laptop,
  Languages,
  Mic,
  NotebookPen,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { SITE_URL } from "@/lib/site";
import { Campaign, FlowButton, VoiceCapsule, WindowsDownloadButton } from "./primitives";

interface FaqItem {
  q: string;
  a: string;
}

function SeoStructuredData({
  path,
  pageTitle,
  faqs,
}: {
  path: string;
  pageTitle: string;
  faqs: FaqItem[];
}) {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "HIRZEXA Flow", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: pageTitle, item: SITE_URL + path },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

function SeoFaqSection({ ar, heading, items }: { ar: boolean; heading: string; items: FaqItem[] }) {
  return (
    <section className="flow-seo-faq flow-wrap" aria-label={heading}>
      <div className="flow-seo-faq-head">
        <p className="flow-eyebrow">{ar ? "أسئلة شائعة" : "FREQUENTLY ASKED QUESTIONS"}</p>
        <h2>{heading}</h2>
      </div>
      <div className="flow-seo-faq-grid">
        {items.map((item) => (
          <article key={item.q} className="flow-seo-faq-card">
            <h3>{item.q}</h3>
            <p>{item.a}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function CompareWisprFlowPage({ ar }: { ar: boolean }) {
  const rows: Array<{
    feature: string;
    hirzexa: string;
    wispr: string;
  }> = ar
    ? [
        {
          feature: "العربية واللهجات (سعودي، مصري، شامي، يمني، فصحى)",
          hirzexa: "مصمم للعربية واللهجات مع التبديل التلقائي بين العربية والإنجليزية في نفس الجملة",
          wispr: "تركيز أساسي على الإنجليزية مع دعم محدود للهجات العربية والتبديل التقني",
        },
        {
          feature: "التوزيع على Windows",
          hirzexa: "تطبيق رسمي موقّع على Microsoft Store لـ Windows 10 و 11 بضغطة زر",
          wispr: "مثبّت مستقل خارج متجر مايكروسوفت",
        },
        {
          feature: "تدوين الاجتماعات بالذكاء الاصطناعي (AI Notetaker)",
          hirzexa: "مدمج داخل نفس التطبيق: نصوص + ملخصات + قرارات + مهام متابعة",
          wispr: "يركز على الإملاء الصوتي بدون نظام تدوين اجتماعات مدمج كامل",
        },
        {
          feature: "الإملاء في كل تطبيقات Windows",
          hirzexa: "يعمل في WhatsApp وOutlook وGmail وWord وVS Code وNotion والمتصفحات",
          wispr: "يعمل عبر تطبيقات النظام",
        },
        {
          feature: "تغطية المنصات الحالية",
          hirzexa: "متاح اليوم مجانًا على Windows (Microsoft Store) · Android وmacOS وiOS قريبًا",
          wispr: "متاح على macOS وWindows وiOS",
        },
      ]
    : [
        {
          feature: "Arabic, Regional Dialects & Bilingual Code-Switching",
          hirzexa: "Arabic-first architecture built for MSA, Gulf/Saudi, Egyptian, Levantine, Yemeni, and seamless Arabic-English mixed speech",
          wispr: "Primarily optimized for monolingual English workflows",
        },
        {
          feature: "Windows Installation & Trust",
          hirzexa: "Official Microsoft Store app for Windows 10 & 11 (signed, automatic updates, zero SmartScreen friction)",
          wispr: "Standalone web installer",
        },
        {
          feature: "Built-In AI Meeting Notetaker",
          hirzexa: "Included natively: captures meeting audio and generates structured summaries, decisions, and action items",
          wispr: "Focused on dictation rather than a full built-in meeting workspace",
        },
        {
          feature: "System-Wide Dictation Across Apps",
          hirzexa: "Works in Gmail, Outlook, WhatsApp Desktop, Slack, VS Code, Notion, Word, and browsers",
          wispr: "System-wide dictation across desktop apps",
        },
        {
          feature: "Platform Availability (Transparent Roadmap)",
          hirzexa: "Available now on Windows (free on Microsoft Store); Android in development; macOS & iOS planned",
          wispr: "Available on macOS, Windows, and iOS",
        },
      ];

  const pillars = ar
    ? [
        {
          icon: Languages,
          title: "ثنائي اللغة بطبيعته، وليس مجرد ترجمة حرفية",
          body: "عندما تتحدث باللهجة السعودية أو المصرية أو الشامية وتذكر مصطلحات تقنية بالإنجليزية مثل Pull Request أو Deployment أو KPI، يحافظ هيرزيكسا فلو على السياق ويكتب نصًا مرتبًا فورًا.",
        },
        {
          icon: NotebookPen,
          title: "الإملاء الصوتي + تدوين الاجتماعات في مكان واحد",
          body: "بدل الاشتراك في تطبيقين منفصلين للإملاء وتلخيص الاجتماعات، يجمع هيرزيكسا فلو الاثنين معًا في تطبيق Windows خفيف وسريع.",
        },
        {
          icon: ShieldCheck,
          title: "تثبيت آمن عبر Microsoft Store",
          body: "تطبيق هيرزيكسا فلو منشور رسميًا وموقّع عبر Microsoft Store (المعرّف 9N6NHN4CH5ST)، ما يعني تثبيتًا فوريًا وتحديثات تلقائية بدون تحذيرات Windows.",
        },
      ]
    : [
        {
          icon: Languages,
          title: "Native Bilingual & Dialect Intelligence",
          body: "Speak naturally in English, Modern Standard Arabic, or regional dialects — even mixing technical English terms mid-sentence — and get clean, publication-ready text without manual editing.",
        },
        {
          icon: NotebookPen,
          title: "Dictation + AI Meeting Notetaker in One App",
          body: "Instead of juggling separate dictation and meeting tools, HIRZEXA Flow unifies everyday voice typing with structured meeting transcripts, decisions, and action items.",
        },
        {
          icon: ShieldCheck,
          title: "Verified Microsoft Store Distribution on Windows",
          body: "Published directly on the Microsoft Store (Store ID 9N6NHN4CH5ST) for one-click installation, clean OS integration, and automatic updates on Windows 10 & 11.",
        },
      ];

  const faqs: FaqItem[] = ar
    ? [
        {
          q: "هل هيرزيكسا فلو بديل مجاني لـ Wispr Flow على Windows؟",
          a: "نعم، يمكنك تحميل هيرزيكسا فلو مجانًا مباشرة من Microsoft Store والبدء فورًا بالإملاء الصوتي وتدوين الاجتماعات على Windows 10 و Windows 11.",
        },
        {
          q: "ما الفرق الأكبر بين HIRZEXA Flow و Wispr Flow؟",
          a: "هيرزيكسا فلو مبني ليدعم العربية ولهجاتها والمزج الطبيعي مع الإنجليزية بدقة عالية، ويأتي مع تدوين اجتماعات مدمج (AI Notetaker) وتوزيع رسمي عبر Microsoft Store.",
        },
        {
          q: "هل يدعم HIRZEXA Flow نظام macOS أو iPhone؟",
          a: "التطبيق متاح اليوم لنظام Windows 10 و Windows 11، وتجري حاليًا أعمال تطوير Android، بينما نسخ macOS وiOS ضمن خارطة الطريق القادمة.",
        },
      ]
    : [
        {
          q: "Is HIRZEXA Flow a free Wispr Flow alternative for Windows?",
          a: "Yes. HIRZEXA Flow is free to download and start using on Windows 10 & 11 directly from the official Microsoft Store.",
        },
        {
          q: "What makes HIRZEXA Flow different from Wispr Flow?",
          a: "HIRZEXA Flow is built Arabic-first alongside English for effortless multilingual code-switching, includes a built-in AI Meeting Notetaker inside the same app, and ships natively via the Microsoft Store.",
        },
        {
          q: "Which platforms does HIRZEXA Flow support today?",
          a: "HIRZEXA Flow is available today for Windows 10 & 11 (64-bit) on the Microsoft Store. Android is currently in development, with macOS and iOS planned on our roadmap.",
        },
      ];

  return (
    <main id="flow-main" className="flow-page">
      <SeoStructuredData
        path="/compare/wispr-flow"
        pageTitle={ar ? "مقارنة HIRZEXA Flow مقابل Wispr Flow" : "HIRZEXA Flow vs Wispr Flow"}
        faqs={faqs}
      />

      <section className="flow-hero flow-short-hero">
        <p className="flow-eyebrow">
          {ar ? "مقارنة موضوعية · بديل WISPR FLOW لويندوز" : "PRODUCT COMPARISON · WINDOWS & MULTILINGUAL"}
        </p>
        <h1>
          {ar ? "HIRZEXA Flow" : "HIRZEXA Flow"}
          <br />
          <em>{ar ? "مقابل Wispr Flow." : "vs Wispr Flow."}</em>
        </h1>
        <p className="flow-hero-copy">
          {ar
            ? "مقارنة واضحة وشفافة للمحترفين والفرق الذين يبحثون عن إملاء صوتي ذكي وتدوين اجتماعات على Windows مع دعم أصيل للعربية والإنجليزية."
            : "A transparent comparison for professionals and teams evaluating AI voice dictation on Windows, multilingual Arabic-English accuracy, and built-in meeting intelligence."}
        </p>
        <div className="flow-seo-cta-row">
          <WindowsDownloadButton ar={ar} />
          <FlowButton href="/notetaker" light={false}>
            {ar ? "استكشف تدوين الاجتماعات" : "Explore Meeting Notetaker"}
          </FlowButton>
        </div>
        <p className="flow-platform-note">
          {ar
            ? "متوفر رسميًا على Microsoft Store · Windows 10 و 11 · مجاني للبدء"
            : "Official Microsoft Store app · Windows 10 & 11 (64-bit) · Free to start"}
        </p>
      </section>

      <section className="flow-plan-comparison flow-wrap" style={{ paddingTop: 20 }}>
        <h2>{ar ? "مقارنة الميزات الأساسية." : "Side-by-side comparison."}</h2>
        <p>
          {ar
            ? "نشارك الفروقات بوضوح — بما فيها المنصات المتاحة اليوم وما نعمل عليه تاليًا — لمساعدتك في اختيار الأداة الأنسب ليوم عملك."
            : "An honest overview of where HIRZEXA Flow leads today — including transparent platform status — so you can choose the right fit for your workflow."}
        </p>
        <div className="flow-table-scroll">
          <table className="flow-seo-compare-table">
            <thead>
              <tr>
                <th>{ar ? "المعيار" : "Capability"}</th>
                <th className="is-highlight">HIRZEXA Flow</th>
                <th>Wispr Flow</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.feature}>
                  <th scope="row">{row.feature}</th>
                  <td className="is-highlight">
                    <span className="flow-seo-check">
                      <Check size={15} />
                      <span>{row.hirzexa}</span>
                    </span>
                  </td>
                  <td>{row.wispr}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="flow-wrap flow-seo-section">
        <div className="flow-section-top">
          <div>
            <p className="flow-eyebrow">
              {ar ? "لماذا يختار المحترفون HIRZEXA FLOW" : "WHY PROFESSIONALS CHOOSE HIRZEXA FLOW"}
            </p>
            <h2>
              {ar ? "صُمّم لطريقة" : "Designed for how"}
              <br />
              <em>{ar ? "عملك الحقيقية." : "you actually speak."}</em>
            </h2>
          </div>
          <p>
            {ar
              ? "سواء كنت تكتب بريدًا بالإنجليزية أو تناقش فريقك بالعربية أو تلخّص اجتماع عميل، فلو يحوّل صوتك إلى نص جاهز للإرسال."
              : "Whether you write client emails in English, collaborate across Arabic dialects, or summarize complex meetings, Flow keeps everything effortless."}
          </p>
        </div>
        <div className="flow-seo-grid">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <article key={pillar.title} className="flow-seo-card">
                <div className="flow-seo-icon">
                  <Icon size={22} />
                </div>
                <h3>{pillar.title}</h3>
                <p>{pillar.body}</p>
              </article>
            );
          })}
        </div>
      </section>

      <SeoFaqSection
        ar={ar}
        heading={ar ? "أسئلة شائعة حول المقارنة." : "Common questions about switching."}
        items={faqs}
      />

      <Campaign ar={ar} />
    </main>
  );
}

export function ArabicVoiceDictationPage({ ar }: { ar: boolean }) {
  const dialects = ar
    ? [
        ["العربية الفصحى (MSA)", "تقارير رسمية وخطابات ومحتوى أكاديمي وإداري بدقة عالية وعلامات ترقيم صحيحة."],
        ["اللهجة السعودية والخليجية", "تحدث بطبيعتك في العمل والاجتماعات ليُصاغ كلامك فورًا برسالة احترافية واضحة."],
        ["المصرية والشامية واليمنية", "فهم سياقي للهجات اليومية مع تحويلها إلى نص نظيف يناسب السياق المهني."],
        ["المزج العربي-الإنجليزي (Code-Switching)", "انطق المصطلحات التقنية والمالية بالإنجليزية وسط حديثك العربي بدون تقطيع أو أخطاء."],
      ]
    : [
        ["Modern Standard Arabic (MSA)", "Crisp formal punctuation and clear phrasing for executive memos, academic writing, and official correspondence."],
        ["Saudi & Gulf Dialects", "Speak naturally at work and let Flow polish your message into clear, professional Arabic or English."],
        ["Egyptian, Levantine & Yemeni", "Context-aware dialect comprehension that captures what you mean rather than producing garbled phonetic guesses."],
        ["Arabic-English Code-Switching", "Seamlessly mix English engineering, legal, or business terms inside Arabic sentences with accurate formatting."],
      ];

  const examples = ar
    ? [
        {
          tag: "لهجة يومية + مصطلحات تقنية ← بريد احترافي",
          spoken: "«أهلاً شباب، يعطيكم العافية، خلصت الـ API update ورفعته على production، يا ريت تراجعون الـ pull request قبل اجتماع الساعة ثلاث»",
          written: "مرحباً بالفريق، تم الانتهاء من تحديث الـ API ونشره على بيئة الإنتاج (Production). يُرجى مراجعة الـ Pull Request قبل اجتماع الساعة 3:00 مساءً. شكراً لكم.",
        },
        {
          tag: "رسالة سريعة ← رد رسمي لعميل",
          spoken: "«شكرًا على وقتكم اليوم، زي ما اتفقنا برسل لكم العرض المحدث بكره الصباح مع الجدول الزمني الكامل»",
          written: "شكراً لكم على وقتكم خلال اجتماع اليوم. وكما تم الاتفاق، سنرسل لكم العرض المحدّث صباح الغد متضمناً الجدول الزمني الكامل للتنفيذ.",
        },
      ]
    : [
        {
          tag: "MIXED ARABIC-ENGLISH SPEECH → CLEAN WORK MESSAGE",
          spoken: "“Ahlan team, I finished the API update and pushed it to production — please review the pull request before our 3 PM sync.”",
          written: "Hi team, I've completed the API update and deployed it to production. Please review the pull request ahead of our 3:00 PM sync.",
        },
        {
          tag: "REGIONAL ARABIC DIALECT → FORMAL ARABIC EMAIL",
          spoken: "«يعطيكم العافية، زي ما اتفقنا برسل لكم العرض المحدث بكره الصباح مع خطة التنفيذ»",
          written: "السلام عليكم، شكراً لوقتكم اليوم. وكما اتفقنا، سنرسل لكم العرض المحدّث صباح الغد متضمناً خطة التنفيذ التفصيلية.",
        },
      ];

  const apps = [
    "WhatsApp Desktop",
    "Microsoft Outlook",
    "Gmail",
    "Microsoft Word",
    "VS Code",
    "Notion",
    "Slack",
    "LinkedIn",
    "Microsoft Teams",
    "Chrome & Edge",
  ];

  const faqs: FaqItem[] = ar
    ? [
        {
          q: "ما هو أفضل برنامج إملاء صوتي عربي للكمبيوتر (Windows)؟",
          a: "هيرزيكسا فلو (HIRZEXA Flow) مصمم خصيصًا للعربية ولهجاتها والإنجليزية على Windows 10 و Windows 11، ويُعيد صياغة الكلام تلقائيًا وإضافة علامات الترقيم داخل أي تطبيق، ومتاح مجانًا على Microsoft Store.",
        },
        {
          q: "هل يفهم التطبيق اللهجات العربية مثل السعودي والمصري والشامي واليمني؟",
          a: "نعم. يفهم هيرزيكسا فلو العربية الفصحى واللهجات الإقليمية الكبرى، كما يتعامل بسلاسة مع خلط الكلمات الإنجليزية داخل الجمل العربية.",
        },
        {
          q: "هل أحتاج نسخ النص ولصقه يدويًا في كل مرة؟",
          a: "لا. يكفي الضغط على اختصار التسجيل أثناء الوقوف داخل واتساب أو وورد أو الإيميل، وسيُكتب النص المنسّق تلقائيًا في مكان المؤشر.",
        },
      ]
    : [
        {
          q: "What is the best Arabic voice dictation app for Windows?",
          a: "HIRZEXA Flow is an Arabic-first AI voice dictation and meeting notetaker built for Windows 10 & 11. It understands formal Arabic, major regional dialects, and English code-switching, and is free to install from the Microsoft Store.",
        },
        {
          q: "Does HIRZEXA Flow support Saudi, Egyptian, Levantine, and Yemeni dialects?",
          a: "Yes. HIRZEXA Flow recognizes Modern Standard Arabic alongside regional dialects and automatically refines spoken input into clean, punctuated writing.",
        },
        {
          q: "Can I dictate Arabic inside WhatsApp, Word, Outlook, and VS Code?",
          a: "Yes. HIRZEXA Flow works system-wide across Windows applications, inserting polished text directly wherever your cursor is focused.",
        },
      ];

  return (
    <main id="flow-main" className="flow-page">
      <SeoStructuredData
        path="/arabic-voice-dictation"
        pageTitle={ar ? "الإملاء الصوتي العربي بالذكاء الاصطناعي لويندوز" : "Arabic Voice Dictation for Windows"}
        faqs={faqs}
      />

      <section className="flow-hero flow-short-hero">
        <p className="flow-eyebrow">
          {ar ? "الإملاء الصوتي العربي لويندوز · مجانًا على MICROSOFT STORE" : "ARABIC-FIRST AI VOICE DICTATION FOR WINDOWS"}
        </p>
        <h1>
          {ar ? "تحدث بعربيتك." : "Speak in Arabic."}
          <br />
          <em>{ar ? "واكتب بلا أخطاء." : "Write effortlessly."}</em>
        </h1>
        <p className="flow-hero-copy">
          {ar
            ? "حوّل حديثك بالفصحى أو بلهجتك اليومية — حتى عند مزج الإنجليزية — إلى نصوص احترافية فورية داخل كل تطبيقات Windows 10 و Windows 11."
            : "Turn natural Modern Standard Arabic, regional dialects, and Arabic-English code-switching into clear, punctuated writing inside every Windows app."}
        </p>
        <div className="flow-seo-cta-row">
          <WindowsDownloadButton ar={ar} />
          <FlowButton href="/compare/wispr-flow" light={false}>
            {ar ? "قارن مع Wispr Flow" : "Compare with Wispr Flow"}
          </FlowButton>
        </div>
        <div style={{ marginTop: 28 }}>
          <VoiceCapsule ar={ar} />
        </div>
      </section>

      <section className="flow-wrap flow-seo-section">
        <div className="flow-section-top">
          <div>
            <p className="flow-eyebrow">{ar ? "مبني للعربية من الأساس" : "BUILT FOR REAL ARABIC WORKFLOWS"}</p>
            <h2>
              {ar ? "يفهم لهجتك." : "Understands dialects."}
              <br />
              <em>{ar ? "ويصيغ رسالتك." : "Polishes your prose."}</em>
            </h2>
          </div>
          <p>
            {ar
              ? "أدوات الإملاء التقليدية تتعثر عند اللهجات أو المصطلحات الإنجليزية. هيرزيكسا فلو مصمم للغة العمل العربية المعاصرة."
              : "Generic speech-to-text tools struggle with regional dialects and mixed technical vocabulary. HIRZEXA Flow is tuned for how bilingual professionals actually speak."}
          </p>
        </div>
        <div className="flow-seo-grid flow-seo-grid-2">
          {dialects.map(([title, desc]) => (
            <article key={title} className="flow-seo-card">
              <div className="flow-seo-icon">
                <Globe size={20} />
              </div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="flow-seo-dark" data-flow-dark>
        <div className="flow-wrap">
          <p className="flow-eyebrow">{ar ? "من الكلام الطبيعي إلى نص جاهز للإرسال" : "SPOKEN INPUT TO POLISHED WRITING"}</p>
          <h2>
            {ar ? "شاهد الفرق" : "See how natural speech"}
            <br />
            <em>{ar ? "في ثانية واحدة." : "becomes clean text."}</em>
          </h2>
          <div className="flow-seo-example-grid">
            {examples.map((ex) => (
              <article key={ex.tag} className="flow-seo-example-card">
                <span className="flow-seo-badge">{ex.tag}</span>
                <div className="flow-seo-before">
                  <small>{ar ? "ما تقوله بصوتك" : "What you say"}</small>
                  <p>{ex.spoken}</p>
                </div>
                <div className="flow-seo-after">
                  <small>{ar ? "ما يكتبه HIRZEXA Flow" : "What HIRZEXA Flow writes"}</small>
                  <p>{ex.written}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="flow-seo-apps-strip">
            <span>{ar ? "يعمل داخل كل تطبيقاتك على Windows:" : "Works directly inside your Windows apps:"}</span>
            <div>
              {apps.map((app) => (
                <span key={app} className="flow-seo-app-pill">
                  {app}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <SeoFaqSection
        ar={ar}
        heading={ar ? "أسئلة شائعة عن الإملاء الصوتي العربي." : "Arabic voice dictation FAQs."}
        items={faqs}
      />

      <Campaign ar={ar} />
    </main>
  );
}

export function WindowsAiDictationPage({ ar }: { ar: boolean }) {
  const features = ar
    ? [
        {
          icon: Zap,
          title: "اختصار واحد في أي تطبيق على Windows",
          body: "اضغط اختصار لوحة المفاتيح وتحدث مباشرة داخل البريد، المتصفح، Slack، Notion، أو محرر الأكواد — ليظهر النص فورًا في مكان المؤشر.",
        },
        {
          icon: Sparkles,
          title: "تحرير ذكي وتنظيف تلقائي للكلام",
          body: "يحذف كلمات التردد والتكرار، يضيف علامات الترقيم والفواصل، ويضبط الأسلوب تلقائيًا ليناسب رسائل العمل أو التوثيق.",
        },
        {
          icon: NotebookPen,
          title: "تدوين اجتماعات مدمج (AI Notetaker)",
          body: "سجّل ملاحظات اجتماعاتك على Windows واحصل على ملخص منظم وقرارات ومهام قابلة للبحث والمشاركة.",
        },
        {
          icon: Laptop,
          title: "تطبيق رسمي على Microsoft Store",
          body: "متوافق مع Windows 10 و Windows 11 (64-bit)، موقّع رقميًا ومثبّت خلال ثوانٍ مباشرة من متجر مايكروسوفت الرسمي.",
        },
      ]
    : [
        {
          icon: Zap,
          title: "One Hotkey Across Every Windows App",
          body: "Trigger dictation from any window — Gmail, Outlook, Slack, Notion, Word, WhatsApp, or VS Code — and insert clean text directly at your cursor.",
        },
        {
          icon: Sparkles,
          title: "Intelligent Cleanup, Not Raw Transcripts",
          body: "Automatically removes filler words, fixes punctuation and formatting, and preserves technical names, acronyms, and personal vocabulary.",
        },
        {
          icon: NotebookPen,
          title: "Built-In AI Meeting Notetaker",
          body: "Capture meetings directly on Windows and turn long discussions into structured summaries, clear decisions, and follow-up action items.",
        },
        {
          icon: Laptop,
          title: "Verified Microsoft Store Experience",
          body: "Engineered for Windows 10 & Windows 11 (64-bit) with one-click installation and automatic updates directly via the Microsoft Store.",
        },
      ];

  const steps = ar
    ? [
        ["01", "التثبيت من Microsoft Store", "اضغط تنزيل لويندوز لفتح صفحة HirzexaFlow الرسمية على Microsoft Store والتثبيت خلال ثوانٍ."],
        ["02", "اضغط الاختصار وتحدث بطبيعتك", "ضع المؤشر في أي حقل كتابة على جهازك وتحدث بالعربية أو الإنجليزية أو كليهما معًا."],
        ["03", "احصل على نص احترافي فورًا", "يقوم هيرزيكسا فلو بصياغة كلامك بدقة وإدراجه مباشرة — أو تلخيص اجتماعك بالكامل في تبويب Notetaker."],
      ]
    : [
        ["01", "Install from Microsoft Store", "Click Download for Windows to install the signed HirzexaFlow app directly from the Microsoft Store in seconds."],
        ["02", "Press Your Hotkey & Speak", "Focus any text box on Windows 10 or 11 and speak naturally in English, Arabic, or mixed bilingual speech."],
        ["03", "Watch Clean Writing Appear", "HIRZEXA Flow refines structure, punctuation, and tone automatically — or summarizes your entire meeting in Notetaker."],
      ];

  const faqs: FaqItem[] = ar
    ? [
        {
          q: "هل يعمل هيرزيكسا فلو على Windows 10 و Windows 11؟",
          a: "نعم، التطبيق يدعم Windows 10 و Windows 11 (بنية 64-bit) بالكامل ومتوفر رسميًا على Microsoft Store.",
        },
        {
          q: "ما الفرق بينه وبين ميزة الكتابة الصوتية المدمجة في Windows (Win+H)؟",
          a: "ميزة Win+H تنسخ الكلام حرفيًا وتكثر فيها أخطاء الترقيم واللهجات، بينما هيرزيكسا فلو يعيد صياغة النص بالذكاء الاصطناعي ويزيل التردد ويدعم اللهجات والمزج مع الإنجليزية ويضيف تدوين الاجتماعات.",
        },
        {
          q: "هل أحتاج بطاقة بنكية للبدء؟",
          a: "لا. يمكنك تنزيل التطبيق مجانًا من Microsoft Store والبدء فورًا بدون بطاقة بنكية.",
        },
      ]
    : [
        {
          q: "Does HIRZEXA Flow work on both Windows 10 and Windows 11?",
          a: "Yes. HIRZEXA Flow supports 64-bit Windows 10 and Windows 11 and installs cleanly through the official Microsoft Store.",
        },
        {
          q: "How is HIRZEXA Flow better than built-in Windows Voice Typing (Win+H)?",
          a: "Unlike literal speech-to-text, HIRZEXA Flow cleans up filler words, applies intelligent punctuation and formatting, handles multilingual Arabic-English switching, and includes an AI Meeting Notetaker.",
        },
        {
          q: "Can I try HIRZEXA Flow on Windows for free?",
          a: "Yes. Download HIRZEXA Flow free from the Microsoft Store and start dictating right away with no credit card required.",
        },
      ];

  return (
    <main id="flow-main" className="flow-page">
      <SeoStructuredData
        path="/windows-ai-dictation"
        pageTitle={ar ? "الإملاء الصوتي بالذكاء الاصطناعي لويندوز 10 و 11" : "AI Voice Dictation for Windows 10 & 11"}
        faqs={faqs}
      />

      <section className="flow-hero flow-short-hero">
        <p className="flow-eyebrow">
          {ar ? "تطبيق الإملاء الصوتي بالذكاء الاصطناعي لـ WINDOWS 10 و 11" : "AI VOICE DICTATION FOR WINDOWS 10 & 11"}
        </p>
        <h1>
          {ar ? "اكتب بسرعة صوتك" : "Write at the speed of thought"}
          <br />
          <em>{ar ? "على Windows." : "on Windows."}</em>
        </h1>
        <p className="flow-hero-copy">
          {ar
            ? "حوّل صوتك إلى نصوص واضحة ومنسّقة داخل كل تطبيقات Windows، مع تدوين اجتماعات ذكي وتثبيت فوري عبر Microsoft Store."
            : "System-wide AI voice dictation and meeting notes built natively for Windows 10 & 11. Free to download from the official Microsoft Store."}
        </p>
        <div className="flow-seo-cta-row">
          <WindowsDownloadButton ar={ar} />
          <Link href="/arabic-voice-dictation" className="flow-text-link" style={{ marginTop: 0 }}>
            {ar ? "اكتشف دعم العربية واللهجات ←" : "Explore Arabic & multilingual support →"}
          </Link>
        </div>
      </section>

      <section className="flow-wrap flow-seo-section">
        <div className="flow-seo-grid flow-seo-grid-2">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <article key={feat.title} className="flow-seo-card">
                <div className="flow-seo-icon">
                  <Icon size={22} />
                </div>
                <h3>{feat.title}</h3>
                <p>{feat.body}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="flow-wrap flow-seo-section">
        <div className="flow-section-top">
          <div>
            <p className="flow-eyebrow">{ar ? "البدء في أقل من دقيقة" : "GET STARTED IN UNDER A MINUTE"}</p>
            <h2>
              {ar ? "ثلاث خطوات" : "Three steps"}
              <br />
              <em>{ar ? "للعمل بصوتك." : "to effortless writing."}</em>
            </h2>
          </div>
          <Mic size={36} style={{ opacity: 0.35, flexShrink: 0 }} />
        </div>
        <div className="flow-seo-grid">
          {steps.map(([num, title, desc]) => (
            <article key={num} className="flow-seo-card">
              <span className="flow-seo-step-num">{num}</span>
              <h3>{title}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
      </section>

      <SeoFaqSection
        ar={ar}
        heading={ar ? "أسئلة شائعة عن النسخة الخاصة بـ Windows." : "Windows AI dictation FAQs."}
        items={faqs}
      />

      <Campaign ar={ar} />
    </main>
  );
}
