import Link from "next/link";
import {
  BookOpen,
  Check,
  FileText,
  Globe,
  GraduationCap,
  Languages,
  ListChecks,
  MessageSquare,
  Mic,
  NotebookPen,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Zap,
} from "lucide-react";
import { canonicalUrlFor } from "@/lib/flow-metadata";
import { ConnectorsMarquee } from "./connectors-marquee";
import { Campaign, FlowButton, WindowsDownloadButton } from "./primitives";
import {
  LecturePdfStage,
  MeetingMinutesStage,
  VoiceToTextStage,
  WhatsAppTranslateStage,
} from "./scenario-animations";
import { FlowSpotlightClip } from "./flow-film-showcase";

interface FaqItem {
  q: string;
  a: string;
}

function LandingStructuredData({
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
          {
            "@type": "ListItem",
            position: 1,
            name: ar ? "هيرزيكسا فلو" : "HIRZEXA Flow",
            item: homeUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: pageTitle,
            item: pageUrl,
          },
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

function LandingFaqSection({
  ar,
  heading,
  items,
}: {
  ar: boolean;
  heading: string;
  items: FaqItem[];
}) {
  return (
    <section className="flow-seo-faq flow-wrap" aria-label={heading}>
      <div className="flow-seo-faq-head">
        <p className="flow-eyebrow">
          {ar ? "أسئلة يبحث عنها المستخدمون يوميًا" : "FREQUENTLY ASKED QUESTIONS"}
        </p>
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

/**
 * 1. /meeting-minutes (and /ar/meeting-minutes)
 * Targets: كتابة محضر اجتماع بالذكاء الاصطناعي · تلخيص اجتماعات زوم وتيمز بالعربي بدون بوت
 */
export function MeetingMinutesPage({ ar }: { ar: boolean }) {
  const loc = (href: string) => (ar ? `/ar${href}` : href);

  const minutesOutput = ar
    ? [
        {
          label: "الملخص التنفيذي",
          body: "اتفق فريق المنتج والمبيعات على إطلاق الحملة الجديدة في الرياض يوم الأحد، وتحديث عرض باقة الفرق مع توضيح سياسة الخصوصية وعدم دخول أي بوت للاجتماعات.",
        },
        {
          label: "القرارات المعتمدة",
          body: "1) اعتماد النسخة النهائية من العرض التجاري قبل الخميس الساعة 3 عصرًا.  2) تفعيل تجربة مجانية لمدة 7 أيام للشركات الشريكة.",
        },
        {
          label: "المهام والمسؤولون (Action Items)",
          body: "خالد: مراجعة العقود وإرسالها للعميل · سارة: نشر ملخص الاجتماع في Notion وقناة Slack · حسان: متابعة اختبار ربط التقويم.",
        },
      ]
    : [
        {
          label: "Executive Summary",
          body: "Product and sales aligned on launching the Riyadh partner campaign on Sunday and updating the Team deck with clear bot-free privacy guarantees.",
        },
        {
          label: "Key Decisions",
          body: "1) Finalize the commercial proposal before Thursday 3:00 PM. 2) Offer a 7-day free Team trial for pilot enterprise accounts.",
        },
        {
          label: "Action Items & Owners",
          body: "Khalid: review client agreement · Sara: export minutes to Notion & Slack · Hassan: verify calendar sync rollout.",
        },
      ];

  const pillars = ar
    ? [
        {
          icon: ShieldCheck,
          title: "بدون دخول أي بوت محرج في المكالمة",
          body: "بدل ما يدخل حساب غريب باسم «AI Notetaker» يحرج عملاءك في Zoom أو Microsoft Teams أو Google Meet، يلتقط هيرزيكسا فلو صوت جهازك والميكروفون مباشرة على ويندوز (بموافقة المشاركين).",
        },
        {
          icon: ListChecks,
          title: "محضر اجتماع عربي جاهز للإرسال خلال ثوانٍ",
          body: "لا تحصل على تفريغ عشوائي طويل فقط؛ بل محضر منظم يشمل: الملخص، أبرز النقاط، القرارات المتخذة، وقائمة المهام مع التوقيت الزمني لكل نقطة.",
        },
        {
          icon: Languages,
          title: "يفهم الكلام باللهجة والمصطلحات الإنجليزية",
          body: "في اجتماعات الشركات العربية نتكلم بالسعودي أو المصري أو الشامي وندخل كلمات مثل KPI وDeadline وBudget — فلو يفهم المزيج تلقائيًا ويصوغ المحضر بلغة رسمية نظيفة.",
        },
        {
          icon: Sparkles,
          title: "اسأل الاجتماع (Ask AI) وصدّر بضغطة زر",
          body: "نسيت من تكلّم عن الميزانية أو متى موعد التسليم؟ اسأل Ask AI ويعطيك الإجابة مع التوقيت الدقيق، ثم صدّر المحضر مباشرة إلى Notion أو Slack أو Jira أو GitHub أو OneDrive.",
        },
      ]
    : [
        {
          icon: ShieldCheck,
          title: "Zero Awkward Bots Joining Your Calls",
          body: "Instead of sending an uninvited bot into Zoom, Microsoft Teams, or Google Meet calls, HIRZEXA Flow captures system and microphone audio natively on Windows (with participant consent).",
        },
        {
          icon: ListChecks,
          title: "Structured Meeting Minutes Ready to Share",
          body: "Go beyond raw walls of text: get a clean executive summary, key topics, final decisions, and assignable action items grounded in timestamps.",
        },
        {
          icon: Languages,
          title: "Built for Arabic Dialects & Bilingual Teams",
          body: "Real business meetings switch naturally between Gulf, Egyptian, Levantine Arabic, and English terms like KPI, Q3, or Roadmap — Flow captures both accurately and writes polished minutes.",
        },
        {
          icon: Sparkles,
          title: "Timestamped Ask AI & 1-Click Export",
          body: "Ask anything across past meetings with exact timestamp citations, then export your meeting minutes in one click to Notion, Slack, Jira, GitHub, or OneDrive.",
        },
      ];

  const faqs: FaqItem[] = ar
    ? [
        {
          q: "كيف أسوّي محضر اجتماع بالذكاء الاصطناعي بالعربي بسرعة؟",
          a: "افتح HIRZEXA Flow على ويندوز واضغط «تسجيل فوري» أو اربط تقويم Google/Outlook ليظهر الاجتماع القادم مباشرة. بعد انتهاء المكالمة يجهّز التطبيق محضرًا رسميًا يتضمن الملخص والقرارات والمهام خلال ثوانٍ، جاهزًا للنسخ أو التصدير.",
        },
        {
          q: "هل في برنامج يلخّص اجتماعات زوم وتيمز بالعربي بدون ما يدخل بوت؟",
          a: "نعم. هيرزيكسا فلو يسجّل صوت الاجتماع محليًا من نظام ويندوز (بعد إعلام وموافقة المشاركين) دون إضافة أي بوت إلى قائمة الحضور في Zoom أو Google Meet أو Microsoft Teams أو الاجتماعات الحضورية.",
        },
        {
          q: "لو تكلمنا في الاجتماع باللهجة السعودية أو المصرية أو الشامية، هل يكتب المحضر بالفصحى؟",
          a: "نعم، يفهم هيرزيكسا فلو اللهجة السعودية والخليجية والمصرية والشامية واليمنية والمغاربية مع الإنجليزية المختلطة، ويستخرج لك ملخصًا وقرارات ومهام بصياغة مهنية واضحة ومرتبة.",
        },
        {
          q: "هل يشتغل البرنامج على الاجتماعات الحضورية في قاعة المكتب وليس الأونلاين فقط؟",
          a: "نعم، يمكنك تسجيل الاجتماعات الحضورية مباشرة عبر الميكروفون على اللابتوب (وبموافقة الحاضرين) والحصول على نفس التفريغ والملخص والمهام.",
        },
        {
          q: "هل أقدر أربط محاضر الاجتماعات مع ChatGPT أو Claude؟",
          a: "نعم، عبر موصّل HIRZEXA Knowledge MCP للقراءة فقط (المعتمد في دليل موصّلات Claude الرسمي)، يمكنك البحث في قرارات ومهام اجتماعاتك السابقة مباشرة من داخل Claude أو ChatGPT أو Cursor مع إمكانية إلغاء الربط في أي لحظة.",
        },
      ]
    : [
        {
          q: "How can I write Arabic & English meeting minutes automatically with AI?",
          a: "Open HIRZEXA Flow on Windows, click Quick Record (or start from your synced Google/Outlook calendar), and after the call Flow generates structured minutes with an executive summary, decisions, and action items.",
        },
        {
          q: "Can I summarize Zoom, Microsoft Teams, and Google Meet without adding a bot?",
          a: "Yes. HIRZEXA Flow captures audio natively at the OS level on Windows (with participant consent), so no third-party bot ever joins your participant list.",
        },
        {
          q: "Does it handle regional Arabic dialects mixed with English business terms?",
          a: "Yes. It handles Modern Standard Arabic alongside Saudi/Gulf, Egyptian, Levantine, Yemeni, and Maghrebi dialects mixed naturally with English terminology.",
        },
        {
          q: "Can I query past meeting minutes inside Claude or ChatGPT?",
          a: "Yes. HIRZEXA Knowledge MCP lets you connect your authorized meeting summaries, decisions, and tasks (read-only via OAuth 2.1) directly to Claude, ChatGPT, and Cursor.",
        },
      ];

  return (
    <main id="flow-main" className="flow-page">
      <LandingStructuredData
        path="/meeting-minutes"
        ar={ar}
        pageTitle={
          ar
            ? "كتابة محضر اجتماع وتلخيص Zoom وTeams بالعربي بالذكاء الاصطناعي"
            : "AI Arabic & Bilingual Meeting Minutes Generator (Bot-Free)"
        }
        faqs={faqs}
      />

      <section className="flow-hero flow-short-hero">
        <p className="flow-eyebrow">
          {ar
            ? "محضر اجتماع فوري · ZOOM · TEAMS · GOOGLE MEET · بدون بوت"
            : "BOT-FREE AI MEETING MINUTES · ZOOM · TEAMS · GOOGLE MEET"}
        </p>
        <h1>
          {ar ? "اترك كتابة محضر الاجتماع" : "Turn every call into"}
          <br />
          <em>{ar ? "للذكاء الاصطناعي." : "clear meeting minutes."}</em>
        </h1>
        <p className="flow-hero-copy">
          {ar
            ? "برنامج يكتب كلام الاجتماع ويلخّص مكالمات Zoom وMicrosoft Teams وGoogle Meet بالعربية واللهجات والإنجليزية — يخرج لك محضر اجتماع رسمي بالقرارات والمهام بدون دخول أي بوت للمكالمة."
            : "Automatically transcribe and summarize Zoom, Microsoft Teams, Google Meet, and in-person meetings in Arabic dialects and English — structured decisions and action items with zero bots joining your calls."}
        </p>
        <div className="flow-seo-cta-row">
          <WindowsDownloadButton ar={ar} />
          <FlowButton href={loc("/notetaker")} secondary>
            {ar ? "استعرض واجهة تدوين الاجتماعات" : "Explore AI Notetaker"}
          </FlowButton>
        </div>
        <p className="flow-platform-note">
          {ar
            ? "مجاني للبدء على Windows (عبر Microsoft Store) · تصدير بضغطة زر إلى Notion وSlack وJira · ربط Claude وChatGPT عبر MCP"
            : "Free to start on Windows (via Microsoft Store) · 1-click export to Notion, Slack & Jira · Claude & ChatGPT MCP"}
        </p>
        <MeetingMinutesStage ar={ar} />
      </section>

      <FlowSpotlightClip ar={ar} variant="notetaker" />

      <section className="flow-wrap flow-seo-section" style={{ paddingTop: 12 }}>
        <div className="flow-section-top">
          <div>
            <p className="flow-eyebrow">
              {ar ? "نموذج محضر اجتماع جاهز" : "SAMPLE OUTPUT"}
            </p>
            <h2>
              {ar ? "من نقاش صوتي عفوي" : "From live discussion"}
              <br />
              <em>{ar ? "إلى محضر رسمي منظم." : "to executive-ready notes."}</em>
            </h2>
          </div>
          <p>
            {ar
              ? "مثال توضيحي لكيفية تحويل نقاش عربي/إنجليزي مختلط في اجتماع مدته 30 دقيقة إلى محضر واضح خلال ثوانٍ."
              : "An illustrative example of how a 30-minute bilingual discussion becomes shareable minutes in seconds."}
          </p>
        </div>
        <div className="flow-seo-grid">
          {minutesOutput.map((block) => (
            <article key={block.label} className="flow-seo-card">
              <div className="flow-seo-icon">
                <FileText size={20} />
              </div>
              <h3>{block.label}</h3>
              <p>{block.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="flow-wrap flow-seo-section">
        <div className="flow-section-top">
          <div>
            <p className="flow-eyebrow">
              {ar ? "لماذا يفضّله المدراء والفرق؟" : "BUILT FOR REAL WORK"}
            </p>
            <h2>
              {ar ? "حضور كامل في النقاش،" : "Stay present in the call,"}
              <br />
              <em>{ar ? "بدون تشتّت في الكتابة." : "never miss a decision."}</em>
            </h2>
          </div>
          <p>
            {ar
              ? "مصمم لبيئة العمل العربية والخليجية والعالمية التي تجمع بين السرية، واللهجات اليومية، والسرعة في المتابعة."
              : "Engineered for confidential client calls, bilingual discussions, and instant follow-through across your tools."}
          </p>
        </div>
        <div className="flow-seo-grid flow-seo-grid-2">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.title} className="flow-seo-card">
                <div className="flow-seo-icon">
                  <Icon size={22} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="flow-wrap" style={{ paddingBottom: 20 }}>
        <ConnectorsMarquee ar={ar} compact />
        <div className="flow-roadmap" style={{ marginTop: 28 }}>
          <h3>{ar ? "صفحات وأدلة ذات صلة بالاجتماعات" : "Related meeting workflows & guides"}</h3>
          <div className="flow-company-links" style={{ marginTop: 14 }}>
            <Link href={loc("/guides/record-zoom-teams-without-bot")}>
              {ar ? "دليل تسجيل Zoom وTeams بدون بوت ←" : "Guide: Record Zoom & Teams without a bot →"}
            </Link>
            <Link href={loc("/guides/write-arabic-meeting-minutes-ai")}>
              {ar ? "كيف تكتب محضر اجتماع في دقيقتين ←" : "How to write Arabic meeting minutes in 2 min →"}
            </Link>
            <Link href={loc("/compare/ai-meeting-notetakers")}>
              {ar ? "مقارنة مع Fireflies وOtter وRead.ai ←" : "Compare vs Fireflies, Otter & Read.ai →"}
            </Link>
            <Link href={loc("/students-lectures")}>
              {ar ? "تلخيص المحاضرات وملفات PDF للطلاب ←" : "Lecture & PDF Summaries for Students →"}
            </Link>
          </div>
        </div>
      </section>

      <LandingFaqSection
        ar={ar}
        heading={ar ? "أسئلة شائعة حول محاضر الاجتماعات والتلخيص." : "Common questions about AI meeting minutes."}
        items={faqs}
      />

      <Campaign ar={ar} />
    </main>
  );
}

/**
 * 2. /android (and /ar/android)
 * Targets: كيبورد الكتابة بالصوت وترجمة واتساب الفورية 40 لغة للأندرويد + الاجتماعات على الجوال
 */
export function AndroidVoiceKeyboardPage({ ar }: { ar: boolean }) {
  const loc = (href: string) => (ar ? `/ar${href}` : href);

  const examples = ar
    ? [
        {
          spoken: "«يا هلا، وصلت الملفات وبأراجعها اليوم وأرد عليك قبل المغرب» (سعودي)",
          target: "إنجليزي — WhatsApp",
          result: "Hi! I received the files, I'll review them today and get back to you before this evening.",
        },
        {
          spoken: "«لو سمحت عايز أؤكد موعد الشحن بكرة الصبح الساعة عشرة» (مصري)",
          target: "تركي — WhatsApp",
          result: "Merhaba, yarın sabah saat 10:00'daki kargo teslimatını teyit etmek istiyorum.",
        },
        {
          spoken: "«بعتلك التفاصيل كلها بالإيميل، خبرني إذا بدك نعدل شي» (شامي)",
          target: "فرنسي / إنجليزي — Slack",
          result: "I've emailed you all the details—let me know if you'd like to adjust anything.",
        },
      ]
    : [
        {
          spoken: "“Ya hala, I received the files and will review them before this evening.” (Saudi Arabic)",
          target: "English — WhatsApp",
          result: "Hi! I received the files, I'll review them today and get back to you before this evening.",
        },
        {
          spoken: "“I'd like to confirm tomorrow's shipment delivery at 10 AM.” (Egyptian Arabic)",
          target: "Turkish — WhatsApp",
          result: "Merhaba, yarın sabah saat 10:00'daki kargo teslimatını teyit etmek istiyorum.",
        },
        {
          spoken: "“Sent all details over email—let me know if anything needs edits.” (Levantine Arabic)",
          target: "Spanish / English — Slack",
          result: "Te envié todos los detalles por correo; avísame si quieres ajustar algo.",
        },
      ];

  const features = ar
    ? [
        {
          icon: Mic,
          title: "استماع بأي لغة ولهجة وكتابة فورية في أي تطبيق",
          body: "تحدّث بالعربية أو بأي لغة في العالم داخل واتساب، تيليجرام، جيميل، لينكدإن، أو ملاحظاتك — يكتب كلامك فورًا بعلامات الترقيم الصحيحة ودون أخطاء إملائية.",
        },
        {
          icon: Globe,
          title: "ترجمة صوتية فورية من 40 لغة (اختر 3 لغات سريعة)",
          body: "اختر من الإعدادات أكثر 3 لغات تستخدمها من بين 40 لغة عالمية (مثل الإنجليزية، التركية، الفرنسية، الألمانية، الإسبانية، الصينية...) لتظهر مباشرة على زر الترجمة أثناء مراسلاتك في واتساب.",
        },
        {
          icon: MessageSquare,
          title: "رد صوتي مترجم بصوتك الشخصي (40+ لغة) داخل واتساب",
          body: "تكلّم بالعربية أو أي لغة وأرسل ردًا صوتيًا مترجمًا بنبرة صوتك الحقيقية إلى التركية أو الإنجليزية أو الإيطالية أو أي من 40+ لغة — مع معاينة فورية وتبديل اللغة بضغطة زر دون مغادرة واتساب.",
        },
        {
          icon: NotebookPen,
          title: "تدوين وجدولة الاجتماعات متزامنة مع حسابك",
          body: "نفس حسابك في HIRZEXA Flow يمنحك الوصول لملخصات اجتماعاتك، جدول المواعيد، وقاموسك الشخصي بين كمبيوتر ويندوز وجوال أندرويد.",
        },
      ]
    : [
        {
          icon: Mic,
          title: "Speak Naturally in Any App on Android",
          body: "Dictate in Arabic dialects, English, or any world language directly inside WhatsApp, Telegram, Gmail, LinkedIn, or Notes with clean punctuation.",
        },
        {
          icon: Globe,
          title: "40-Language Instant Translation (3 Quick-Switch Slots)",
          body: "Pick your top 3 translation languages out of 40 supported global languages (English, Turkish, Arabic, French, German, Spanish, and more) right on your WhatsApp voice bar.",
        },
        {
          icon: MessageSquare,
          title: "Translated Voice Reply in Your Own Voice (40+ Languages)",
          body: "Speak naturally in Arabic or English and send a translated WhatsApp voice note that sounds like you across 40+ languages — preview and switch languages in 1 tap before sharing.",
        },
        {
          icon: NotebookPen,
          title: "Synced Meetings, Schedule & Personal Dictionary",
          body: "Sign in with the same HIRZEXA Flow account to keep your Pro entitlement, personal dictionary, and meeting summaries synced across Windows and Android.",
        },
      ];

  const faqs: FaqItem[] = ar
    ? [
        {
          q: "كيف أتكلم عربي ويكتب إنجليزي أو تركي مباشرة في واتساب؟",
          a: "داخل تطبيق HIRZEXA Flow لأندرويد، اختر من الإعدادات لغاتك الثلاث السريعة (مثلاً الإنجليزية والتركية والفرنسية من بين 40 لغة). بعدها أثناء فتح واتساب اضغط زر الصوت وتحدث بعفوية بالعربية، وسيُترجم كلامك فورًا ويكتبه جاهزًا للإرسال.",
        },
        {
          q: "هل التطبيق متاح الآن على متجر Google Play؟",
          a: "نسخة Android موجودة حاليًا في مرحلة الاختبار المغلق (Closed Testing) على Google Play تمهيدًا للإطلاق العام. يمكنك التواصل معنا للانضمام لقائمة المختبرين الأوائل وتجربتها فورًا، بينما نسخة Windows متاحة للجميع الآن على Microsoft Store.",
        },
        {
          q: "هل يفهم التطبيق رسائلي باللهجة العامية (السعودية، المصرية، اليمنية، الشامية)؟",
          a: "نعم، صُمّم هيرزيكسا فلو خصيصًا ليفهم اللهجات العربية اليومية بدون الحاجة للتكلف في النطق، سواء كنت تريد الكتابة بنفس اللهجة، أو بصياغة عربية رسمية، أو ترجمتها للغة أخرى.",
        },
        {
          q: "هل اشتراك Pro واحد يعمل على الكمبيوتر والجوال معًا؟",
          a: "نعم، اشتراكك مرتبط بحسابك في HIRZEXA Flow؛ عند تسجيل الدخول بنفس الإيميل يتزامن رصيدك وباقتك تلقائيًا بين ويندوز وأندرويد.",
        },
      ]
    : [
        {
          q: "How do I speak Arabic and have it type English or Turkish inside WhatsApp?",
          a: "In HIRZEXA Flow for Android settings, choose your 3 favorite quick-translate languages from 40 supported languages. While in WhatsApp, tap the voice pill, speak naturally in Arabic, and Flow writes a natural translated reply immediately.",
        },
        {
          q: "Is HIRZEXA Flow for Android live on Google Play?",
          a: "Android is currently in Google Play Closed Testing ahead of general availability. Contact us to join early access right away, while Windows is publicly live on the Microsoft Store today.",
        },
        {
          q: "Does one Pro subscription cover both Windows and Android?",
          a: "Yes. Sign in with the same HIRZEXA Flow account and your plan, dictionary, and meeting notes stay synced across both devices.",
        },
      ];

  return (
    <main id="flow-main" className="flow-page">
      <LandingStructuredData
        path="/android"
        ar={ar}
        pageTitle={
          ar
            ? "كيبورد الكتابة بالصوت وترجمة واتساب الفورية (40 لغة) للأندرويد"
            : "HIRZEXA Flow for Android — Voice Keyboard & 40-Language WhatsApp Translator"
        }
        faqs={faqs}
      />

      <section className="flow-hero flow-short-hero">
        <p className="flow-eyebrow">
          {ar
            ? "أندرويد (GOOGLE PLAY BETA) · رد صوتي بصوتك الشخصي بـ 40+ لغة"
            : "ANDROID (GOOGLE PLAY BETA) · PERSONAL VOICE REPLIES IN 40+ LANGUAGES"}
        </p>
        <h1>
          {ar ? "تكلّم بلغتك في واتساب،" : "Speak in your language,"}
          <br />
          <em>{ar ? "وردّ بصوتك بـ 40+ لغة." : "reply in your voice across 40+."}</em>
        </h1>
        <p className="flow-hero-copy">
          {ar
            ? "مساعد صوتي عائم فوق واتساب وكل تطبيقات أندرويد: يستمع للرسائل الصوتية الواردة ويترجمها، ويحول كلامك إلى كتابة فورية أو رد صوتي مترجم بنبرة صوتك الحقيقية لأكثر من 40 لغة عالمية مع كتابة مباشرة (Live)."
            : "A floating AI voice bubble over WhatsApp, Telegram, and every Android app: translate incoming voice notes, dictate live captions, and send translated voice replies in your own personal voice across 40+ global languages."}
        </p>
        <div className="flow-seo-cta-row">
          <FlowButton href={loc("/voice-reply")}>
            <Globe size={16} />
            {ar ? "استكشف ميزة صوتك الشخصي (40+ لغة)" : "Explore Personal Voice Reply (40+ Languages)"}
          </FlowButton>
          <FlowButton href={loc("/contact?category=Android%20Beta")} secondary>
            <Smartphone size={16} />
            {ar ? "اطلب دعوة تجربة أندرويد (Beta)" : "Join Android Beta"}
          </FlowButton>
        </div>
        <p className="flow-platform-note">
          {ar
            ? "تطبيق Android في الاختبار المغلق على Google Play · تطبيق Windows متاح الآن للجميع على Microsoft Store"
            : "Android in Google Play Closed Testing · Windows available now on Microsoft Store"}
        </p>
        <WhatsAppTranslateStage ar={ar} />
      </section>

      <FlowSpotlightClip ar={ar} variant="android" />

      <section className="flow-wrap flow-seo-section" style={{ paddingTop: 12 }}>
        <div className="flow-section-top">
          <div>
            <p className="flow-eyebrow">
              {ar ? "أمثلة حقيقية داخل واتساب" : "REAL WHATSAPP WORKFLOWS"}
            </p>
            <h2>
              {ar ? "وداعًا لنسخ الرسائل" : "No more switching"}
              <br />
              <em>{ar ? "بين واتساب والمترجم." : "between chat and translate apps."}</em>
            </h2>
          </div>
          <p>
            {ar
              ? "تكلّم بصوتك الطبيعي بأي لهجة عربية، ويقوم هيرزيكسا فلو بصياغة الرسالة وترجمتها فورًا بلغة الطرف الآخر."
              : "Speak naturally in Arabic dialects or any language and let Flow deliver a fluent message in your recipient's language."}
          </p>
        </div>
        <div className="flow-table-scroll">
          <table className="flow-seo-compare-table">
            <thead>
              <tr>
                <th>{ar ? "ما تقوله بصوتك" : "What you say"}</th>
                <th>{ar ? "اللغة المختارة" : "Selected slot"}</th>
                <th className="is-highlight">{ar ? "النتيجة الجاهزة للإرسال" : "Ready-to-send output"}</th>
              </tr>
            </thead>
            <tbody>
              {examples.map((row) => (
                <tr key={row.target}>
                  <td>{row.spoken}</td>
                  <td>{row.target}</td>
                  <td className="is-highlight" dir="ltr">
                    {row.result}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="flow-wrap flow-seo-section">
        <div className="flow-seo-grid flow-seo-grid-2">
          {features.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.title} className="flow-seo-card">
                <div className="flow-seo-icon">
                  <Icon size={22} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="flow-wrap" style={{ paddingBottom: 20 }}>
        <div className="flow-roadmap">
          <h3>{ar ? "اكتشف المزيد عن الإملاء والترجمة" : "Explore related guides"}</h3>
          <div className="flow-company-links" style={{ marginTop: 14 }}>
            <Link href={loc("/voice-reply")}>
              {ar ? "الرد الصوتي المترجم بصوتك الشخصي (40+ لغة) ←" : "Personal Voice Reply Translator (40+ Languages) →"}
            </Link>
            <Link href={loc("/guides/send-translated-voice-notes-in-your-own-voice")}>
              {ar ? "دليل: كيف ترسل رسالة صوتية مترجمة بصوتك؟ ←" : "Guide: Send Translated Voice Notes in Your Own Voice →"}
            </Link>
            <Link href={loc("/guides/translate-whatsapp-voice-40-languages")}>
              {ar ? "دليل الترجمة الصوتية في واتساب (40 لغة) ←" : "Guide: Translate WhatsApp voice messages in 40 languages →"}
            </Link>
            <Link href={loc("/voice-to-text")}>
              {ar ? "تحويل الصوت إلى نص عربي باللهجات على ويندوز ←" : "Arabic Voice-to-Text in Word & Windows →"}
            </Link>
            <Link href={loc("/pricing")}>
              {ar ? "خطط Free وPro وTeam ←" : "Compare Free, Pro & Team Plans →"}
            </Link>
          </div>
        </div>
      </section>

      <LandingFaqSection
        ar={ar}
        heading={ar ? "أسئلة شائعة حول تطبيق أندرويد وترجمة واتساب." : "Common questions about Android & WhatsApp translation."}
        items={faqs}
      />

      <Campaign ar={ar} />
    </main>
  );
}

/**
 * 3. /voice-to-text (and /ar/voice-to-text)
 * Targets: تحويل الصوت إلى نص عربي باللهجات · الكتابة بالصوت في الوورد · بديل الكتابة بالصوت في Word وGoogle Docs
 */
export function VoiceToTextDialectsPage({ ar }: { ar: boolean }) {
  const loc = (href: string) => (ar ? `/ar${href}` : href);

  const dialectShowcase = ar
    ? [
        {
          dialect: "السعودية والخليجية",
          spoken: "«يا طويل العمر أبغى أرسل التقرير للعميل قبل نهاية الدوام، بس عدّل لي الأسلوب خله رسمي»",
          output: "تحية طيبة، نرفق لكم التقرير المحدّث لمراجعتكم الكريمة قبل نهاية ساعات العمل اليوم.",
        },
        {
          dialect: "المصرية",
          spoken: "«بص يا بشمهندس إحنا محتاجين نخلص الـ deployment النهاردة عشان الـ demo بكرة»",
          output: "نحتاج إلى إنهاء عملية الـ deployment اليوم استعدادًا للعرض التوضيحي (demo) غدًا.",
        },
        {
          dialect: "الشامية",
          spoken: "«مرحبا فريق، خلصنا مراجعة العروض وبعتنا النسخة النهائية على الإيميل»",
          output: "مرحبًا بالفريق، أنهينا مراجعة العروض وأرسلنا النسخة النهائية عبر البريد الإلكتروني.",
        },
        {
          dialect: "اليمنية والفصحى",
          spoken: "«شوف لي الموعد المناسب مع الفريق وأضف ملاحظات الاجتماع في ملف الوورد»",
          output: "يرجى تحديد الموعد المناسب مع الفريق وإضافة ملاحظات الاجتماع إلى مستند Word.",
        },
      ]
    : [
        {
          dialect: "Saudi / Gulf Arabic",
          spoken: "“I want to send the updated report to the client before EOD—make it formal.”",
          output: "Greetings, please find attached the updated report for your review before end of business today.",
        },
        {
          dialect: "Egyptian + Tech English",
          spoken: "“We need to finish the deployment today because the client demo is tomorrow.”",
          output: "We need to complete the deployment today ahead of tomorrow's client demo.",
        },
        {
          dialect: "Levantine Arabic",
          spoken: "“Hi team, we finished reviewing the proposals and sent the final copy by email.”",
          output: "Hi team, we have completed the proposal review and emailed the final version.",
        },
        {
          dialect: "Yemeni & MSA",
          spoken: "“Check a good slot with the team and add the meeting notes into the Word doc.”",
          output: "Please check a suitable time with the team and add the meeting notes to the Word document.",
        },
      ];

  const vsBuiltIn = ar
    ? [
        {
          criterion: "أماكن العمل المدعومة",
          flow: "يعمل داخل أي برنامج على ويندوز: Microsoft Word، Outlook، WhatsApp Web، Chrome، Slack، Notion، وحتى Cursor وVS Code",
          builtin: "الكتابة بالصوت في Google Docs تعمل داخل جوجل فقط، وWord Dictate داخل أوفيس فقط",
        },
        {
          criterion: "فهم اللهجات العربية والمزج مع الإنجليزية",
          flow: "مصمم للفصحى والسعودية والمصرية والشامية واليمنية والمغاربية مع مصطلحات الإنجليزية في نفس الجملة",
          builtin: "غالبًا يُخطئ مع الكلمات العامية أو يشوّه الجملة عند خلط عربي مع إنجليزي",
        },
        {
          criterion: "علامات الترقيم وتنظيف التردد (AI Cleanup)",
          flow: "يحذف «آآ، يعني، إمم» تلقائيًا، يضع الفواصل والنقاط، ويمكنه تحويل كلامك العامي إلى إيميل رسمي أو نقاط مرتبة",
          builtin: "يكتب النص حرفيًا مع الأخطاء والتكرار دون تهذيب أو تنسيق",
        },
        {
          criterion: "السرعة واختصارات التشغيل",
          flow: "فتح محلي فوري للميكروفون عبر Ctrl + Win أو مفتاح واحد (Right Ctrl / Right Alt) مع وضع Hands-Free",
          builtin: "يتأخر في التقاط أول كلمتين ويحتاج تفعيلًا يدويًا داخل كل برنامج",
        },
        {
          criterion: "الخصوصية وحفظ النصوص",
          flow: "يُرسل صوتك عبر اتصال مشفر إلى خادم HIRZEXA وGoogle Gemini لتحويله إلى نص وترتيبه. لا نحفظ صوت الإملاء ولا نصه في قاعدة بياناتنا، بل بيانات الاستخدام فقط، مثل المدة وعدد الكلمات. وسجل الإملاء اختياري، ويُحفظ مشفرًا على جهازك",
          builtin: "مرتبط بحسابات سحابية دون سجل محلي مشفر موحّد لكل التطبيقات",
        },
      ]
    : [
        {
          criterion: "Where It Works",
          flow: "System-wide across every Windows app: Microsoft Word, Outlook, WhatsApp Web, Chrome, Slack, Notion, Cursor & VS Code",
          builtin: "Google Docs Voice Typing is browser-only; Word Dictate is locked to Office",
        },
        {
          criterion: "Arabic Dialects & Mixed English",
          flow: "Understands MSA, Gulf/Saudi, Egyptian, Levantine, Yemeni, and seamless Arabic-English technical code-switching",
          builtin: "Struggles with regional dialects and breaks on bilingual sentences",
        },
        {
          criterion: "Punctuation & AI Refinement",
          flow: "Automatically removes filler words, adds smart punctuation, and formats casual speech into clean emails or bullets",
          builtin: "Outputs raw unpolished transcripts requiring heavy manual edits",
        },
        {
          criterion: "Instant Capture & Hotkeys",
          flow: "Instant local WASAPI mic activation via Hold-to-Talk (Ctrl+Win or single-key Right Ctrl / Right Alt) + Space Hands-Free",
          builtin: "Noticeable startup lag that frequently clips your first words",
        },
        {
          criterion: "Privacy & Local History",
          flow: "Your voice is sent over an encrypted connection to HIRZEXA's server and Google Gemini to be turned into clean text. We do not store dictation audio or text in our database, only usage data such as duration and word count. Dictation history is optional and stays encrypted on your PC",
          builtin: "Tied to general cloud suite settings without encrypted local dictation history",
        },
      ];

  const faqs: FaqItem[] = ar
    ? [
        {
          q: "ما هو أفضل برنامج أتكلم وهو يكتب عربي في الوورد والكمبيوتر؟",
          a: "هيرزيكسا فلو (HIRZEXA Flow) يتيح لك الضغط على اختصار Ctrl + Win (أو Right Ctrl) والتحدث بطبيعتك ليظهر النص فورًا داخل Microsoft Word أو WhatsApp Web أو البريد الإلكتروني أو أي خانة كتابة على ويندوز بدقة عالية.",
        },
        {
          q: "هل الكتابة بالصوت في الوورد تعمل باللهجة السعودية أو المصرية بدون أخطاء؟",
          a: "الكتابة المدمجة في ويندوز تعتمد على الفصحى فقط وتُخطئ كثيرًا مع اللهجات. أما هيرزيكسا فلو فيفهم اللهجة السعودية والخليجية والمصرية والشامية واليمنية، ويمكنك اختيار «الحفاظ على اللهجة» أو «التحويل لصياغة احترافية مرتبة».",
        },
        {
          q: "كيف أستخدمه كبديل للكتابة بالصوت في Google Docs؟",
          a: "بمجرد تثبيت HIRZEXA Flow من Microsoft Store، ضع مؤشر الكتابة داخل مستند Google Docs أو Word أو Gmail واضغط اختصار الإملاء وتحدث — سيكتب النص المنسق مباشرة مع علامات الترقيم بدون الحاجة لتشغيل مايك المتصفح.",
        },
        {
          q: "هل البرنامج مجاني لتحويل الصوت إلى كتابة؟",
          a: "نعم، توجد باقة Free مجانية بدون بطاقة بنكية برصيد استخدام أسبوعي يتجدد كل اثنين الساعة 09:00، ويمكن الترقية إلى باقة Pro لاستخدام أسبوعي أكبر بـ 10 أضعاف مع استمرار الإملاء ضمن الاستخدام العادل.",
        },
      ]
    : [
        {
          q: "What is the best Arabic voice-to-text app for Microsoft Word and Windows?",
          a: "HIRZEXA Flow works system-wide on Windows 10 & 11: hold Ctrl + Win (or Right Ctrl), speak naturally in Arabic dialects or English, and your formatted text lands straight inside Word, Outlook, Chrome, or WhatsApp Web.",
        },
        {
          q: "Why switch from Windows Dictation or Google Docs Voice Typing?",
          a: "Built-in tools struggle with regional Arabic dialects, bilingual English terms, and startup lag. HIRZEXA Flow starts listening right away, understands 6+ Arabic dialects plus 100+ languages, and polishes punctuation automatically.",
        },
        {
          q: "Are my dictated documents stored in the cloud?",
          a: "Your voice is sent over an encrypted connection to HIRZEXA's server and Google Gemini to be turned into clean text. We do not store dictation audio or text in our database, only usage data such as duration and word count. Dictation history is optional and stays encrypted on your PC.",
        },
      ];

  return (
    <main id="flow-main" className="flow-page">
      <LandingStructuredData
        path="/voice-to-text"
        ar={ar}
        pageTitle={
          ar
            ? "تحويل الصوت إلى نص عربي باللهجات — الكتابة بالصوت في الوورد والكمبيوتر"
            : "Arabic Voice-to-Text & Dialects — Better Than Word & Google Docs Dictation"
        }
        faqs={faqs}
      />

      <section className="flow-hero flow-short-hero">
        <p className="flow-eyebrow">
          {ar
            ? "تحويل الصوت إلى كتابة · WORD · OUTLOOK · WHATSAPP WEB · 100+ لغة"
            : "ARABIC VOICE-TO-TEXT · MICROSOFT WORD · GOOGLE DOCS · ANY WINDOWS APP"}
        </p>
        <h1>
          {ar ? "تكلّم بلهجتك،" : "Speak naturally."}
          <br />
          <em>{ar ? "ويكتب عنك في أي برنامج." : "Type 4× faster in any app."}</em>
        </h1>
        <p className="flow-hero-copy">
          {ar
            ? "بديل ذكي وفوري للكتابة بالصوت في Microsoft Word وGoogle Docs: اضغط زرًا واحدًا وتحدث بالفصحى أو السعودي أو المصري أو الشامي أو اليمني ليُكتب كلامك فورًا بعلامات الترقيم الصحيحة ودون أخطاء."
            : "A faster, dialect-aware upgrade to Windows Dictation, Microsoft Word Dictate, and Google Docs Voice Typing — instant capture across every Windows app with automatic punctuation and local privacy."}
        </p>
        <div className="flow-seo-cta-row">
          <WindowsDownloadButton ar={ar} />
          <FlowButton href={loc("/guides/voice-typing-word-arabic-dialects")} secondary>
            {ar ? "دليل الكتابة بالصوت في Word" : "Word Voice Typing Guide"}
          </FlowButton>
        </div>
        <p className="flow-platform-note">
          {ar
            ? "مجاني للأبد للبدء (بدون بطاقة) · يعمل على Windows 10 و11 عبر Microsoft Store · سجل الإملاء اختياري، ومشفر على جهازك"
            : "Free forever starter tier (no card required) · Official Microsoft Store app · Optional dictation history, encrypted on your PC"}
        </p>
        <VoiceToTextStage ar={ar} />
      </section>

      <section className="flow-wrap flow-seo-section" style={{ paddingTop: 12 }}>
        <div className="flow-section-top">
          <div>
            <p className="flow-eyebrow">
              {ar ? "يفهم كلامك اليومي الحقيقي" : "REAL DIALECT ACCURACY"}
            </p>
            <h2>
              {ar ? "من اللهجة العفوية" : "From casual speech"}
              <br />
              <em>{ar ? "إلى نص احترافي نظيف." : "to polished writing."}</em>
            </h2>
          </div>
          <p>
            {ar
              ? "أمثلة لكيفية تعامل هيرزيكسا فلو مع اللهجات العربية المختلفة والمصطلحات الإنجليزية وسط الجملة."
              : "See how HIRZEXA Flow handles regional dialects and technical code-switching cleanly."}
          </p>
        </div>
        <div className="flow-table-scroll">
          <table className="flow-seo-compare-table">
            <thead>
              <tr>
                <th>{ar ? "اللهجة" : "Dialect"}</th>
                <th>{ar ? "ما تقوله بصوتك" : "What you say"}</th>
                <th className="is-highlight">{ar ? "النص النهائي المنسّق" : "Clean formatted output"}</th>
              </tr>
            </thead>
            <tbody>
              {dialectShowcase.map((row) => (
                <tr key={row.dialect}>
                  <th scope="row">{row.dialect}</th>
                  <td>{row.spoken}</td>
                  <td className="is-highlight">{row.output}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="flow-plan-comparison flow-wrap" style={{ paddingTop: 16 }}>
        <h2>
          {ar
            ? "HIRZEXA Flow مقابل الكتابة بالصوت المدمجة في Word وGoogle Docs."
            : "HIRZEXA Flow vs Word Dictate & Google Docs Voice Typing."}
        </h2>
        <div className="flow-table-scroll">
          <table className="flow-seo-compare-table">
            <thead>
              <tr>
                <th>{ar ? "المقارنة" : "Criterion"}</th>
                <th className="is-highlight">HIRZEXA Flow</th>
                <th>{ar ? "Word Dictate / Google Voice" : "Word Dictate / Google Voice"}</th>
              </tr>
            </thead>
            <tbody>
              {vsBuiltIn.map((row) => (
                <tr key={row.criterion}>
                  <th scope="row">{row.criterion}</th>
                  <td className="is-highlight">
                    <span className="flow-seo-check">
                      <Check size={15} />
                      <span>{row.flow}</span>
                    </span>
                  </td>
                  <td>{row.builtin}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="flow-wrap" style={{ paddingBottom: 20 }}>
        <div className="flow-roadmap">
          <h3>{ar ? "اكتشف المزيد حول الكتابة بالصوت" : "Explore more dictation resources"}</h3>
          <div className="flow-company-links" style={{ marginTop: 14 }}>
            <Link href={loc("/arabic-voice-dictation")}>
              {ar ? "الإملاء الصوتي العربي المتقدم ←" : "Arabic Voice Dictation Overview →"}
            </Link>
            <Link href={loc("/android")}>
              {ar ? "الكتابة بالصوت وترجمة واتساب على أندرويد ←" : "Android Voice Keyboard & WhatsApp Translator →"}
            </Link>
            <Link href={loc("/compare/wispr-flow")}>
              {ar ? "مقارنة HIRZEXA Flow مقابل Wispr Flow ←" : "Compare HIRZEXA Flow vs Wispr Flow →"}
            </Link>
          </div>
        </div>
      </section>

      <LandingFaqSection
        ar={ar}
        heading={ar ? "أسئلة شائعة حول تحويل الصوت إلى كتابة." : "Common questions about Arabic voice-to-text."}
        items={faqs}
      />

      <Campaign ar={ar} />
    </main>
  );
}

/**
 * 4. /students-lectures (and /ar/students-lectures)
 * Targets: تلخيص المحاضرات الصوتية · تفريغ محاضرة جامعية بالعربي · تلخيص ملف PDF وسؤاله بالذكاء الاصطناعي
 */
export function StudentsLecturesPage({ ar }: { ar: boolean }) {
  const loc = (href: string) => (ar ? `/ar${href}` : href);

  const cards = ar
    ? [
        {
          icon: GraduationCap,
          title: "تفريغ وتلخيص محاضرات Zoom وTeams والحضورية",
          body: "ركّز مع الدكتور بدل الانشغال بالكتابة السريعة. يلتقط فلو شرح المحاضرة بالعربية أو الإنجليزية (أو مزيج التخصصات الطبية والهندسية) ويحوله إلى ملخص مذاكرة منظم بنقاط ومفاهيم رئيسية.",
        },
        {
          icon: BookOpen,
          title: "استيراد ملفات PDF وDOCX وتلخيصها (حتى 120 صفحة في Pro)",
          body: "لديك مذكرة جامعية أو بحث طويل بصيغة PDF أو Word؟ استورده مباشرة إلى HIRZEXA Flow لتحصل على ملخص مركز وأهم الأفكار ضمن رصيدك الأسبوعي (PDF حتى 20 صفحة في Free وحتى 120 صفحة في Pro).",
        },
        {
          icon: Sparkles,
          title: "اسأل المحاضرة والملف (Ask AI بالتوقيت الزمني)",
          body: "قبل الاختبار، اسأل: «إيش النقاط اللي ركّز عليها الدكتور في آخر ربع ساعة؟» أو «لخّص الفروقات في الفصل الثالث» — يعطيك إجابة دقيقة مرتبطة بالتوقيت داخل المحاضرة دون اختلاق.",
        },
        {
          icon: Zap,
          title: "اكتب أبحاثك وتقاريرك الجامعية بالصوت أسرع بـ 4 مرات",
          body: "عند كتابة مشروع التخرج أو التقارير في Word وGoogle Docs، استخدم الإملاء الصوتي السريع مع القاموس الشخصي لإضافة المصطلحات العلمية الدقيقة الخاصة بتخصصك.",
        },
      ]
    : [
        {
          icon: GraduationCap,
          title: "Transcribe & Summarize Online or In-Person Lectures",
          body: "Stay focused on understanding the lecture instead of frantically typing. Capture Arabic, English, or bilingual medical/engineering lectures (with consent) into structured study notes.",
        },
        {
          icon: BookOpen,
          title: "Import & Summarize PDF, DOCX, MD & TXT Files",
          body: "Drop long course slides, research papers, or study guides (up to 20-page PDFs on Free; up to 120 pages per PDF on Pro within your weekly usage) and turn them into searchable summaries.",
        },
        {
          icon: Sparkles,
          title: "Exam-Ready Ask AI with Timestamp Citations",
          body: "Ask questions across lectures and imported documents — like “What topics did the professor highlight for the midterm?” — and jump directly to the exact moment.",
        },
        {
          icon: Zap,
          title: "Draft Essays & Thesis Chapters 4× Faster by Voice",
          body: "Use built-in instant voice dictation in Word or Google Docs plus a personal dictionary for domain-specific scientific and academic terminology.",
        },
      ];

  const faqs: FaqItem[] = ar
    ? [
        {
          q: "كيف ألخّص محاضرة جامعية أونلاين بالعربي بالذكاء الاصطناعي؟",
          a: "شغّل HIRZEXA Flow على جهاز ويندوز أثناء المحاضرة (مع الالتزام بسياسة جامعتك وموافقة المحاضر)، وسيفرّغ الشرح بالعربية والإنجليزية ويلخّصه تلقائيًا في نقاط ومفاهيم جاهزة للمراجعة.",
        },
        {
          q: "هل يقدر التطبيق يلخّص ملفات PDF جامعية طويلة ويجاوب على أسئلتي؟",
          a: "نعم، تدعم ميزة «استيراد ملاحظة» ملفات PDF وDOCX وMD وTXT ضمن رصيدك الأسبوعي (PDF حتى 20 صفحة في Free وحتى 120 صفحة في Pro)، ويمكنك طرح أسئلة مباشرة عبر Ask AI.",
        },
        {
          q: "هل يفهم المحاضرات التي يُشرح فيها بالعربي مع مصطلحات طبية أو برمجية بالإنجليزي؟",
          a: "نعم، هذه من أقوى نقاط هيرزيكسا فلو — يحافظ على المصطلحات الإنجليزية التقنية والطبية كما هي وسط الشرح العربي، ويمكنك إضافة مصطلحات مادتك في القاموس الشخصي لدقة أعلى.",
        },
        {
          q: "هل توجد باقة مجانية للطلاب؟",
          a: "نعم، الباقة المجانية (Free) متاحة بدون بطاقة بنكية مع رصيد استخدام أسبوعي مشترك يتجدد كل يوم اثنين الساعة 09:00 للإملاء وتدوين المحاضرات واستيراد الملفات وأسئلة Ask AI (وعند 100% تتوقف ميزات AI بما فيها الإملاء حتى التجديد).",
        },
      ]
    : [
        {
          q: "Can I summarize bilingual Arabic-English university lectures?",
          a: "Yes. HIRZEXA Flow accurately handles Arabic lectures mixed with English medical, engineering, law, or CS terminology — generating structured summaries and searchable transcripts.",
        },
        {
          q: "Can I import long PDF textbooks or papers and ask questions?",
          a: "Yes. Import PDF, DOCX, MD, or TXT files directly into Notetaker within your weekly usage (up to 20-page PDFs on Free; up to 120 pages/file on Pro) and query them with Ask AI.",
        },
        {
          q: "Is there a free plan for students?",
          a: "Yes. Our Free plan requires no card and includes a shared weekly usage allowance resetting every Monday at 09:00 across dictation, lecture notes, file imports, and Ask AI (at 100%, all AI features including dictation pause until reset).",
        },
      ];

  return (
    <main id="flow-main" className="flow-page">
      <LandingStructuredData
        path="/students-lectures"
        ar={ar}
        pageTitle={
          ar
            ? "تلخيص المحاضرات وتفريغ الصوت وملفات PDF بالذكاء الاصطناعي للطلاب"
            : "AI Lecture Notetaker & PDF Summarizer for Students & Researchers"
        }
        faqs={faqs}
      />

      <section className="flow-hero flow-short-hero">
        <p className="flow-eyebrow">
          {ar
            ? "للطلاب والباحثين · تفريغ محاضرات · تلخيص PDF · ASK AI"
            : "FOR STUDENTS & RESEARCHERS · LECTURE NOTES · PDF SUMMARIES · ASK AI"}
        </p>
        <h1>
          {ar ? "افهم المحاضرة بعمق،" : "Focus on learning,"}
          <br />
          <em>{ar ? "ولخّصها للمذاكرة في ثوانٍ." : "turn lectures into study notes."}</em>
        </h1>
        <p className="flow-hero-copy">
          {ar
            ? "فرّغ ولخّص محاضراتك الأونلاين والحضورية بالعربية والإنجليزية، استورد ملفات PDF وWord الطويلة، واسأل Ask AI عن أي معلومة مع التوقيت الزمني — واكتب أبحاثك بصوتك داخل Word."
            : "Capture bilingual Arabic and English lectures into clean study notes, import PDF and DOCX readings, ask timestamped Ask AI questions before exams, and write papers 4× faster by voice."}
        </p>
        <div className="flow-seo-cta-row">
          <WindowsDownloadButton ar={ar} />
          <FlowButton href={loc("/pricing")} secondary>
            {ar ? "تعرّف على الباقة المجانية" : "See Free Forever Plan"}
          </FlowButton>
        </div>
        <p className="flow-platform-note">
          {ar
            ? "باقة Free مجانية للأبد بدون بطاقة · استيراد PDF/DOCX/MD/TXT · تصدير مباشر إلى Notion وOneDrive"
            : "Free forever tier with no card required · PDF/DOCX/MD/TXT import · Export to Notion & OneDrive"}
        </p>
        <LecturePdfStage ar={ar} />
      </section>

      <section className="flow-wrap flow-seo-section" style={{ paddingTop: 12 }}>
        <div className="flow-seo-grid flow-seo-grid-2">
          {cards.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.title} className="flow-seo-card">
                <div className="flow-seo-icon">
                  <Icon size={22} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="flow-wrap" style={{ paddingBottom: 20 }}>
        <div className="flow-roadmap">
          <h3>{ar ? "روابط مفيدة للمذاكرة والإنتاجية" : "Helpful study & productivity links"}</h3>
          <div className="flow-company-links" style={{ marginTop: 14 }}>
            <Link href={loc("/voice-to-text")}>
              {ar ? "الكتابة بالصوت في Word لكتابة الأبحاث ←" : "Voice-to-Text in Word for Research Papers →"}
            </Link>
            <Link href={loc("/meeting-minutes")}>
              {ar ? "تلخيص الاجتماعات وكتابة المحاضر ←" : "AI Meeting Minutes for Project Groups →"}
            </Link>
            <Link href={loc("/guides")}>
              {ar ? "تصفح جميع الأدلة العملية ←" : "Browse All Practical Guides →"}
            </Link>
          </div>
        </div>
      </section>

      <LandingFaqSection
        ar={ar}
        heading={ar ? "أسئلة شائعة للطلاب والباحثين." : "Student & researcher FAQs."}
        items={faqs}
      />

      <Campaign ar={ar} />
    </main>
  );
}
