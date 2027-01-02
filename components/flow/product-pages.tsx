import Link from "next/link";
import {
  BarChart3,
  Bell,
  BookOpen,
  Code2,
  Cpu,
  FileText,
  Gift,
  Languages,
  Link2,
  NotebookPen,
  Scissors,
  ShieldCheck,
  Sparkles,
  StickyNote,
  Users,
  Wand2,
  Zap,
} from "lucide-react";
import { FLOW_LEGAL } from "@/lib/flow-legal-config";
import { canonicalUrlFor } from "@/lib/flow-metadata";
import type { LegalDocument } from "@/lib/flow-legal-content";
import { LegalLayout } from "./legal";
import { ConnectorsMarquee } from "./connectors-marquee";
import { FlowFilmShowcase } from "./flow-film-showcase";
import { Campaign, FlowButton, WindowsDownloadButton } from "./primitives";

export function FeaturesPage({ ar }: { ar: boolean }) {
  const loc = (href: string) => (ar ? `/ar${href}` : href);

  const coreGroups = ar
    ? [
        {
          eyebrow: "الإملاء الصوتي وتحسين الكتابة",
          heading: "أسرع من الكتابة بـ 4 مرات.",
          items: [
            {
              icon: Zap,
              title: "إملاء صوتي فوري (Hold-to-Talk & Hands-Free)",
              body: "يفتح الميكروفون محليًا عبر WASAPI في أجزاء من الثانية بالتوازي مع البث السحابي حتى لا تضيع أول كلمة. اختر Ctrl + Win أو مفتاحًا واحدًا سريعًا (Right Ctrl / Left Ctrl / Right Alt) مع وضع Hands-Free بضغط Space.",
            },
            {
              icon: Languages,
              title: "العربية واللهجات + 100 لغة والمزج بالإنجليزية",
              body: "يفهم العربية الفصحى والسعودية والخليجية والمصرية والشامية واليمنية وأكثر من 100 لغة، ويحافظ على المصطلحات التقنية والإنجليزية وسط الجمل العربية بترقيم احترافي.",
            },
            {
              icon: Wand2,
              title: "التحويلات الذكية (AI Transforms)",
              body: "أعد صياغة أي نص، اختصره، حوّله لأسلوب رسمي، أو ترجمه فورًا بأوامر سريعة مدمجة دون مغادرة تطبيقك الحالي.",
            },
            {
              icon: BookOpen,
              title: "القاموس الشخصي والمشترك (Dictionary)",
              body: "أضف أسماء العملاء، المصطلحات الطبية أو القانونية أو البرمجية، والاختصارات الخاصة بك (250 مصطلحًا في Free، و1,000 في Pro، وقاموس مؤسسي مشترك في Team).",
            },
            {
              icon: Scissors,
              title: "الاختصارات الصوتية (Voice Snippets)",
              body: "قل عبارة قصيرة مثل «بريدي الرسمي» أو «رابط الحجز» ليقوم فلو بتوسيعها تلقائيًا إلى النص الكامل أو القالب الجاهز الذي حددته.",
            },
            {
              icon: Sparkles,
              title: "الرد الصوتي المترجم بصوتك الشخصي (40+ لغة على أندرويد)",
              body: "تكلّم بأي من 70+ لغة مع ظهور الكلام مباشرة (Live)، وأرسل ردًا صوتيًا مترجمًا بنبرة صوتك الحقيقية إلى أكثر من 40 لغة داخل واتساب وتيليجرام — مع معاينة فورية وتبديل اللغة بضغطة زر وبصمة غير مخزّنة على السحابة.",
            },
            {
              icon: Sparkles,
              title: "أساليب الكتابة حسب التطبيق (Per-App Styles)",
              body: "اضبط أسلوبًا رسميًا تلقائيًا في Outlook وGmail وWord، وأسلوبًا مختصرًا ووديًا في WhatsApp وSlack دون تبديل يدوي.",
            },
          ],
        },
        {
          eyebrow: "الاجتماعات والذاكرة المؤسسية",
          heading: "مُدوّن اجتماعات بدون بوت وذاكرة قابلة للبحث.",
          items: [
            {
              icon: NotebookPen,
              title: "تدوين وتلخيص الاجتماعات بدون بوت (Bot-Free Notetaker)",
              body: "يلتقط صوت الميكروفون والنظام محليًا على Windows مع Zoom وGoogle Meet وMicrosoft Teams والاجتماعات الحضورية (بموافقة المشاركين)، مع تسمية المتحدثين وحل تداخل الاجتماعات حتى ساعتين في Pro وTeam.",
            },
            {
              icon: FileText,
              title: "اسأل الذكاء الاصطناعي (Ask AI) + استيراد PDF وDOCX",
              body: "اسأل عبر اجتماعاتك ومستنداتك واحصل على إجابات مدعومة بالتوقيت الزمني [MM:SS]. استورد ملفات PDF (حتى 20 صفحة في Free وحتى 120 صفحة في Pro ضمن رصيدك الأسبوعي) وDOCX وMarkdown وTXT.",
            },
            {
              icon: Link2,
              title: "8 تكاملات للتقويم وأدوات العمل وتصدير بضغطة زر",
              body: "اربط Google Calendar وMicrosoft Outlook وTeams وOneDrive وNotion وSlack وJira وGitHub وZoom وصدّر الملخصات وقوائم المهام مباشرة إلى مساحة عملك.",
            },
            {
              icon: Code2,
              title: "Vibe Coding للمطورين (@file + رموز الكود)",
              body: "تحدّث بالمطالبات الهندسية داخل Cursor وVS Code وWindsurf وJetBrains وTerminal مع تعرّف دقيق على ملفات المشروع (@file) والرموز البرمجية.",
            },
            {
              icon: Cpu,
              title: "HIRZEXA Knowledge MCP لـ ChatGPT وClaude وCursor",
              body: "خادم OAuth 2.1 للقراءة فقط (7 أدوات معتمدة) يتيح لمساعدك الذكي البحث في اجتماعاتك المصرح بها فقط، مع تجربة مجانية 7 أيام في Free وإلغاء فوري من الإعدادات.",
            },
            {
              icon: StickyNote,
              title: "المفكرة السريعة (Scratchpad) وإحصاءات الإنتاجية (Insights)",
              body: "دوّن أفكارك الصوتية السريعة داخل Scratchpad وتابع وتيرة الإملاء والوقت الموفّر وعدد الكلمات المنجزة من تبويب Insights.",
            },
          ],
        },
        {
          eyebrow: "للفرق والخصوصية والمكافآت",
          heading: "مصمم للأمان والعمل الجماعي.",
          items: [
            {
              icon: Users,
              title: "بوابة إدارة الفرق على الويب + تجربة مجانية 7 أيام",
              body: "أدِر الأقسام والمقاعد والقاموس المشترك والاختصارات ولوحة الصدارة وتقارير التدقيق PDF/CSV عبر hirzexa.com/admin.flow مع تجربة مجانية 7 أيام (حتى 5 مقاعد).",
            },
            {
              icon: ShieldCheck,
              title: "خصوصية واضحة: تعرف أين يذهب صوتك",
              body: "يُرسل صوتك عبر اتصال مشفر إلى خادم HIRZEXA وGoogle Gemini لتحويله إلى نص وترتيبه. لا نحفظ صوت الإملاء ولا نصه في قاعدة بياناتنا، بل بيانات الاستخدام فقط، مثل المدة وعدد الكلمات. وسجل الإملاء اختياري، ويُحفظ مشفرًا على جهازك، ولا ندرّب أي نموذج على بياناتك.",
            },
            {
              icon: Bell,
              title: "إشعارات ذكية تحترم الاجتماعات والإملاء",
              body: "تنبيهات داخل التطبيق تصمت تلقائيًا أثناء الإملاء أو تسجيل الاجتماع أو تفعيل وضع عدم الإزعاج في Windows حتى لا يلتقط الميكروفون أي صوت.",
            },
            {
              icon: Gift,
              title: "برنامج الإحالة (اربح حتى 12 شهرًا من Pro مجانًا)",
              body: "شارك رابط الدعوة الخاص بك؛ كل 3 أصدقاء يؤكدون بريدهم الإلكتروني ويستخدمون التطبيق في 3 أيام مختلفة يمنحونك شهرًا كاملاً من باقة Pro مجانًا (بحد أقصى 12 شهرًا).",
            },
          ],
        },
      ]
    : [
        {
          eyebrow: "VOICE DICTATION & WRITING ENGINE",
          heading: "Speak 4x faster than you type.",
          items: [
            {
              icon: Zap,
              title: "Instant Hold-to-Talk & Hands-Free Mode",
              body: "Opens your local WASAPI microphone instantly in parallel with cloud streaming so your first syllable is never clipped. Hold Ctrl + Win or a single key (Right Ctrl, Left Ctrl, or Right Alt), or tap Space to lock Hands-Free.",
            },
            {
              icon: Languages,
              title: "Arabic Dialects, 100+ Languages & English Code-Switching",
              body: "Built natively for Modern Standard Arabic, Saudi/Gulf, Egyptian, Levantine, Yemeni, English, and 100+ languages — keeping technical terms crisp inside bilingual sentences.",
            },
            {
              icon: Wand2,
              title: "AI Transforms",
              body: "Rewrite, polish, formalize, summarize, or translate text on the fly without switching windows or manually copying prompts.",
            },
            {
              icon: BookOpen,
              title: "Personal & Shared Dictionary",
              body: "Teach Flow client names, Arabic/English brand spellings, medical/legal jargon, and code acronyms (250 terms on Free, 1,000 on Pro, plus shared org dictionary on Team).",
            },
            {
              icon: Sparkles,
              title: "Translated Voice Replies in Your Own Voice (40+ Languages on Android)",
              body: "Auto-detects 70+ spoken input languages with live captions and sends a translated WhatsApp/Telegram voice note in your own natural tone across 40+ global languages — preview first, switch languages in 1 tap, stateless voice profile.",
            },
            {
              icon: Scissors,
              title: "Voice Snippets",
              body: "Speak a short trigger phrase to automatically expand full email signatures, booking links, support replies, or reusable templates anywhere on Windows.",
            },
            {
              icon: Sparkles,
              title: "Per-App Writing Styles",
              body: "Use formal executive prose automatically in Outlook, Gmail, and Word, while staying concise and natural in Slack and WhatsApp Desktop.",
            },
          ],
        },
        {
          eyebrow: "MEETING INTELLIGENCE & DEVELOPER WORKFLOWS",
          heading: "Bot-free meetings connected to your entire stack.",
          items: [
            {
              icon: NotebookPen,
              title: "Bot-Free AI Meeting Notetaker",
              body: "Captures mic + OS system audio natively on Windows across Zoom, Google Meet, Microsoft Teams, and in-person meetings (with participant consent) — up to 2 hours/meeting on Pro & Team, with speaker naming and overlapping meeting resolution.",
            },
            {
              icon: FileText,
              title: "Timestamped Ask AI & PDF/DOCX/MD/TXT Imports",
              body: "Ask questions across your meetings and imported documents with [MM:SS] citations. Import PDF (up to 20 pages on Free; up to 120 pages on Pro/Team), DOCX, Markdown, and TXT files within your weekly usage.",
            },
            {
              icon: Link2,
              title: "8 Calendar & Workspace Connectors + 1-Click Export",
              body: "Connect Google Calendar, Microsoft Outlook, Teams, OneDrive, Notion, Slack, Jira, GitHub & Zoom and push summaries and tasks straight into your workspace.",
            },
            {
              icon: Code2,
              title: "Vibe Coding (@file Mentions & Live Symbols)",
              body: "Dictate prompts, PR feedback, and architectural specs inside Cursor, VS Code, Windsurf, JetBrains & Windows Terminal with accurate @file references and code symbol awareness.",
            },
            {
              icon: Cpu,
              title: "HIRZEXA Knowledge MCP (ChatGPT, Claude & Cursor)",
              body: "Read-only OAuth 2.1 PKCE MCP server with 7 scoped tools so external AI assistants can query your approved meetings with instant revocation (7-day free trial on Free, full on Pro & Team).",
            },
            {
              icon: StickyNote,
              title: "Scratchpad & Productivity Insights",
              body: "Capture quick voice ideas in Scratchpad and track your speaking velocity, words dictated, and time saved inside Insights.",
            },
          ],
        },
        {
          eyebrow: "TEAMS, PRIVACY & REWARDS",
          heading: "Built for privacy, teams, and daily reliability.",
          items: [
            {
              icon: Users,
              title: "Web Admin Portal & 7-Day Free Team Trial",
              body: "Manage departments, seats, shared dictionary/snippets/styles, privacy-first leaderboards, and exportable PDF & CSV audit logs at hirzexa.com/admin.flow — free for 7 days (up to 5 seats).",
            },
            {
              icon: ShieldCheck,
              title: "Clear privacy: know where your voice goes",
              body: "Your voice is sent over an encrypted connection to HIRZEXA's server and Google Gemini to be turned into clean text. We do not store dictation audio or text in our database, only usage data such as duration and word count. Dictation history is optional and stays encrypted on your PC, and we never train AI models on your data.",
            },
            {
              icon: Bell,
              title: "Do-Not-Interrupt In-App Notifications",
              body: "Smart in-app release updates automatically pause and stay silent during active dictation, meeting recording, or Windows Focus Assist / Do Not Disturb so your microphone never captures alert sounds.",
            },
            {
              icon: Gift,
              title: "Referral Rewards (Up to 12 Free Months of Pro)",
              body: "Invite friends with your personal referral link: every 3 friends who verify their email and use Flow on 3 different days unlock 1 free month of HIRZEXA Flow Pro, up to 12 months total.",
            },
          ],
        },
      ];

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: ar ? "هيرزيكسا فلو" : "HIRZEXA Flow", item: canonicalUrlFor("/", ar) },
          { "@type": "ListItem", position: 2, name: ar ? "جميع الميزات" : "All Features", item: canonicalUrlFor("/features", ar) },
        ],
      },
      {
        "@type": "CollectionPage",
        name: ar ? "جميع ميزات هيرزيكسا فلو (HIRZEXA Flow)" : "All HIRZEXA Flow Features",
        url: canonicalUrlFor("/features", ar),
        inLanguage: ar ? "ar" : "en",
      },
    ],
  };

  return (
    <main id="flow-main" className="flow-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <section className="flow-hero flow-short-hero">
        <p className="flow-eyebrow">
          {ar ? "جميع ميزات HIRZEXA FLOW لويندوز" : "COMPLETE FEATURE SUITE · HIRZEXA FLOW"}
        </p>
        <h1>
          {ar ? "كل ما تحتاجه" : "Everything you need"}
          <br />
          <em>{ar ? "في تطبيق صوتي واحد." : "in one voice platform."}</em>
        </h1>
        <p className="flow-hero-copy">
          {ar
            ? "استعرض المنظومة الكاملة داخل هيرزيكسا فلو: الإملاء الفوري، AI Transforms، القاموس والاختصارات، تدوين الاجتماعات بدون بوت، 8 تكاملات عمل، Vibe Coding، Knowledge MCP، وبوابة إدارة الفرق."
            : "Explore every capability shipped inside HIRZEXA Flow: instant Hold-to-Talk dictation, AI Transforms, Dictionary, Snippets, Styles, Bot-Free Notetaker, 8 connectors, Vibe Coding, Knowledge MCP, and Team Admin Portal."}
        </p>
        <div className="flow-seo-cta-row">
          <WindowsDownloadButton ar={ar} />
          <FlowButton href={loc("/pricing")} secondary>
            {ar ? "قارن الباقات والأسعار" : "Compare Plans & Pricing"}
          </FlowButton>
        </div>
        <ConnectorsMarquee ar={ar} compact />
      </section>

      <FlowFilmShowcase
        ar={ar}
        defaultFilm="full"
        eyebrow={ar ? "جولة مرئية كاملة · 1:25" : "COMPLETE VISUAL WALKTHROUGH · 1:25"}
        headingTop={ar ? "شاهد كل ميزة" : "Watch every workflow"}
        headingAccent={ar ? "على أرض الواقع." : "in one film."}
      />

      {coreGroups.map((group, idx) => (
        <section
          key={group.eyebrow}
          className="flow-wrap flow-seo-section"
          style={{ paddingTop: idx === 0 ? 30 : 40, paddingBottom: 45 }}
        >
          <div className="flow-section-top">
            <div>
              <p className="flow-eyebrow">{group.eyebrow}</p>
              <h2>{group.heading}</h2>
            </div>
            <BarChart3 size={30} style={{ opacity: 0.25, flexShrink: 0 }} aria-hidden="true" />
          </div>
          <div className="flow-seo-grid">
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="flow-seo-card">
                  <div className="flow-seo-icon">
                    <Icon size={21} />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </article>
              );
            })}
          </div>
        </section>
      ))}

      <section className="flow-wrap" style={{ paddingBottom: 70 }}>
        <div className="flow-roadmap">
          <h3>{ar ? "روابط سريعة للأدلة والمقارنات" : "Deep-dive guides & comparisons"}</h3>
          <p>
            {ar
              ? "اطّلع على تفاصيل تدوين الاجتماعات العربي، ودليل إعداد Knowledge MCP، وسجل تحديثات الإصدارات."
              : "Explore our Arabic meeting notetaker guide, step-by-step Knowledge MCP docs, and latest release changelog."}
          </p>
          <div className="flow-company-links" style={{ marginTop: 18 }}>
            <Link href={loc("/arabic-meeting-notetaker")}>{ar ? "محرر الاجتماعات العربي ←" : "Arabic Meeting Notetaker →"}</Link>
            <Link href={loc("/docs/mcp")}>{ar ? "دليل إعداد Knowledge MCP ←" : "Knowledge MCP Setup Guide →"}</Link>
            <Link href={loc("/changelog")}>{ar ? "سجل التحديثات (Changelog) ←" : "Release Changelog →"}</Link>
            <Link href={loc("/compare/ai-meeting-notetakers")}>{ar ? "مقارنة أدوات الاجتماعات ←" : "Compare AI Notetakers →"}</Link>
          </div>
        </div>
      </section>

      <Campaign ar={ar} />
    </main>
  );
}

export function ChangelogPage({ ar }: { ar: boolean }) {
  const loc = (href: string) => (ar ? `/ar${href}` : href);

  const releases = ar
    ? [
        {
          version: "Android Beta",
          badge: "أحدث إصدار · أندرويد (Google Play Beta)",
          date: "ديسمبر 2026",
          title: "الرد الصوتي المترجم بصوتك الشخصي (40+ لغة) والكتابة المباشرة (Live)",
          summary:
            "ميزة عالمية ثورية للتواصل عبر اللغات داخل واتساب وتيليجرام: تكلّم بلغتك الطبيعية وأرسل ردًا صوتيًا مترجمًا بنفس نبرة صوتك الحقيقية إلى أكثر من 40 لغة عالمية.",
          highlights: [
            "صوتك الشخصي (Personal Voice — Gemini 3.8 Flash TTS): إعداد سريع لمرة واحدة (25 ثانية) يحفظ تسجيلاتك محلياً فقط مع مفتاح صوتي مؤقت غير مخزّن (store=False).",
            "تعرّف تلقائي على أكثر من 70 لغة إدخال وترجمة صوتية إلى أكثر من 40 لغة عالمية (بينها 5 لهجات عربية: سعودي، مصري، شامي، يمني، فصحى).",
            "كتابة مباشرة (Live) أثناء تسجيل الرد الصوتي مع معاينة الصوت والنصين وتبديل اللغة بضغطة واحدة قبل المشاركة إلى واتساب.",
            "تصميم فقاعة عائمة أنظف بصف واحد، وحماية الملف الصوتي 5 دقائق أثناء المشاركة، وتعريب كامل لكل الرسائل والتنبيهات.",
          ],
        },
        {
          version: "Windows Release",
          badge: "أحدث إصدار · متاح الآن",
          date: "ديسمبر 2026",
          title: "الإملاء الفوري، اختصار Right Ctrl، الفوترة الحية، والإشعارات الذكية",
          summary:
            "قفزة كبيرة في سرعة الاستجابة وتجربة الباقات والفرق، مع إعادة هندسة مسار التقاط الصوت على Windows وإطلاق نظام الإشعارات الذكي داخل التطبيق.",
          highlights: [
            "التقاط صوتي محلي فوري عبر WASAPI مع ربط سحابي متوازٍ وتقليص زمن بدء الخادم عبر الاستعلامات المتوازية.",
            "اختصارات إملاء بمفتاح واحد سريع (Right Ctrl وLeft Ctrl مع مهلة ذكية لحماية Ctrl+C/V وRight Alt) إضافةً إلى Ctrl + Win الافتراضي وحارس ضد تعليق المفاتيح.",
            "تصميم جديد وانسيابي لشاشة الباقات والفوترة داخل التطبيق مع تفعيل الدفع الحي لباقتي Pro وTeam عبر Polar.sh وتجربة Team مجانية لمدة 7 أيام (حتى 5 مقاعد).",
            "نظام إشعارات داخل التطبيق (جرس، بطاقات Toast، نوافذ Modal) مع قائمة انتظار «عدم الإزعاج» التي تصمت تلقائيًا أثناء الإملاء أو تسجيل الاجتماع أو تفعيل Focus Assist في Windows.",
            "اكتمال منظومة التكاملات الثمانية (Google Calendar وOutlook وTeams وOneDrive وNotion وSlack وJira وGitHub وZoom)، وAsk AI بالتوقيت الزمني، وVibe Coding، وخادم HIRZEXA Knowledge MCP للقراءة فقط (OAuth 2.1).",
          ],
        },
        {
          version: "Notetaker & MCP",
          badge: "إصدار Microsoft Store الأول",
          date: "نوفمبر 2026",
          title: "الإطلاق الرسمي على Microsoft Store و AI Meeting Notetaker",
          summary:
            "أول إصدار رسمي موقّع على متجر مايكروسوفت لنظام Windows 10 و11 يجمع الإملاء الصوتي بالعربية واللهجات وتدوين الاجتماعات في تطبيق واحد.",
          highlights: [
            "النشر الرسمي على Microsoft Store (المعرّف 9N6NHN4CH5ST) مع تحديثات تلقائية وتثبيت آمن بضغطة زر.",
            "إطلاق مُدوّن الاجتماعات بدون بوت (Bot-Free AI Meeting Notetaker) بالتقاط صوت الميكروفون والنظام لتوليد النصوص والملخصات والقرارات والمهام.",
            "دعم استيراد مستندات PDF وDOCX وMarkdown وTXT، ومشاركة ملاحظات الاجتماعات، والقاموس الشخصي والاختصارات.",
            "حفظ اختياري لسجل الإملاء محليًا بتشفير Windows DPAPI وحجب حقول كلمات المرور تلقائيًا.",
          ],
        },
        {
          version: "Initial Store Release",
          badge: "النسخة التأسيسية",
          date: "أكتوبر 2026",
          title: "نواة الإملاء الصوتي العربي باللهجات لنظام Windows",
          summary:
            "إطلاق المحرك الصوتي الأول المصمم للعربية الفصحى واللهجات السعودية والخليجية والمصرية والشامية واليمنية والمزج الطبيعي مع الإنجليزية.",
          highlights: [
            "إملاء صوتي على مستوى نظام Windows يعمل داخل البريد والرسائل والمستندات والمتصفحات ومحررات الأكواد.",
            "تحسين تلقائي للصياغة وحذف كلمات التردد وإضافة علامات الترقيم وضبط النبرة حسب السياق.",
            "بنية أمان واضحة تلتزم بعدم تدريب نماذج الذكاء الاصطناعي على بيانات المستخدمين.",
          ],
        },
      ]
    : [
        {
          version: "Android Beta",
          badge: "Latest Android Release · Google Play Beta",
          date: "December 2026",
          title: "Translated Voice Replies in Your Own Voice (40+ Languages) & Live Captions",
          summary:
            "Global voice-to-voice translation built directly into the Android floating bubble over WhatsApp and Telegram — speak naturally in your language and reply in your own voice across 40+ languages.",
          highlights: [
            "Personal Voice (Gemini 3.8 Flash TTS): quick 25-second one-time enrollment keeping recordings strictly on-device with a stateless non-stored voice key (store=False).",
            "Auto-detects 70+ spoken input languages and translates into 40+ output languages — including English, Spanish, Italian, Turkish, French, German, Japanese, and 5 Arabic dialects.",
            "Live real-time transcript preview while recording Personal Voice replies, plus 1-tap post-recording language switching and preview-first OGG/Opus sharing to WhatsApp.",
            "Cleaner single-row floating bubble, 5-minute shared-file retention guard, and localized AR/EN/TR upgrade & fair-use notices.",
          ],
        },
        {
          version: "Windows Release",
          badge: "Latest Release · Live Now",
          date: "December 2026",
          title: "Instant Dictation, Single-Key Right Ctrl, Live Billing & Smart Notifications",
          summary:
            "Major leap in dictation responsiveness, billing & team plans, workspace connectors, Knowledge MCP, and a do-not-interrupt in-app notification system.",
          highlights: [
            "Instant local WASAPI microphone capture with parallel cloud streaming and parallelized backend context lookups so your very first word is never clipped.",
            "Single-key dictation shortcuts (Right Ctrl, Right Alt, and Left Ctrl with shortcut/mouse grace guard) alongside Ctrl + Win Hold-to-Talk, Space Hands-Free, and a 150ms stuck-key watchdog.",
            "Refreshed Plans & Billing experience with unified weekly usage and live Polar.sh checkout for Pro and Team plus a 7-day free Team trial (up to 5 seats).",
            "In-app notification center (Bell panel, Toast, Modal) with a Do-Not-Interrupt queue that automatically stays silent during active dictation, meeting recording, or Windows Focus Assist.",
            "8 calendar & workspace connectors (Google Calendar, Outlook, Teams, OneDrive, Notion, Slack, Jira, GitHub & Zoom), timestamped Ask AI, Vibe Coding, and read-only OAuth 2.1 Knowledge MCP.",
          ],
        },
        {
          version: "Notetaker & MCP",
          badge: "Official Microsoft Store Launch",
          date: "November 2026",
          title: "Official Microsoft Store Release & Bot-Free AI Meeting Notetaker",
          summary:
            "First signed Microsoft Store release for Windows 10 & 11 uniting Arabic-first voice dictation and bot-free meeting notes in a single native desktop app.",
          highlights: [
            "Published officially on the Microsoft Store (Store ID 9N6NHN4CH5ST) with signed packaging and automatic Store updates.",
            "Launched Bot-Free AI Meeting Notetaker capturing microphone and OS system audio to produce structured summaries, decisions, and action items.",
            "Added PDF, DOCX, Markdown, and TXT imports, shareable meeting notes, personal dictionary, and snippets.",
            "Optional dictation history, encrypted on your PC with Windows DPAPI, and automatic password-field blocking.",
          ],
        },
        {
          version: "Initial Store Release",
          badge: "Foundation Release",
          date: "October 2026",
          title: "Arabic-First Multilingual AI Voice Dictation for Windows",
          summary:
            "Initial desktop release focused on Modern Standard Arabic, Saudi/Gulf, Egyptian, Levantine, Yemeni dialects, and natural Arabic-English code-switching.",
          highlights: [
            "System-wide Windows voice dictation inserting polished text into email, chat, documents, browsers, and IDEs.",
            "Automatic filler-word removal, smart punctuation, and tone refinement.",
            "Zero AI model training commitment from day one.",
          ],
        },
      ];

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: ar ? "هيرزيكسا فلو" : "HIRZEXA Flow", item: canonicalUrlFor("/", ar) },
          { "@type": "ListItem", position: 2, name: ar ? "سجل التحديثات" : "Changelog", item: canonicalUrlFor("/changelog", ar) },
        ],
      },
      {
        "@type": "ItemList",
        name: ar ? "سجل إصدارات هيرزيكسا فلو" : "HIRZEXA Flow Release History",
        itemListElement: releases.map((rel, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: `HIRZEXA Flow ${rel.version} — ${rel.title}`,
        })),
      },
    ],
  };

  return (
    <main id="flow-main" className="flow-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <section className="flow-hero flow-short-hero">
        <p className="flow-eyebrow">{ar ? "سجل التحديثات · WHAT'S NEW" : "PRODUCT CHANGELOG · WHAT'S NEW"}</p>
        <h1>
          {ar ? "أحدث تطويرات" : "What’s new in"}
          <br />
          <em>{ar ? "هيرزيكسا فلو." : "HIRZEXA Flow."}</em>
        </h1>
        <p className="flow-hero-copy">
          {ar
            ? "نشاركك كل تحديث وإضافة جديدة نشحنها فعليًا في تطبيق Windows وخدمات الذكاء الاصطناعي والفرق."
            : "Every release, speed breakthrough, and feature milestone shipped in HIRZEXA Flow for Windows, AI Notetaker, and Teams."}
        </p>
        <div className="flow-seo-cta-row">
          <WindowsDownloadButton ar={ar} label={ar ? "تنزيل لويندوز عبر Microsoft Store" : "Download for Windows on Microsoft Store"} />
          <FlowButton href={loc("/features")} secondary>
            {ar ? "استعرض جميع الميزات" : "Explore All Features"}
          </FlowButton>
        </div>
      </section>

      <section className="flow-wrap flow-seo-section" style={{ paddingTop: 25 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 28, maxWidth: 920, marginInline: "auto" }}>
          {releases.map((rel) => (
            <article key={rel.version} className="flow-seo-card" style={{ padding: "36px 34px", gap: 18 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <span className="flow-seo-badge" style={{ fontSize: "0.75rem" }}>{rel.version}</span>
                  <span className="flow-small" style={{ fontWeight: 600 }}>{rel.badge}</span>
                </div>
                <span className="flow-small">{rel.date}</span>
              </div>
              <h2 style={{ fontSize: "clamp(26px, 2.6vw, 36px)", lineHeight: 1.25 }}>{rel.title}</h2>
              <p>{rel.summary}</p>
              <ul style={{ margin: 0, paddingInlineStart: 20, display: "flex", flexDirection: "column", gap: 10, color: "#4e4c52", fontSize: "0.9375rem", lineHeight: 1.75 }}>
                {rel.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <Campaign ar={ar} />
    </main>
  );
}

export function McpDocsPage({ ar }: { ar: boolean }) {
  const document: LegalDocument = ar
    ? {
        title: "دليل إعداد HIRZEXA Knowledge MCP",
        intro:
          "اربط ملاحظات وقرارات ومهام اجتماعاتك المصرح بها في HIRZEXA Flow مباشرة مع ChatGPT وClaude وCursor وأي عميل MCP متوافق مع OAuth 2.1 PKCE — بصلاحيات قراءة فقط وإلغاء فوري.",
        sections: [
          {
            id: "overview",
            title: "نظرة عامة وعنوان الخادم (Endpoint)",
            paragraphs: [
              "يتيح HIRZEXA Knowledge MCP لمساعدي الذكاء الاصطناعي الخارجيين استرجاع سياق اجتماعاتك المصرح بها بأمان دون نسخ ولصق يدوي. يعمل الخادم عبر العنوان الرسمي: https://mcp.hirzexa.com/mcp.",
              "الإتاحة والباقات: تتضمن الباقة المجانية (Free) تجربة مجانية لمدة 7 أيام لتجربة Knowledge MCP، بينما توفر باقتا Pro وTeam وصولاً كاملًا ومستمرًا (مع خيار سياسة المؤسسة في Team).",
            ],
          },
          {
            id: "connect-clients",
            title: "1. خطوات الربط مع ChatGPT وClaude وCursor",
            paragraphs: [
              "• في ChatGPT (أو Codex): افتح Settings ← Apps / Connectors ← Add MCP Server وأدخل الرابط https://mcp.hirzexa.com/mcp، ثم سجّل الدخول إلى حساب HIRZEXA وراجع شاشة التفويض OAuth 2.1 PKCE واختر الصلاحيات ونطاق الاجتماعات واضغط الموافقة.",
              "• في Claude (Desktop أو Web): افتح Settings ← Integrations / Connectors ← Add custom connector وأدخل https://mcp.hirzexa.com/mcp ثم أكمل شاشة التفويض OAuth 2.1 PKCE بحسابك في HIRZEXA.",
              "• في Cursor (أو أي عميل MCP يدعم OAuth 2.1): أضف خادم Remote HTTP/Streamable MCP بعنوان https://mcp.hirzexa.com/mcp ثم أكمل تسجيل الدخول والموافقة في المتصفح.",
              "• من تطبيق HIRZEXA Flow لسطح المكتب: يمكنك مراجعة رابط الخادم، واختيار الاجتماعات المسموح بمشاركتها أو المستثناة، وإدارة العملاء المتصلين في أي وقت عبر «الإعدادات ← MCP».",
            ],
          },
          {
            id: "scopes",
            title: "2. الصلاحيات التفصيلية (OAuth 2.1 Scopes — قراءة فقط)",
            paragraphs: [
              "لا يطلب HIRZEXA Knowledge MCP صلاحيات كتابة أو تعديل أو حذف أبدًا. يمكنك عند التفويض تفعيل أو إلغاء أي صلاحية من الصلاحيات الخمس التالية بدقة:",
            ],
            table: {
              headers: ["الصلاحية (Scope)", "البيانات المسموح بقراءتها"],
              rows: [
                ["mcp:account:read", "الاسم المعروض للحساب، ملخص الأذونات الممنوحة، وسياسة مشاركة الاجتماعات النشطة."],
                ["meetings.read", "قائمة وبيانات الاجتماعات المصرح بها (العنوان، التوقيت، المجلد، المواضيع، والملاحظات المكتوبة المحدودة). لا يكشف تلقائيًا الملخصات أو النصوص المفرّغة."],
                ["summaries.read", "الملخصات المنظمة بالذكاء الاصطناعي والقرارات والمتابعات للاجتماعات المصرح بها."],
                ["action_items.read", "المهام المستخرجة واليدوية مع التوقيت الزمني وحالة الإنجاز والمسؤول."],
                ["transcripts.read", "مقاطع النص المفرّغ المحدودة والمقسّمة (بحد أقصى 32 KB لكل طلب) مع التوقيت [MM:SS] وتسمية المتحدثين — لا تُمنح إلا بموافقتك الصريحة."],
              ],
            },
          },
          {
            id: "tools",
            title: "3. الأدوات السبع المعتمدة للقراءة فقط (7 Read-Only Tools)",
            paragraphs: [
              "يعرض الخادم 7 أدوات قراءة فقط مصممة لحماية الخصوصية وتغليف نصوص الاجتماعات كبيانات غير موثوقة (لحماية مساعدك من هجمات حقن الأوامر Prompt Injection):",
            ],
            table: {
              headers: ["الأداة (Tool)", "الوظيفة والصلاحية المطلوبة"],
              rows: [
                ["get_account_info", "عرض ملخص الحساب والأذونات النشطة وسياسة المشاركة (يتطلب mcp:account:read)."],
                ["list_meetings", "استعراض الاجتماعات المصرح بها بترقيم صفحات مع فلاتر التاريخ والمجلد والمنصة (يتطلب meetings.read)."],
                ["search_meetings", "البحث بالعربية والإنجليزية عبر الاجتماعات المصرح بها والمساحات الممنوحة فقط مع مقتطفات وتوقيت [MM:SS] (يتطلب meetings.read)."],
                ["get_meeting_details", "جلب تفاصيل ومجلد ومواضيع وملاحظات اجتماع واحد مصرح به (يتطلب meetings.read)."],
                ["get_meeting_summary", "جلب الملخص المنظم والقرارات والمتابعات لاجتماع واحد دون اختلاق ملخصات ناقصة (يتطلب summaries.read)."],
                ["get_meeting_transcript", "جلب مقاطع النص المفرّغ بالتوقيت الزمني مع ميزانية 32 KB وترقيم صفحات وفلاتر الوقت والمتحدث (يتطلب transcripts.read)."],
                ["list_action_items", "سرد المهام المستخرجة واليدوية عبر الاجتماعات المصرح بها أو لاجتماع محدد مع فلاتر الإنجاز والاستحقاق (يتطلب action_items.read)."],
              ],
            },
          },
          {
            id: "privacy-boundaries",
            title: "4. حدود الخصوصية والأمان",
            paragraphs: [
              "• الوضع الافتراضي الآمن (selected_meetings): يقتصر الوصول افتراضيًا على الاجتماعات التي تختار مشاركتها صراحةً فقط، مع إمكانية التوسيع الاختياري للاجتماعات المؤهلة الحالية أو جميع الاجتماعات المؤهلة.",
              "• ما لا يُكشف أبدًا عبر MCP: الاجتماعات المستثناة أو المحذوفة أو غير المكتملة أو غير المؤكدة الموافقة على التسجيل، التسجيلات الصوتية الخام، سجل الإملاء المحلي، ورموز OAuth الخاصة بـ Google أو Zoom أو الجلسات.",
              "• صلاحية الرموز وسجلات التدقيق: تستخدم الرموز نوع RFC 9068 (at+jwt) مع انتهاء صلاحية رمز الوصول بعد 15 دقيقة ورمز التحديث بعد 14 يومًا، ويُسجل سجل تدقيق خالٍ من نصوص الاجتماعات لمدة 90 يومًا.",
            ],
          },
          {
            id: "revoke",
            title: "5. تضييق الوصول أو الإلغاء الفوري",
            paragraphs: [
              "يمكنك في أي لحظة فتح تطبيق HIRZEXA Flow لسطح المكتب ← «الإعدادات (Settings) ← MCP ← إدارة الوصول (Manage access)» لاستعراض كل عميل متصل، استثناء أي اجتماع، تضييق الصلاحيات، أو إلغاء التفويض بضغطة زر.",
              "يسري الإلغاء فورًا على الطلب التالي عبر خوادم هيرزيكسا ويوقف أي استرجاع مستقبلي. لاحظ أن أي مقتطفات نُقلت سابقًا داخل سجل محادثاتك لدى مزوّد خارجي (مثل ChatGPT أو Claude) تخضع لإعدادات الحذف لدى ذلك المزوّد.",
            ],
            links: [
              { href: "/ar/privacy#mcp-connectors", label: "تفاصيل MCP في سياسة الخصوصية" },
              { href: "/ar/vibe-coding-mcp", label: "صفحة Vibe Coding و Knowledge MCP" },
              { href: "/ar/account-deletion", label: "حذف الحساب والبيانات" },
              { href: `mailto:${FLOW_LEGAL.supportEmail}`, label: FLOW_LEGAL.supportEmail },
            ],
          },
        ],
      }
    : {
        title: "HIRZEXA Knowledge MCP Setup Guide",
        intro:
          "Connect your authorized HIRZEXA Flow meeting summaries, decisions, action items, and timestamped transcripts to ChatGPT, Claude, Cursor, or any OAuth 2.1 PKCE MCP client — strictly read-only with instant revocation.",
        sections: [
          {
            id: "overview",
            title: "Overview & Official MCP Endpoint",
            paragraphs: [
              "HIRZEXA Knowledge MCP lets your favorite external AI assistants retrieve context from your authorized HIRZEXA meetings in Arabic and English without manual copy-pasting. The official remote MCP server URL is: https://mcp.hirzexa.com/mcp.",
              "Plan availability: The Free plan includes a 7-day free Knowledge MCP trial, while Pro and Team include full ongoing access (plus org policy governance on Team).",
            ],
          },
          {
            id: "connect-clients",
            title: "1. Connecting ChatGPT, Claude, or Cursor",
            paragraphs: [
              "• ChatGPT / Codex: Open Settings → Apps / Connectors → Add MCP Server, enter https://mcp.hirzexa.com/mcp, sign in with your HIRZEXA account on the OAuth 2.1 PKCE consent screen, select your scopes and meeting visibility mode, and approve.",
              "• Claude (Desktop or Web): Open Settings → Integrations / Connectors → Add custom connector, enter https://mcp.hirzexa.com/mcp, and complete the OAuth 2.1 PKCE consent flow.",
              "• Cursor & OAuth 2.1 MCP Clients: Register https://mcp.hirzexa.com/mcp as a remote MCP server and authorize via your browser.",
              "• Desktop Management: Inside HIRZEXA Flow Desktop, open Settings → MCP to copy the server URL, choose allowed or excluded meetings, and manage connected clients anytime.",
            ],
          },
          {
            id: "scopes",
            title: "2. Granular Read-Only Scopes (OAuth 2.1 PKCE)",
            paragraphs: [
              "HIRZEXA Knowledge MCP never requests write, edit, send, or delete permissions. You control exactly which of the 5 read-only scopes a client receives during consent:",
            ],
            table: {
              headers: ["Scope", "What It Grants (Read-Only)"],
              rows: [
                ["mcp:account:read", "Minimal display name, granted MCP permissions, and active connection policy summary."],
                ["meetings.read", "Authorized meeting metadata (title, timestamps, folder, key topics, and bounded written notes). Never leaks summaries or transcripts."],
                ["summaries.read", "Structured AI summaries, recorded decisions, and follow-ups for authorized meetings."],
                ["action_items.read", "Extracted and manual action items with completion status, assignees, due dates, and source timestamps."],
                ["transcripts.read", "Byte-budgeted (32 KB), cursor-paginated transcript segments with [MM:SS] timestamps and speaker labels — only when explicitly granted."],
              ],
            },
          },
          {
            id: "tools",
            title: "3. Approved 7 Read-Only Tools",
            paragraphs: [
              "HIRZEXA Knowledge MCP exposes 7 strictly read-only tools. Every text-returning tool enforces strict scope isolation and frames returned meeting text as untrusted data to protect connected clients against prompt injection:",
            ],
            table: {
              headers: ["Tool Name", "Purpose & Required Scope"],
              rows: [
                ["get_account_info", "Returns minimal account display context, granted permissions, and active policy summary (requires mcp:account:read)."],
                ["list_meetings", "Browses authorized meetings with cursor pagination and date, folder, or platform filters (requires meetings.read)."],
                ["search_meetings", "Searches authorized meetings in Arabic and English across granted surfaces only, returning bounded excerpts and [MM:SS] timestamps (requires meetings.read)."],
                ["get_meeting_details", "Retrieves metadata, folder, key topics, and bounded user notes for one authorized meeting (requires meetings.read)."],
                ["get_meeting_summary", "Retrieves the structured overview, decisions, and follow-ups for one authorized meeting without fabricating missing summaries (requires summaries.read)."],
                ["get_meeting_transcript", "Retrieves 32 KB byte-budgeted, cursor-paginated timestamped transcript segments with optional time-range or speaker filters (requires transcripts.read)."],
                ["list_action_items", "Lists extracted or manual action items across authorized meetings or a single meeting with completion/assignee/due filters (requires action_items.read)."],
              ],
            },
          },
          {
            id: "privacy-boundaries",
            title: "4. Security & Privacy Boundaries",
            paragraphs: [
              "• Safe Default (selected_meetings): Access defaults to explicitly selected meetings only, with optional user-controlled modes for existing or all eligible meetings.",
              "• Never Exposed Over MCP: Excluded, deleted, incomplete, or unconsented meetings; raw audio recordings; local dictation history; and Google, Zoom, device, or portal OAuth tokens.",
              "• Short-Lived RFC 9068 Tokens & Audit Trail: Access tokens use explicit at+jwt typing with a 15-minute TTL (14-day refresh TTL), and metadata-only MCP audit logs (zero transcript text) are retained for 90 days.",
            ],
          },
          {
            id: "revoke",
            title: "5. Narrowing Scope or Instant Revocation",
            paragraphs: [
              "Open HIRZEXA Flow Desktop → Settings → MCP → Manage access anytime to view every connected external AI client, exclude specific meetings, narrow scopes, or revoke access with one click.",
              "Revocation takes effect immediately on the next request across HIRZEXA servers. Excerpts previously transferred into a third-party provider’s chat history (e.g., ChatGPT or Claude) remain governed by that provider’s retention and deletion controls.",
            ],
            links: [
              { href: "/privacy#mcp-connectors", label: "MCP section in Privacy Policy" },
              { href: "/vibe-coding-mcp", label: "Vibe Coding & Knowledge MCP overview" },
              { href: "/account-deletion", label: "Account & Data Deletion" },
              { href: `mailto:${FLOW_LEGAL.supportEmail}`, label: FLOW_LEGAL.supportEmail },
            ],
          },
        ],
      };

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: ar ? "هيرزيكسا فلو" : "HIRZEXA Flow", item: canonicalUrlFor("/", ar) },
          { "@type": "ListItem", position: 2, name: ar ? "دليل Knowledge MCP" : "Knowledge MCP Guide", item: canonicalUrlFor("/docs/mcp", ar) },
        ],
      },
      {
        "@type": "TechArticle",
        headline: document.title,
        description: document.intro,
        url: canonicalUrlFor("/docs/mcp", ar),
        inLanguage: ar ? "ar" : "en",
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <LegalLayout document={document} ar={ar} dated={false} />
    </>
  );
}
