import Link from "next/link";
import {
  Check,
  Code2,
  Cpu,
  Globe,
  Laptop,
  Languages,
  Link2,
  Lock,
  Mic,
  NotebookPen,
  ShieldCheck,
  Sparkles,
  Terminal,
  Zap,
} from "lucide-react";
import { canonicalUrlFor } from "@/lib/flow-metadata";
import { ConnectorsMarquee } from "./connectors-marquee";
import { Campaign, FlowButton, VoiceCapsule, WindowsDownloadButton } from "./primitives";
import { VibeCodingMcpStage } from "./scenario-animations";
import { FlowSpotlightClip } from "./flow-film-showcase";

interface FaqItem {
  q: string;
  a: string;
}

function SeoStructuredData({
  path,
  ar,
  pageTitle,
  faqs,
}: {
  path: string;
  ar: boolean;
  pageTitle: string;
  faqs: FaqItem[];
}) {
  const pageUrl = canonicalUrlFor(path, ar);
  const homeUrl = canonicalUrlFor("/", ar);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: ar ? "هيرزيكسا فلو" : "HIRZEXA Flow", item: homeUrl },
          { "@type": "ListItem", position: 2, name: pageTitle, item: pageUrl },
        ],
      },
      {
        "@type": "FAQPage",
        inLanguage: ar ? "ar" : "en",
        url: pageUrl,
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
  const loc = (href: string) => (ar ? `/ar${href}` : href);
  const rows: Array<{
    feature: string;
    hirzexa: string;
    wispr: string;
  }> = ar
    ? [
        {
          feature: "سرعة التقاط الصوت واختصارات التشغيل",
          hirzexa: "فتح محلي فوري للميكروفون عبر Ctrl + Win أو مفتاح واحد (Right Ctrl / Left Ctrl / Right Alt) مع وضع Hands-Free بضغط Space",
          wispr: "إملاء فوري باختصارات سطح المكتب",
        },
        {
          feature: "العربية واللهجات (سعودي، مصري، شامي، يمني، فصحى)",
          hirzexa: "مصمم للعربية واللهجات و100+ لغة مع التبديل التلقائي بين العربية والإنجليزية في نفس الجملة",
          wispr: "تركيز أساسي على الإنجليزية مع دعم محدود للهجات العربية والتبديل التقني",
        },
        {
          feature: "تدوين الاجتماعات بدون بوت (Bot-Free AI Notetaker)",
          hirzexa: "مدمج داخل نفس التطبيق: نصوص + ملخصات + قرارات + مهام + Ask AI بالتوقيت الزمني + استيراد PDF/DOCX",
          wispr: "يركز على الإملاء الصوتي بدون نظام تدوين اجتماعات مدمج كامل",
        },
        {
          feature: "التكاملات و Vibe Coding و Knowledge MCP",
          hirzexa: "8 تكاملات (Google Calendar/Outlook/Teams/OneDrive/Notion/Slack/Jira/GitHub/Zoom) + Vibe Coding (@file) + Knowledge MCP لـ ChatGPT وClaude وCursor",
          wispr: "تخصيص نصي بدون Knowledge MCP أو تصدير اجتماعات إلى Notion/Jira/Slack",
        },
        {
          feature: "خصوصية نصوص الإملاء",
          hirzexa: "يُرسل صوتك عبر اتصال مشفر إلى خادم HIRZEXA وGoogle Gemini لتحويله إلى نص وترتيبه. لا نحفظ صوت الإملاء ولا نصه في قاعدة بياناتنا، بل بيانات الاستخدام فقط، مثل المدة وعدد الكلمات. وسجل الإملاء اختياري، ويُحفظ مشفرًا على جهازك",
          wispr: "سحابي مع خيارات خصوصية منفصلة",
        },
        {
          feature: "السعر والتوزيع على Windows",
          hirzexa: "باقة Free أسبوعية للبدء · باقة Pro (10 أضعاف Free) وTeam بأسعار Polar المباشرة مع تجربة 7 أيام · تطبيق رسمي على Microsoft Store",
          wispr: "اشتراك Pro أعلى سعرًا (~12$-15$/شهر) ومثبّت مستقل خارج متجر مايكروسوفت",
        },
        {
          feature: "تغطية المنصات الحالية",
          hirzexa: "متاح اليوم على Windows (عبر Microsoft Store) · Android في الاختبار المغلق · macOS وiOS ضمن الخارطة",
          wispr: "متاح على macOS وWindows وiOS",
        },
      ]
    : [
        {
          feature: "Mic Response Speed & Shortcuts",
          hirzexa: "Instant local WASAPI mic capture via Hold-to-Talk (Ctrl+Win or single-key Right Ctrl / Left Ctrl / Right Alt) + Space Hands-Free",
          wispr: "Fast desktop push-to-talk dictation",
        },
        {
          feature: "Arabic, Regional Dialects & Bilingual Code-Switching",
          hirzexa: "Arabic-first architecture built for MSA, Gulf/Saudi, Egyptian, Levantine, Yemeni, 100+ languages & seamless Arabic-English mixed speech",
          wispr: "Primarily optimized for monolingual English workflows",
        },
        {
          feature: "Built-In Bot-Free AI Meeting Notetaker",
          hirzexa: "Included natively: Zoom/Meet/Teams capture with zero bots, summaries, decisions, action items, timestamped Ask AI & PDF/DOCX imports",
          wispr: "Focused on dictation rather than a full built-in meeting workspace",
        },
        {
          feature: "Workspace Connectors, Vibe Coding & Knowledge MCP",
          hirzexa: "8 calendar & workspace connectors + @file Vibe Coding + read-only OAuth 2.1 Knowledge MCP for ChatGPT, Claude & Cursor",
          wispr: "Focused on text insertion without Knowledge MCP or Notion/Jira/Slack meeting exports",
        },
        {
          feature: "Dictation Privacy Posture",
          hirzexa: "Your voice is sent over an encrypted connection to HIRZEXA's server and Google Gemini to be turned into clean text. We do not store dictation audio or text in our database, only usage data such as duration and word count. Dictation history is optional and stays encrypted on your PC",
          wispr: "Cloud-centric sync with separate privacy toggles",
        },
        {
          feature: "Pricing & Windows Distribution",
          hirzexa: "Free weekly starter tier · Pro (10x Free) & Team with live Polar pricing (7-day Team trial) · Official Microsoft Store app",
          wispr: "Higher Pro pricing (~$12–$15/mo) and standalone web installer",
        },
        {
          feature: "Platform Availability (Transparent Roadmap)",
          hirzexa: "Available now on Windows (via Microsoft Store); Android in closed testing; macOS & iOS planned",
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
        ar={ar}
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
          <FlowButton href={loc("/notetaker")} secondary>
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
        ar={ar}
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
          <FlowButton href={ar ? "/ar/compare/wispr-flow" : "/compare/wispr-flow"} secondary>
            {ar ? "قارن مع Wispr Flow" : "Compare with Wispr Flow"}
          </FlowButton>
        </div>
        {ar ? (
          <p className="flow-platform-note" style={{ marginTop: 18 }}>
            دليل خطوة بخطوة:{" "}
            <Link href="/ar/guides/voice-typing-word-arabic-dialects" className="flow-text-link" style={{ marginTop: 0 }}>
              الكتابة بالصوت في الوورد بالعربي
            </Link>
          </p>
        ) : null}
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
        ar={ar}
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

export function ArabicMeetingNotetakerPage({ ar }: { ar: boolean }) {
  const loc = (href: string) => (ar ? `/ar${href}` : href);

  const pillars = ar
    ? [
        {
          icon: ShieldCheck,
          title: "بدون أي بوت محرج داخل الاجتماع",
          body: "عكس Fireflies وOtter وRead.ai التي تُدخل حسابًا آليًا يظهر أمام عملائك ومديريك، يلتقط HIRZEXA Flow صوت الميكروفون والنظام محليًا على Windows (بموافقة المشاركين) بهدوء تام مع Zoom وGoogle Meet وMicrosoft Teams.",
        },
        {
          icon: Languages,
          title: "يفهم الفصحى واللهجات والمزج مع الإنجليزية",
          body: "مُدرَّب عمليًا لبيئة العمل العربية: يفهم اللهجة السعودية والخليجية والمصرية والشامية واليمنية والفصحى حتى عند خلط مصطلحات إنجليزية مثل SLA وRoadmap وSprint وDeployment في نفس الجملة.",
        },
        {
          icon: Sparkles,
          title: "ملخصات تنفيذية، قرارات، مهام و Ask AI بالتوقيت",
          body: "بعد انتهاء الاجتماع (حتى ساعتين في Pro وTeam)، يحوّل النقاش تلقائيًا إلى ملخص منظم، قائمة قرارات، ومهام بأصحابها، مع Ask AI يجاوبك مباشرةً مع رابط التوقيت الزمني (Timestamp) في التسجيل.",
        },
        {
          icon: Link2,
          title: "تصدير بضغطة زر إلى أدوات عملك + Knowledge MCP",
          body: "اربط تقويمك وصدّر ملخصات الاجتماعات والمهام مباشرة إلى Notion وSlack وJira وGitHub وOneDrive، أو اربط أرشيف اجتماعاتك بأمان مع ChatGPT وClaude وCursor عبر Knowledge MCP.",
        },
      ]
    : [
        {
          icon: ShieldCheck,
          title: "100% Bot-Free Across Zoom, Google Meet & Teams",
          body: "Unlike Fireflies, Otter, or Read.ai that invite an intrusive third-party bot into client calls, HIRZEXA Flow captures microphone and OS system audio natively on Windows (with participant consent) across every meeting platform.",
        },
        {
          icon: Languages,
          title: "Built for Arabic Dialects + English Code-Switching",
          body: "Understands Modern Standard Arabic, Saudi/Gulf, Egyptian, Levantine, and Yemeni dialects alongside 100+ languages — accurately preserving English technical and business terms spoken mid-sentence.",
        },
        {
          icon: Sparkles,
          title: "Executive Summaries, Decisions, Tasks & Timestamped Ask AI",
          body: "Turns up to 2-hour discussions into structured summaries, clear decisions, and assigned action items — plus speaker naming, overlapping meeting resolution, and Ask AI with clickable timestamp citations.",
        },
        {
          icon: Link2,
          title: "8 Workspace Connectors, PDF Imports & Knowledge MCP",
          body: "Import PDF, DOCX, MD, and TXT documents, export notes in 1 click to Notion, Slack, Jira, GitHub & OneDrive, or connect your meeting memory to ChatGPT, Claude & Cursor via read-only OAuth 2.1 MCP.",
        },
      ];

  const examples = ar
    ? [
        {
          tag: "اجتماع Zoom عربي + مصطلحات إنجليزية ← محضر اجتماع جاهز",
          spoken: "«شباب يعطيكم العافية، خلونا نعتمد الـ Launch حق النسخة الجديدة يوم الأحد الساعة ١٠ الصباح، وأحمد يراجع الـ API security checklist قبل الخميس ونرسل التحديث للعميل في Slack.»",
          written: "القرار: اعتماد إطلاق الإصدار الجديد يوم الأحد الساعة 10:00 صباحًا.\nالمهمة (أحمد): مراجعة قائمة التحقق الأمني للـ API قبل يوم الخميس.\nالمتابعة: إرسال تحديث الإطلاق إلى قناة العميل في Slack فور اكتمال المراجعة.",
        },
        {
          tag: "سؤال عبر Ask AI بعد أسبوعين ← إجابة موثّقة بالتوقيت",
          spoken: "سؤالك: «ما هو الموعد النهائي الذي اتفقنا عليه مع العميل لتسليم لوحة التقارير؟»",
          written: "الإجابة [00:18:42]: تم الاتفاق مع العميل على تسليم النسخة الأولية من لوحة التقارير يوم الثلاثاء القادم، مع مراجعة نهائية قبل اعتماد الفاتورة.",
        },
      ]
    : [
        {
          tag: "BILINGUAL ARABIC-ENGLISH ZOOM CALL → STRUCTURED MINUTES",
          spoken: "“Team, let’s lock the new release launch for Sunday at 10 AM — Ahmed will verify the API security checklist before Thursday and post the update in the client Slack channel.”",
          written: "Decision: Launch new release Sunday at 10:00 AM.\nAction Item (Ahmed): Complete API security checklist before Thursday.\nFollow-up: Share launch status in the client Slack channel once verified.",
        },
        {
          tag: "ASK AI TWO WEEKS LATER → TIMESTAMP-CITED ANSWER",
          spoken: "Your question: “What deadline did we agree on with the client for the analytics dashboard?”",
          written: "Answer [00:18:42]: The team agreed to deliver the initial analytics dashboard on Tuesday, followed by a final sign-off review prior to invoicing.",
        },
      ];

  const platforms = [
    "Zoom",
    "Google Meet",
    "Microsoft Teams",
    "Cisco Webex",
    "Slack Huddles",
    "Discord",
    "WhatsApp Calls",
    "In-Person Meetings",
    "Notion Export",
    "Jira & GitHub Tasks",
  ];

  const faqs: FaqItem[] = ar
    ? [
        {
          q: "ما هو أفضل محرر ومُدوّن لقاءات واجتماعات أونلاين عربي بدون بوت؟",
          a: "يُعد هيرزيكسا فلو (HIRZEXA Flow) الخيار الأقوى للفرق والمحترفين العرب على Windows؛ لأنه يفرّغ ويلخّص اجتماعات Zoom وGoogle Meet وMicrosoft Teams بالعربية الفصحى واللهجات (السعودي والمصري والشامي واليمني) دون دخول أي بوت للمكالمة، مع Ask AI بالتوقيت الزمني وتصدير مباشر إلى Notion وSlack وJira وGitHub.",
        },
        {
          q: "هل يعمل هيرزيكسا فلو مع اجتماعات Zoom وGoogle Meet وMicrosoft Teams؟",
          a: "نعم، يعمل مع جميع منصات الاجتماعات أونلاين وكذلك الاجتماعات الحضورية عبر التقاط صوت الميكروفون وصوت النظام محليًا على Windows 10 و11 (بعد الحصول على موافقة المشاركين).",
        },
        {
          q: "هل يفهم اللهجات العربية إذا كان الاجتماع يخلط بين العربي والإنجليزي؟",
          a: "نعم بدقة عالية. صُمّم هيرزيكسا فلو خصيصًا للتعامل مع اللهجة السعودية والخليجية والمصرية والشامية واليمنية والفصحى والمزج الطبيعي مع المصطلحات الإنجليزية داخل نفس الجملة.",
        },
        {
          q: "هل يمكنني تلخيص ملفات PDF أو مستندات الاجتماعات السابقة أيضًا؟",
          a: "نعم. يدعم التطبيق استيراد ملفات PDF وDOCX وMarkdown وTXT ضمن رصيدك الأسبوعي (PDF حتى 20 صفحة في Free وحتى 120 صفحة في باقتي Pro وTeam) لتلخيصها والبحث فيها عبر Ask AI.",
        },
        {
          q: "هل توجد باقة مجانية لتجربة تدوين الاجتماعات بالعربي؟",
          a: "نعم! يمكنك تنزيل HIRZEXA Flow مجانًا من Microsoft Store دون بطاقة بنكية والبدء برصيد أسبوعي يتجدد كل اثنين الساعة 09:00 (+ تجربة Knowledge MCP لمدة 7 أيام)، أو الترقية إلى Pro لاستخدام أكبر بـ 10 أضعاف أو تجربة Team المجانية لمدة 7 أيام (حتى 5 مقاعد).",
        },
      ]
    : [
        {
          q: "What is the best Arabic AI meeting notetaker without a bot?",
          a: "HIRZEXA Flow is built Arabic-first for Windows 10 & 11, capturing Zoom, Google Meet, Microsoft Teams, and in-person meetings natively without inviting a bot — delivering MSA & regional dialect transcripts, executive summaries, decisions, action items, timestamped Ask AI, and 1-click exports.",
        },
        {
          q: "Does HIRZEXA Flow work with Zoom, Google Meet, and Microsoft Teams?",
          a: "Yes. Because it captures microphone and system audio at the Windows OS level (with participant consent), it works reliably with Zoom, Google Meet, Microsoft Teams, Webex, Slack Huddles, and in-person meetings.",
        },
        {
          q: "How accurately does it handle Gulf, Egyptian, Levantine, and mixed Arabic-English calls?",
          a: "HIRZEXA Flow is tuned specifically for real regional Arabic business conversations — accurately handling Saudi/Gulf, Egyptian, Levantine, Yemeni, MSA, and bilingual English technical terms in the same sentence.",
        },
        {
          q: "Can I ask questions across my past meetings or import PDFs?",
          a: "Yes. Ask AI searches across your meeting notes with timestamped citations, and you can import PDF, DOCX, Markdown, and TXT files within your weekly usage (up to 20-page PDFs on Free; up to 120-page PDFs on Pro and Team).",
        },
        {
          q: "How much does it cost to start?",
          a: "Start free on the Microsoft Store with no credit card required (shared weekly usage resetting Monday 09:00, plus a 7-day MCP trial). Upgrade anytime to Pro (10x more weekly usage) or try Team free for 7 days (up to 5 seats).",
        },
      ];

  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: ar
      ? "كيف تفرّغ وتلخّص اجتماعاتك أونلاين بالعربي بدون بوت باستخدام HIRZEXA Flow"
      : "How to transcribe and summarize Arabic online meetings without a bot using HIRZEXA Flow",
    step: (ar
      ? [
          ["تثبيت HIRZEXA Flow من Microsoft Store", "حمّل التطبيق مجانًا على Windows 10 أو 11 خلال ثوانٍ دون بطاقة بنكية."],
          ["بدء تدوين الاجتماع بدون بوت", "بعد موافقة المشاركين، افتح تبويب Notetaker واضغط بدء التسجيل أثناء مكالمة Zoom أو Google Meet أو Teams."],
          ["استلام الملخص والقرارات والمهام", "أوقف التسجيل ليولّد فلو النص المفرّغ، الملخص التنفيذي، القرارات، المهام، وإمكانية Ask AI بالتوقيت الزمني."],
          ["التصدير إلى أدوات عملك أو ChatGPT/Claude", "صدّر الملاحظات بضغطة زر إلى Notion أو Slack أو Jira أو GitHub أو اربطها عبر Knowledge MCP."],
        ]
      : [
          ["Install HIRZEXA Flow from Microsoft Store", "Download the signed Windows 10/11 app free with no credit card required."],
          ["Start bot-free capture", "With participant consent, open Notetaker and start recording during your Zoom, Google Meet, or Teams call."],
          ["Review structured summaries & Ask AI", "Stop recording to generate transcripts, executive summaries, decisions, action items, and timestamp-cited Ask AI answers."],
          ["Export or connect via MCP", "Export in one click to Notion, Slack, Jira, GitHub, or OneDrive — or query notes from ChatGPT, Claude & Cursor via MCP."],
        ]
    ).map(([name, text], i) => ({ "@type": "HowToStep", position: i + 1, name, text })),
  };

  return (
    <main id="flow-main" className="flow-page">
      <SeoStructuredData
        path="/arabic-meeting-notetaker"
        ar={ar}
        pageTitle={ar ? "أفضل محرر ومُدوّن لقاءات واجتماعات أونلاين عربي" : "Best Arabic AI Meeting Notetaker (Bot-Free)"}
        faqs={faqs}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />

      <section className="flow-hero flow-short-hero">
        <p className="flow-eyebrow">
          {ar
            ? "أفضل محرر ومُدوّن لقاءات واجتماعات أونلاين عربي · بدون بوت"
            : "BEST ARABIC AI MEETING NOTETAKER · BOT-FREE FOR WINDOWS"}
        </p>
        <h1>
          {ar ? "لخّص اجتماعاتك بالعربي." : "Summarize Arabic meetings."}
          <br />
          <em>{ar ? "بدون أي بوت." : "Without a bot."}</em>
        </h1>
        <p className="flow-hero-copy">
          {ar
            ? <>فرّغ ولخّص اجتماعات <bdi>Zoom</bdi> و <bdi>Google Meet</bdi> و <bdi>Microsoft Teams</bdi> بالفصحى واللهجات (السعودي، المصري، الشامي، اليمني) والمزج بالإنجليزية — مع قرارات ومهام و <bdi>Ask AI</bdi> بالتوقيت الزمني وتصدير مباشر إلى <bdi>Notion</bdi> و <bdi>Slack</bdi> و <bdi>Jira</bdi> و <bdi>GitHub</bdi>.</>
            : "Transcribe and summarize Zoom, Google Meet, and Microsoft Teams calls in Modern Standard Arabic, regional dialects, and English — with decisions, action items, timestamped Ask AI, and zero awkward bots."}
        </p>
        <div className="flow-seo-cta-row">
          <WindowsDownloadButton ar={ar} />
          <FlowButton href={loc("/compare/ai-meeting-notetakers")} secondary>
            {ar ? <>قارن ضد <bdi>Fireflies</bdi> و <bdi>Otter</bdi> و <bdi>Read.ai</bdi></> : "Compare vs Fireflies, Otter & Read.ai"}
          </FlowButton>
        </div>
        <p className="flow-platform-note">
          {ar
            ? "متاح مجانًا على Microsoft Store · Pro (10 أضعاف استخدام Free) · تجربة Team مجانية 7 أيام"
            : "Free on Microsoft Store · Pro (10x more weekly usage) · 7-day free Team trial"}
        </p>
        <ConnectorsMarquee ar={ar} compact />
      </section>

      <section className="flow-wrap flow-seo-section">
        <div className="flow-section-top">
          <div>
            <p className="flow-eyebrow">{ar ? "مصمم لاجتماعات العالم العربي" : "ENGINEERED FOR ARABIC & BILINGUAL MEETINGS"}</p>
            <h2>
              {ar ? "خصوصية أعلى." : "Higher privacy."}
              <br />
              <em>{ar ? "ودقة تفهم لهجتك." : "True dialect accuracy."}</em>
            </h2>
          </div>
          <p>
            {ar
              ? "أدوات التلخيص الأجنبية تدخل بوتًا محرجًا في اجتماعاتك وتشوّه الكلام العربي المختلط بالإنجليزية. هيرزيكسا فلو يحل المشكلتين معًا."
              : "English-only meeting bots disrupt client trust and mangle bilingual Arabic speech. HIRZEXA Flow solves both natively on Windows."}
          </p>
        </div>
        <div className="flow-seo-grid flow-seo-grid-2">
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

      <section className="flow-seo-dark" data-flow-dark>
        <div className="flow-wrap">
          <p className="flow-eyebrow">{ar ? "من نقاش حي إلى محضر اجتماع تنفيذي" : "FROM LIVE DISCUSSION TO EXECUTIVE MINUTES"}</p>
          <h2>
            {ar ? "شاهد كيف يحوّل فلو" : "See how Flow turns"}
            <br />
            <em>{ar ? "اجتماعك إلى قرارات." : "meetings into clarity."}</em>
          </h2>
          <div className="flow-seo-example-grid">
            {examples.map((ex) => (
              <article key={ex.tag} className="flow-seo-example-card">
                <span className="flow-seo-badge">{ex.tag}</span>
                <div className="flow-seo-before">
                  <small>{ar ? "المدخلات" : "Input"}</small>
                  <p>{ex.spoken}</p>
                </div>
                <div className="flow-seo-after">
                  <small>{ar ? "مخرجات HIRZEXA Flow" : "HIRZEXA Flow Output"}</small>
                  <p style={{ whiteSpace: "pre-line" }}>{ex.written}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="flow-seo-apps-strip">
            <span>{ar ? "يعمل مع جميع منصات الاجتماعات وأدوات عملك:" : "Works across every meeting platform and workspace tool:"}</span>
            <div>
              {platforms.map((app) => (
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
        heading={ar ? "أسئلة شائعة حول تفريغ وتلخيص الاجتماعات بالعربي." : "Arabic AI meeting notetaker FAQs."}
        items={faqs}
      />

      <Campaign ar={ar} />
    </main>
  );
}

export function CompareMeetingNotetakersPage({ ar }: { ar: boolean }) {
  const loc = (href: string) => (ar ? `/ar${href}` : href);

  const rows: Array<{
    feature: string;
    hirzexa: string;
    fireflies: string;
    otter: string;
    granola: string;
  }> = ar
    ? [
        {
          feature: "العربية واللهجات + المزج بالإنجليزية",
          hirzexa: "مصمم للعربية واللهجات (سعودي، مصري، شامي، يمني، فصحى) + 100 لغة ومزج تقني سلس",
          fireflies: "دعم عام للعربية لكنه يضعف مع اللهجات والمزج السريع بالإنجليزية",
          otter: "تركيز أساسي على الإنجليزية فقط (ضعيف جدًا أو غير داعم للعربية)",
          granola: "مصمم أساسًا للاجتماعات الإنجليزية",
        },
        {
          feature: "تسجيل بدون بوت داخل المكالمة",
          hirzexa: "نعم — بدون بوت 100% (التقاط صوت النظام والميكروفون على Windows)",
          fireflies: "لا افتراضيًا — يُدخل بوت Fireflies Notetaker أمام المشاركين",
          otter: "لا افتراضيًا — يُدخل OtterPilot Bot في Zoom وMeet وTeams",
          granola: "نعم — بدون بوت (لكن تركيزه الأساسي على macOS)",
        },
        {
          feature: "إملاء صوتي فوري و Vibe Coding مدمج",
          hirzexa: "مدمج بالكامل في نفس التطبيق (Ctrl+Win / Right Ctrl + @file في Cursor وVS Code)",
          fireflies: "غير متوفر",
          otter: "غير متوفر",
          granola: "غير متوفر",
        },
        {
          feature: "Ask AI بالتوقيت الزمني + استيراد PDF/DOCX",
          hirzexa: "مشمول ضمن الاستخدام الأسبوعي (حتى 120 صفحة PDF في Pro وTeam)",
          fireflies: "متوفر في الباقات المدفوعة الأعلى",
          otter: "Otter AI Chat (للإنجليزية أساسًا)",
          granola: "استفسارات داخل الملاحظات دون استيراد PDF ضخم",
        },
        {
          feature: "ربط الاجتماعات مع ChatGPT وClaude وCursor (MCP)",
          hirzexa: "مدمج عبر HIRZEXA Knowledge MCP (OAuth 2.1 للقراءة فقط + تجربة مجانية 7 أيام)",
          fireflies: "تكاملات ويب محددة (ليست OAuth MCP موحدة للقراءة فقط)",
          otter: "غير متوفر",
          granola: "محدود",
        },
        {
          feature: "التسعير الشفاف (للأفراد والفرق)",
          hirzexa: "Free أسبوعي للبدء · Pro (10 أضعاف Free) وTeam بأسعار Polar المباشرة (تجربة 7 أيام)",
          fireflies: "يبدأ من 10$-19$/مقعد/شهر سنويًا",
          otter: "يبدأ من ~8.33$-20$/مقعد/شهر سنويًا",
          granola: "يبدأ من ~14$-18$/شهر (تركيز macOS)",
        },
      ]
    : [
        {
          feature: "Arabic Dialects & Bilingual Code-Switching",
          hirzexa: "Arabic-first for MSA, Gulf/Saudi, Egyptian, Levantine, Yemeni + 100+ languages & English tech terms",
          fireflies: "Generic Arabic support; struggles with regional dialects and fast code-switching",
          otter: "English-first (no native regional Arabic workflow)",
          granola: "Primarily English-focused",
        },
        {
          feature: "Bot-Free Recording (No Bot Joining Calls)",
          hirzexa: "100% bot-free native Windows audio capture across Zoom, Meet & Teams",
          fireflies: "Bot joins calls by default as a visible participant",
          otter: "OtterPilot bot joins calls by default",
          granola: "Bot-free (primarily macOS-first)",
        },
        {
          feature: "Built-In Instant AI Dictation & Vibe Coding",
          hirzexa: "Included natively in the same app (Ctrl+Win / Right Ctrl + @file IDE coding)",
          fireflies: "Not included",
          otter: "Not included",
          granola: "Not included",
        },
        {
          feature: "Timestamped Ask AI & PDF/DOCX Imports",
          hirzexa: "Included in weekly usage (Ask AI & up to 120-page PDFs on Pro/Team)",
          fireflies: "Higher-tier paid plans",
          otter: "English-centric Otter AI Chat",
          granola: "Note Q&A without large PDF library ingestion",
        },
        {
          feature: "Knowledge MCP for ChatGPT, Claude & Cursor",
          hirzexa: "Built-in read-only OAuth 2.1 Knowledge MCP (7-day free trial included)",
          fireflies: "Standard web integrations",
          otter: "Not available",
          granola: "Limited",
        },
        {
          feature: "Transparent Pricing (Individual & Team)",
          hirzexa: "Free weekly starter · Pro (10x Free) & Team with live Polar pricing (7-day free trial)",
          fireflies: "Typically $10–$19/seat/mo billed annually",
          otter: "Typically $8.33–$20/seat/mo billed annually",
          granola: "Typically $14–$18/mo (macOS-centric)",
        },
      ];

  const faqs: FaqItem[] = ar
    ? [
        {
          q: "ما هو أفضل بديل عربي لـ Fireflies.ai و Otter.ai و Read.ai؟",
          a: "إذا كنت تعمل على Windows وتجري اجتماعات بالعربية أو بلهجة خليجية/مصرية/شامية مختلطة بالإنجليزية ولا تريد دخول بوت محرج للمكالمة، فإن HIRZEXA Flow هو البديل المتكامل؛ كما يمنحك إملاءً صوتيًا فوريًا وKnowledge MCP برصيد أسبوعي شفاف.",
        },
        {
          q: "متى يكون خيار آخر مثل Granola أنسب؟",
          a: "نشاركك الحقيقة بوضوح: إذا كان فريقك يستخدم أجهزة macOS فقط اليوم، فنسخة macOS من هيرزيكسا فلو ما زالت ضمن خارطة الطريق، بينما إصدار Windows 10 و11 متاح ومكتمل اليوم على Microsoft Store.",
        },
        {
          q: "هل أستطيع تصدير ملخصات الاجتماعات من HIRZEXA Flow إلى Notion وSlack وJira؟",
          a: "نعم! يدعم هيرزيكسا فلو 8 تكاملات تشمل Google Calendar وOutlook وTeams وOneDrive وNotion وSlack وJira وGitHub وZoom مع تصدير بضغطة زر.",
        },
      ]
    : [
        {
          q: "What is the best Arabic & Windows alternative to Fireflies.ai, Otter.ai, and Read.ai?",
          a: "HIRZEXA Flow combines bot-free Zoom/Meet/Teams transcription tuned for Arabic dialects and English code-switching, timestamped Ask AI, instant Hold-to-Talk dictation, 8 connectors, and Knowledge MCP — starting free with transparent weekly usage.",
        },
        {
          q: "When might another tool like Granola be a better fit today?",
          a: "We keep comparisons transparent: if your team is exclusively on macOS today, our macOS build is still on the roadmap while our Windows 10 & 11 app is live and mature today on the Microsoft Store.",
        },
        {
          q: "Can I export HIRZEXA Flow meeting notes to Notion, Slack, Jira, and GitHub?",
          a: "Yes. HIRZEXA Flow integrates with 8 calendar and workspace tools (Google Calendar, Outlook, Teams, OneDrive, Notion, Slack, Jira, GitHub & Zoom) plus read-only Knowledge MCP for ChatGPT, Claude, and Cursor.",
        },
      ];

  return (
    <main id="flow-main" className="flow-page">
      <SeoStructuredData
        path="/compare/ai-meeting-notetakers"
        ar={ar}
        pageTitle={ar ? "مقارنة أفضل أدوات تلخيص الاجتماعات بالعربي" : "Best Arabic AI Meeting Notetakers Compared"}
        faqs={faqs}
      />

      <section className="flow-hero flow-short-hero">
        <p className="flow-eyebrow">
          {ar
            ? "مقارنة شفافة · بديل FIREFLIES و OTTER و READ.AI و GRANOLA"
            : "HONEST COMPARISON · FIREFLIES VS OTTER VS GRANOLA VS HIRZEXA FLOW"}
        </p>
        <h1>
          {ar ? "مقارنة أدوات" : "AI Meeting Notetakers"}
          <br />
          <em>{ar ? "تدوين الاجتماعات." : "compared honestly."}</em>
        </h1>
        <p className="flow-hero-copy">
          {ar
            ? "قارن بين HIRZEXA Flow وFireflies.ai وOtter.ai وGranola في دعم العربية واللهجات، التسجيل بدون بوت، الإملاء الصوتي المدمج، Knowledge MCP، والسعر الحقيقي."
            : "Compare HIRZEXA Flow against Fireflies.ai, Otter.ai, and Granola across Arabic dialect accuracy, bot-free privacy, built-in dictation, Knowledge MCP, and transparent pricing."}
        </p>
        <div className="flow-seo-cta-row">
          <WindowsDownloadButton ar={ar} />
          <FlowButton href={loc("/arabic-meeting-notetaker")} secondary>
            {ar ? "دليل محرر الاجتماعات العربي" : "Read Arabic Notetaker Guide"}
          </FlowButton>
        </div>
      </section>

      <section className="flow-plan-comparison flow-wrap" style={{ paddingTop: 20 }}>
        <h2>{ar ? "المقارنة الكاملة وجهًا لوجه." : "Feature-by-feature comparison."}</h2>
        <p>
          {ar
            ? "نظرة عملية وواقعية على الميزات المتاحة اليوم لمساعدتك في اختيار أفضل أداة لتلخيص اجتماعاتك وفريقك."
            : "A practical, no-hype comparison to help you pick the right meeting notetaker for Arabic, bilingual, and Windows teams."}
        </p>
        <div className="flow-table-scroll">
          <table className="flow-seo-compare-table">
            <thead>
              <tr>
                <th>{ar ? "المعيار" : "Capability"}</th>
                <th className="is-highlight">HIRZEXA Flow</th>
                <th>Fireflies.ai</th>
                <th>Otter.ai</th>
                <th>Granola</th>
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
                  <td>{row.fireflies}</td>
                  <td>{row.otter}</td>
                  <td>{row.granola}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <SeoFaqSection
        ar={ar}
        heading={ar ? "أسئلة شائعة قبل اختيار أداة الاجتماعات." : "Frequently asked comparison questions."}
        items={faqs}
      />

      <Campaign ar={ar} />
    </main>
  );
}

export function VibeCodingMcpPage({ ar }: { ar: boolean }) {
  const loc = (href: string) => (ar ? `/ar${href}` : href);

  const cards = ar
    ? [
        {
          icon: Terminal,
          title: "Vibe Coding: اكتب الكود والمطالبات بصوتك في Cursor وVS Code",
          body: "اضغط مع الاستمرار على Right Ctrl أو Ctrl + Win وتحدث بالعربية أو الإنجليزية أو كليهما ليملي عليك فلو مطالبات دقيقة داخل Cursor وVS Code وWindsurf وJetBrains وTerminal فورًا.",
        },
        {
          icon: Code2,
          title: "وعي فوري بملفات المشروع (@file) ورموز الكود",
          body: "يتعرف هيرزيكسا فلو على أسماء ملفاتك ورموز مشروعك ومصطلحاتك الخاصة (حتى 1,000 مصطلح في القاموس الشخصي)، ليحافظ على أسماء الدوال والمتغيرات والمسارات دون أخطاء إملائية.",
        },
        {
          icon: Cpu,
          title: "HIRZEXA Knowledge MCP: ذاكرة اجتماعاتك داخل ChatGPT وClaude وCursor",
          body: "اربط https://mcp.hirzexa.com/mcp مباشرة بـ ChatGPT أو Claude أو Cursor عبر OAuth 2.1 PKCE لتسأل مساعدك البرمجي عن قرارات العميل أو متطلبات السبرنت من آخر اجتماع دون نسخ ولصق.",
        },
        {
          icon: Lock,
          title: "قراءة فقط عبر 7 أدوات مع تحكم وإلغاء فوري",
          body: "يقتصر Knowledge MCP على القراءة فقط وافتراضيًا على الاجتماعات التي تحددها أنت فقط (selected_meetings)، ولا يكشف الصوت الخام أو الرموز أبدًا، مع إلغاء فوري من «الإعدادات ← MCP».",
        },
      ]
    : [
        {
          icon: Terminal,
          title: "Vibe Coding: Dictate Prompts & Specs in Cursor & VS Code",
          body: "Hold Right Ctrl or Ctrl + Win and speak naturally in English, Arabic, or mixed speech inside Cursor, VS Code, Windsurf, JetBrains & Windows Terminal with instant local mic capture.",
        },
        {
          icon: Code2,
          title: "Context-Aware @file Mentions & Live Code Symbols",
          body: "Flow preserves camelCase, snake_case, file paths, @file references, and up to 1,000 personal technical dictionary terms so your engineering prompts land clean on the first pass.",
        },
        {
          icon: Cpu,
          title: "HIRZEXA Knowledge MCP for ChatGPT, Claude & Cursor",
          body: "Connect https://mcp.hirzexa.com/mcp over OAuth 2.1 PKCE so your coding assistant can read authorized meeting summaries, decisions, action items, and timestamped transcripts directly.",
        },
        {
          icon: Lock,
          title: "Strictly Read-Only (7 Tools) & Instant Revocation",
          body: "Defaults to selected meetings only (selected_meetings), never exposes raw audio or credentials, cannot edit or delete meetings, and revokes immediately from Settings → MCP → Manage access.",
        },
      ];

  const workflows = ar
    ? [
        {
          tag: "VIBE CODING داخل CURSOR / VS CODE",
          spoken: "«عدّل ملف @billing_service.py عشان نضيف 7-day trial validation قبل تفعيل checkout في Polar وحدث الـ unit tests»",
          written: "Update @billing_service.py to add 7-day trial validation before initiating Polar checkout, and add corresponding unit tests.",
        },
        {
          tag: "KNOWLEDGE MCP داخل CLAUDE / CHATGPT / CURSOR",
          spoken: "«اقرأ قرارات اجتماع العميل يوم الثلاثاء من HIRZEXA MCP وولّد قائمة مهام Jira ومواصفات الـ API المطلوبة»",
          written: "يستدعي العميل أدوات HIRZEXA MCP المصرح بها (meetings.read / summaries.read / action_items.read) ويولّد مواصفات الـ API ومهام Jira بدقة مع الاستشهاد بالتوقيت الزمني.",
        },
      ]
    : [
        {
          tag: "VIBE CODING IN CURSOR / VS CODE",
          spoken: "“Update @billing_service.py to validate the 7-day Team trial before launching Polar checkout and add unit tests for expired trials.”",
          written: "Update @billing_service.py to validate 7-day Team trial eligibility before starting Polar checkout, and add unit tests covering expired-trial transitions.",
        },
        {
          tag: "KNOWLEDGE MCP IN CLAUDE / CHATGPT / CURSOR",
          spoken: "“Use HIRZEXA MCP to pull Tuesday’s client architecture call decisions and draft the API spec and Jira tickets.”",
          written: "Your AI client invokes authorized read-only HIRZEXA MCP tools (meetings.read, summaries.read, action_items.read) and produces grounded specs & tickets with source timestamps.",
        },
      ];

  const faqs: FaqItem[] = ar
    ? [
        {
          q: "ما هو HIRZEXA Knowledge MCP وهل يعمل مع ChatGPT وClaude وCursor؟",
          a: "نعم. يوفر HIRZEXA Knowledge MCP خادم OAuth 2.1 PKCE للقراءة فقط على العنوان https://mcp.hirzexa.com/mcp يتيح لـ ChatGPT وClaude وCursor وأي عميل MCP متوافق قراءة ملخصات وقرارات ومهام ونصوص اجتماعاتك المصرح بها بأمان.",
        },
        {
          q: "هل أستطيع تجربة Knowledge MCP مجانًا؟",
          a: "نعم! تتضمن الباقة المجانية (Free) تجربة مجانية لمدة 7 أيام لـ Knowledge MCP، بينما توفر باقتا Pro وTeam وصولًا كاملًا ومستمرًا.",
        },
        {
          q: "كيف يعمل Vibe Coding على Windows؟",
          a: "أثناء عملك داخل Cursor أو VS Code أو Windsurf أو JetBrains أو Terminal، اضغط Right Ctrl أو Ctrl + Win وتحدث بطبيعتك. يفهم فلو مصطلحات البرمجة ورموز @file ويدرج النص فورًا في نافذة الدردشة أو المحرر.",
        },
        {
          q: "هل يستطيع مساعد الذكاء الاصطناعي الخارجي تعديل أو حذف اجتماعاتي عبر MCP؟",
          a: "لا أبدًا. HIRZEXA Knowledge MCP مصمم للقراءة فقط عبر 7 أدوات محددة، ويقتصر افتراضيًا على الاجتماعات التي تختار مشاركتها فقط، ويمكنك إلغاء التفويض بضغطة زر في أي لحظة.",
        },
      ]
    : [
        {
          q: "What is HIRZEXA Knowledge MCP and which AI clients work with it?",
          a: "HIRZEXA Knowledge MCP (https://mcp.hirzexa.com/mcp) is an OAuth 2.1 PKCE read-only MCP server that connects your authorized meeting summaries, decisions, action items, and timestamped transcripts to ChatGPT, Claude, Cursor, and any OAuth 2.1 MCP client.",
        },
        {
          q: "Can I try Knowledge MCP on the Free plan?",
          a: "Yes. The Free plan includes a 7-day free trial of Knowledge MCP, while Pro and Team include full ongoing access.",
        },
        {
          q: "Which IDEs and terminals work with Vibe Coding?",
          a: "Vibe Coding works natively on Windows across Cursor, VS Code, Windsurf, JetBrains IDEs, and Windows Terminal — triggered instantly with Right Ctrl or Ctrl + Win.",
        },
        {
          q: "Can ChatGPT or Claude edit or delete my meetings over MCP?",
          a: "Never. HIRZEXA Knowledge MCP is strictly read-only across 7 scoped tools, defaults to selected meetings only, never exposes raw audio, and can be revoked instantaneously from Settings → MCP → Manage access.",
        },
      ];

  return (
    <main id="flow-main" className="flow-page">
      <SeoStructuredData
        path="/vibe-coding-mcp"
        ar={ar}
        pageTitle={ar ? "Vibe Coding بالصوت و HIRZEXA Knowledge MCP" : "Vibe Coding by Voice & HIRZEXA Knowledge MCP"}
        faqs={faqs}
      />

      <section className="flow-hero flow-short-hero">
        <p className="flow-eyebrow">
          {ar ? "للمطورين والفرق التقنية · VIBE CODING + KNOWLEDGE MCP" : "FOR DEVELOPERS & BUILDERS · VIBE CODING + KNOWLEDGE MCP"}
        </p>
        <h1>
          {ar ? "برمج بصوتك." : "Code by voice."}
          <br />
          <em>{ar ? "واربط ذاكرة اجتماعاتك." : "Connect meeting memory."}</em>
        </h1>
        <p className="flow-hero-copy">
          {ar
            ? "اكتب مطالبات البرمجة بصوتك داخل Cursor وVS Code مع @file ورموز المشروع فورًا، واربط ملخصات وقرارات اجتماعاتك مباشرة مع ChatGPT وClaude وCursor عبر Knowledge MCP."
            : "Speak engineering prompts with @file mentions and live code symbols inside Cursor & VS Code instantly, and give ChatGPT, Claude & Cursor read-only access to your meeting decisions via Knowledge MCP."}
        </p>
        <div className="flow-seo-cta-row">
          <WindowsDownloadButton ar={ar} />
          <FlowButton href={loc("/docs/mcp")} secondary>
            {ar ? "دليل إعداد Knowledge MCP" : "Read Knowledge MCP Setup Guide"}
          </FlowButton>
        </div>
        <p className="flow-platform-note">
          {ar
            ? "تجربة مجانية 7 أيام لـ Knowledge MCP في الباقة المجانية · كامل في Pro وTeam · OAuth 2.1 للقراءة فقط"
            : "7-day free Knowledge MCP trial on Free · Full access on Pro & Team · Read-only OAuth 2.1 PKCE"}
        </p>
        <VibeCodingMcpStage ar={ar} />
        <ConnectorsMarquee ar={ar} compact />
      </section>

      <FlowSpotlightClip ar={ar} variant="dev" />

      <section className="flow-wrap flow-seo-section">
        <div className="flow-seo-grid flow-seo-grid-2">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <article key={card.title} className="flow-seo-card">
                <div className="flow-seo-icon">
                  <Icon size={22} />
                </div>
                <h3>{card.title}</h3>
                <p>{card.body}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="flow-seo-dark" data-flow-dark>
        <div className="flow-wrap">
          <p className="flow-eyebrow">{ar ? "أمثلة عملية من يوم المطور" : "REAL DEVELOPER WORKFLOWS"}</p>
          <h2>
            {ar ? "من اجتماع العميل" : "From client call"}
            <br />
            <em>{ar ? "إلى Pull Request جاهز." : "straight to shipped code."}</em>
          </h2>
          <div className="flow-seo-example-grid">
            {workflows.map((ex) => (
              <article key={ex.tag} className="flow-seo-example-card">
                <span className="flow-seo-badge">{ex.tag}</span>
                <div className="flow-seo-before">
                  <small>{ar ? "ما تقوله أو تسأله" : "Prompt / Spoken Input"}</small>
                  <p>{ex.spoken}</p>
                </div>
                <div className="flow-seo-after">
                  <small>{ar ? "النتيجة" : "Outcome"}</small>
                  <p>{ex.written}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="flow-seo-apps-strip">
            <span>{ar ? "يعمل مع أدوات المطورين ومساعدي الذكاء الاصطناعي:" : "Built for modern developer tools & AI clients:"}</span>
            <div>
              {["Cursor", "VS Code", "Windsurf", "JetBrains IDEs", "Windows Terminal", "ChatGPT", "Claude", "GitHub", "Jira", "Notion"].map((app) => (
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
        heading={ar ? "أسئلة شائعة حول Vibe Coding و Knowledge MCP." : "Vibe Coding & Knowledge MCP FAQs."}
        items={faqs}
      />

      <Campaign ar={ar} />
    </main>
  );
}
