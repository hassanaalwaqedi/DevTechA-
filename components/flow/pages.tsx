import Link from "next/link";
import { Mic, Languages, LockKeyhole, NotebookPen, AudioLines, SlidersHorizontal, Zap, Code2, Link2, ShieldCheck } from "lucide-react";
import { Campaign, FlowButton, Photo, VoiceCapsule, Waveform, WindowsDownloadButton } from "./primitives";
import { ConnectorsMarquee } from "./connectors-marquee";
import { FAQ, MeetingDemo, ProductScreenshot, Professionals, Storytelling, TextRibbon } from "./experiences";
import { FlowFilmShowcase, FlowSpotlightClip } from "./flow-film-showcase";
import { GoogleIntegrationSection } from "./google-integration";
import { ArabicHero } from "./arabic-hero";

export function DictationPage({ ar }: { ar: boolean }) {
  const loc = (href: string) => (ar ? `/ar${href}` : href);
  const capabilities = ar
    ? [
        {
          icon: Zap,
          title: "إملاء صوتي فوري بنقرة اختصار",
          body: "اضغط مع الاستمرار على Ctrl + Win أو مفتاح واحد مثل Right Ctrl أو Right Alt ليفتح الميكروفون محليًا فورًا بلا أي تأخير، مع وضع Hands-Free بضغط Space.",
          href: loc("/windows-ai-dictation"),
          cta: "تعرّف على إملاء ويندوز الفوري ←",
        },
        {
          icon: NotebookPen,
          title: "أفضل محرر ومُدوّن اجتماعات أونلاين عربي (بدون بوت)",
          body: "فرّغ ولخّص اجتماعات Zoom وGoogle Meet وMicrosoft Teams بالعربية واللهجات مع Ask AI بالتوقيت الزمني وتصدير بضغطة زر دون إدخال أي بوت محرج للمكالمة.",
          href: loc("/arabic-meeting-notetaker"),
          cta: "اكتشف مُدوّن الاجتماعات العربي ←",
        },
        {
          icon: Code2,
          title: "Vibe Coding و Knowledge MCP للمطورين والمحترفين",
          body: "تحدّث بالكود مع تاق @file ورموز المشروع داخل Cursor وVS Code وWindsurf وJetBrains، واربط ملاحظات اجتماعاتك بأمان مع ChatGPT وClaude وCursor.",
          href: loc("/vibe-coding-mcp"),
          cta: "استكشف Vibe Coding و MCP ←",
        },
        {
          icon: AudioLines,
          title: "رد صوتي مترجم بصوتك الشخصي (40+ لغة) داخل واتساب",
          body: "ميزة عالمية لأندرويد: تكلّم بأي من 70+ لغة مع كتابة مباشرة (Live)، وأرسل ردًا صوتيًا مترجمًا بنفس نبرة صوتك الحقيقية إلى أكثر من 40 لغة في واتساب وتيليجرام دون مغادرة المحادثة.",
          href: loc("/voice-reply"),
          cta: "اكتشف الرد الصوتي بصوتك (40+ لغة) ←",
        },
        {
          icon: ShieldCheck,
          title: "خصوصية واضحة: تعرف أين يذهب صوتك",
          body: "يُرسل صوتك عبر اتصال مشفر إلى خادم HIRZEXA وGoogle Gemini لتحويله إلى نص وترتيبه. لا نحفظ صوت الإملاء ولا نصه في قاعدة بياناتنا، بل بيانات الاستخدام فقط، مثل المدة وعدد الكلمات. وسجل الإملاء اختياري، ويُحفظ مشفرًا على جهازك.",
          href: loc("/security"),
          cta: "اقرأ تفاصيل الأمان والخصوصية ←",
        },
      ]
    : [
        {
          icon: Zap,
          title: "Instant Hold-to-Talk Dictation",
          body: "Hold Ctrl + Win or a single key (Right Ctrl, Left Ctrl, or Right Alt) for instant local mic capture with zero wait — plus one-tap Space for Hands-Free mode.",
          href: loc("/windows-ai-dictation"),
          cta: "Explore Windows AI Dictation →",
        },
        {
          icon: NotebookPen,
          title: "Bot-Free Arabic & Multilingual AI Meeting Notetaker",
          body: "Transcribe and summarize Zoom, Google Meet, and Microsoft Teams calls in Arabic dialects & English with timestamped Ask AI — no awkward bot joining your meetings.",
          href: loc("/arabic-meeting-notetaker"),
          cta: "Explore Arabic Meeting Notetaker →",
        },
        {
          icon: Code2,
          title: "Vibe Coding & Read-Only Knowledge MCP",
          body: "Dictate directly into Cursor, VS Code, Windsurf & JetBrains with live @file mentions and code symbols, and connect your meeting notes to ChatGPT, Claude & Cursor via OAuth 2.1 MCP.",
          href: loc("/vibe-coding-mcp"),
          cta: "Explore Vibe Coding & MCP →",
        },
        {
          icon: AudioLines,
          title: "Translated Voice Replies in Your Own Voice (40+ Languages)",
          body: "Speak naturally in any of 70+ auto-detected languages on Android with live captions and send a translated WhatsApp voice note that sounds like you across 40+ global languages.",
          href: loc("/voice-reply"),
          cta: "Explore Personal Voice Reply (40+ Languages) →",
        },
        {
          icon: ShieldCheck,
          title: "Clear privacy: know where your voice goes",
          body: "Your voice is sent over an encrypted connection to HIRZEXA's server and Google Gemini to be turned into clean text. We do not store dictation audio or text in our database, only usage data such as duration and word count. Dictation history is optional and stays encrypted on your PC.",
          href: loc("/security"),
          cta: "Read Security & Privacy →",
        },
      ];

  return <main id="flow-main" className="flow-page">{ar ? <><ArabicHero /><ConnectorsMarquee ar={true} compact /></> : <section className="flow-hero"><p className="flow-eyebrow">INSTANT VOICE DICTATION · BOT-FREE AI NOTETAKER</p><h1>Speak naturally.<br /><em>Work effortlessly.</em></h1><p className="flow-hero-copy">Arabic-first and multilingual AI voice dictation and bot-free meeting notetaker for Windows — with instant Hold-to-Talk, Ask AI, 8 workspace connectors, Vibe Coding &amp; Knowledge MCP.</p><div className="flow-seo-cta-row"><WindowsDownloadButton ar={false} /><FlowButton href="/features" secondary>Explore all features</FlowButton></div><p className="flow-platform-note">Free on Windows via Microsoft Store · Android in closed beta · macOS &amp; iOS planned</p><TextRibbon ar={false} /><ConnectorsMarquee ar={false} compact /></section>}
    <FlowFilmShowcase ar={ar} defaultFilm="quick" />
    <section className="flow-speed" data-flow-dark><div className="flow-wrap"><div className="flow-section-top"><div><p className="flow-eyebrow">{ar ? "دع أفكارك تنطلق" : "KEEP UP WITH YOUR THOUGHTS"}</p><h2>{ar ? "تحدث أسرع" : "Speak faster"}<br /><em>{ar ? "مما تكتب." : "than you type."}</em></h2></div><p>{ar ? "اضغط Ctrl + Win أو Right Ctrl وابدأ الحديث خلال أجزاء من الثانية. لا تختصر فكرتك لتناسب سرعة أصابعك — دع فلو يصوغها فورًا." : "Hold Ctrl + Win or Right Ctrl and start speaking in milliseconds. Your best ideas don’t arrive one keystroke at a time — say what you mean and let Flow polish the words."}</p></div><div className="flow-speed-scene"><Photo src="dictation/01-speed" alt={ar ? "صورة مولدة لمحترف سعودي يتحدث أثناء العمل على حاسوبه في الرياض" : "Generated scene of a Saudi professional speaking while working on a laptop in Riyadh"} /><div className="flow-speed-quote"><span>{ar ? "من حديثك إلى رسالتك" : "From a thought to a message"}</span><p>{ar ? "لنحوّل هذه الفكرة إلى شيء رائع." : "Let’s turn this idea into something great."}</p><VoiceCapsule ar={ar} /></div><svg viewBox="0 0 1200 500" className="flow-photo-curve" aria-hidden="true"><defs><path id="speed-curve" d="M -90 390 Q 270 70 650 340 T 1380 150" /></defs><text fill="#F3B8D2" fontSize="34"><textPath href="#speed-curve" startOffset="0">{ar ? "أفكارك تبدأ بصوتك.　أفكارك تبدأ بصوتك.　أفكارك تبدأ بصوتك." : "A little less typing. A little more living.　A little less typing. A little more living."}<animate attributeName="startOffset" from="-700" to="0" dur="30s" repeatCount="indefinite" /></textPath></text></svg></div></div></section>
    <Storytelling ar={ar} />
    <section className="flow-wrap flow-seo-section" style={{ paddingTop: 20 }}>
      <div className="flow-section-top">
        <div>
          <p className="flow-eyebrow">{ar ? "منظومة متكاملة في تطبيق واحد" : "ONE PLATFORM FOR VOICE & MEETINGS"}</p>
          <h2>{ar ? "أكثر من مجرد إملاء." : "More than dictation."}<br /><em>{ar ? "ذكاء كامل ليوم عملك." : "Complete voice intelligence."}</em></h2>
        </div>
        <p>{ar ? "بدل الاشتراك في 3 أدوات منفصلة، يجمع HIRZEXA Flow الإملاء الفوري وتدوين الاجتماعات بدون بوت وVibe Coding و8 تكاملات عمل وKnowledge MCP في تطبيق واحد." : "Instead of paying for three separate tools, HIRZEXA Flow unifies instant dictation, bot-free AI meeting notes, Vibe Coding, 8 workspace connectors, and Knowledge MCP in one native Windows app."}</p>
      </div>
      <div className="flow-seo-grid flow-seo-grid-2">
        {capabilities.map((cap) => {
          const Icon = cap.icon;
          return (
            <article key={cap.title} className="flow-seo-card">
              <div className="flow-seo-icon"><Icon size={22} /></div>
              <h3>{cap.title}</h3>
              <p>{cap.body}</p>
              <Link href={cap.href} className="flow-text-link" style={{ marginTop: "auto" }}>{cap.cta}</Link>
            </article>
          );
        })}
      </div>
      <div className="flow-roadmap" style={{ marginTop: 28 }}>
        <h3>{ar ? "اكتشف الحلول اليومية والأدلة العملية" : "Explore everyday workflows & practical guides"}</h3>
        <div className="flow-company-links" style={{ marginTop: 14 }}>
          <Link href={loc("/voice-reply")}>{ar ? "الرد الصوتي المترجم بصوتك الشخصي (40+ لغة) ←" : "Translated Voice Replies in Your Own Voice (40+ Languages) →"}</Link>
          <Link href={loc("/meeting-minutes")}>{ar ? "كتابة محضر اجتماع بالذكاء الاصطناعي ←" : "AI Arabic Meeting Minutes →"}</Link>
          <Link href={loc("/android")}>{ar ? "أندرويد: الكتابة بالصوت وترجمة واتساب (40 لغة) ←" : "Android: 40-Language WhatsApp Voice Translator →"}</Link>
          <Link href={loc("/voice-to-text")}>{ar ? "تحويل الصوت إلى نص في Word باللهجات ←" : "Voice-to-Text in Word & Dialects →"}</Link>
          <Link href={loc("/students-lectures")}>{ar ? "تلخيص المحاضرات وملفات PDF للطلاب ←" : "Lecture & PDF Summaries for Students →"}</Link>
          <Link href={loc("/guides")}>{ar ? "جميع الأدلة العملية (كيف...؟) ←" : "All Practical How-To Guides →"}</Link>
        </div>
      </div>
    </section>
    <section className="flow-work flow-wrap"><div className="flow-section-top"><div><p className="flow-eyebrow">{ar ? "من أول رسالة إلى آخر فكرة" : "FROM YOUR FIRST EMAIL TO YOUR LAST IDEA"}</p><h2>{ar ? "ينسجم مع" : "Built around"}<br /><em>{ar ? "طريقة عملك." : "how you work."}</em></h2></div><p>{ar ? "رسائل، تقارير، توثيق، تحويلات نصية بالذكاء الاصطناعي (AI Transforms) وملاحظات اجتماعات — كلها بصوتك." : "Emails, reports, code documentation, one-click AI Transforms, and meeting follow-ups — all driven effortlessly by your voice."}</p></div><div className="flow-work-layout"><Photo src="dictation/20-workday" alt={ar ? "مشهد مولد لمهنية عربية تراجع تقريرًا في مكتب هادئ" : "Generated editorial scene of an Arab professional reviewing a report in a quiet office"} /><div className="flow-work-copy"><span className="flow-paper-label">{ar ? "مسودة رسالة · مثال توضيحي" : "EMAIL DRAFT · ILLUSTRATIVE EXAMPLE"}</span><h3>{ar ? "الفكرة واضحة." : "The thought is there."}<br /><em>{ar ? "والكلمات تأتي بسهولة." : "The words follow."}</em></h3><p>{ar ? "مرحبًا، أرفقت النسخة المحدّثة من العرض. يسعدني سماع ملاحظاتكم قبل اجتماعنا القادم." : "Hi team, I’ve attached the updated proposal. I’d love your feedback before our next meeting."}</p><VoiceCapsule ar={ar} /><div className="flow-usecase-list">{(ar ? ["رسائل احترافية", "تقارير ومقترحات", "توثيق و Vibe Coding", "AI Transforms وترجمة فورية"] : ["Professional emails", "Reports & proposals", "Vibe Coding & docs", "AI Transforms & cleanup"]).map(x => <span key={x}>{x}</span>)}</div></div></div><ProductScreenshot ar={ar} /></section>
    <Professionals ar={ar} /><GoogleIntegrationSection ar={ar} /><FAQ ar={ar} /><Campaign ar={ar} />
  </main>;
}

export function NotetakerPage({ ar }: { ar: boolean }) {
  const loc = (href: string) => (ar ? `/ar${href}` : href);
  const stories = ar ? [
    ["15-online", "حاضر في الاجتماع، بدون أي بوت محرج.", "التقط صوت الميكروفون والنظام مباشرة على ويندوز مع Zoom وGoogle Meet وMicrosoft Teams والاجتماعات الحضورية (بموافقة المشاركين) — دون إدخال بوت غريب يحرج عملاءك."],
    ["16-discussion", "ملخصات وقرارات ومهام تفهم لهجتك.", "يفهم الفصحى والسعودية والخليجية والمصرية والشامية واليمنية والمزج مع الإنجليزية، ويحوّل حتى ساعتين من النقاش إلى ملخص منظم، قرارات، مهام، وتسمية متحدثين مع حل تلقائي للاجتماعات المتداخلة."],
    ["21-review", "اسأل اجتماعاتك وصدّر لعملك بضغطة زر.", "استخدم Ask AI للحصول على إجابات مرتبطة بالتوقيت الزمني (Timestamps)، استورد ملفات PDF وDOCX وMD وTXT، وصدّر نتائجك إلى Notion وSlack وJira وGitHub وOneDrive أو اربطها بـ ChatGPT وClaude وCursor عبر Knowledge MCP."],
  ] : [
    ["15-online", "Present in every call — zero awkward bots.", "Capture microphone and system audio natively on Windows across Zoom, Google Meet, Microsoft Teams, and in-person meetings (with participant consent) without inviting a distracting bot into your calls."],
    ["16-discussion", "Summaries, decisions & tasks in Arabic dialects & English.", "Handles Modern Standard Arabic, Gulf/Saudi, Egyptian, Levantine, Yemeni, English, and mixed bilingual discussions — generating structured summaries, decisions, action items, speaker naming, and overlapping meeting resolution for up to 2-hour sessions."],
    ["21-review", "Ask AI with timestamps & 1-click workspace export.", "Query your meeting history with timestamp-cited answers, import PDF (up to 120 pages on Pro), DOCX, MD, and TXT files, export in one click to Notion, Slack, Jira, GitHub & OneDrive, or connect ChatGPT, Claude & Cursor via Knowledge MCP."],
  ];
  return <main id="flow-main" className="flow-page"><section className="flow-hero flow-note-hero"><p className="flow-eyebrow">{ar ? "هيرزيكسا فلو · أفضل محرر ومُدوّن اجتماعات أونلاين عربي بدون بوت" : "HIRZEXA FLOW · BOT-FREE AI MEETING NOTETAKER"}</p><h1>{ar ? "ركّز على الاجتماع." : "Be in the meeting."}<br /><em>{ar ? "واترك التدوين لنا." : "Leave the notes to us."}</em></h1><p className="flow-hero-copy">{ar ? <>تفريغ وتلخيص اجتماعات <bdi>Zoom</bdi> و <bdi>Google Meet</bdi> و <bdi>Microsoft Teams</bdi> بالعربية واللهجات والإنجليزية بدون بوت، مع <bdi>Ask AI</bdi> بالتوقيت وتصدير مباشر إلى أدوات عملك.</> : "Bot-free AI transcription, structured summaries, Ask AI with timestamp citations, and 1-click export across Zoom, Google Meet, and Microsoft Teams — built for Arabic dialects & English."}</p><div className="flow-seo-cta-row"><WindowsDownloadButton ar={ar} /><FlowButton href={loc("/compare/ai-meeting-notetakers")} secondary>{ar ? <>قارن مع <bdi>Fireflies</bdi> و <bdi>Otter</bdi></> : "Compare vs Fireflies & Otter"}</FlowButton></div><p className="flow-platform-note">{ar ? "متاح مجانًا على ويندوز · بدون بوت داخل المكالمة · 8 تكاملات و Knowledge MCP" : "Free on Windows · Bot-free OS audio capture · 8 connectors & Knowledge MCP"}</p><ConnectorsMarquee ar={ar} /><MeetingDemo ar={ar} /></section><FlowSpotlightClip ar={ar} variant="notetaker" /><section className="flow-note-dark" data-flow-dark><div className="flow-wrap"><p className="flow-eyebrow">{ar ? "دع الحوار يأخذ مساحته" : "MAKE SPACE FOR THE CONVERSATION"}</p><h2>{ar ? "أقل انشغالًا بالتدوين." : "Less taking notes."}<br /><em>{ar ? "أكثر حضورًا للأفكار." : "More making connections."}</em></h2><Photo src="notetaker/14-meeting" alt={ar ? "صورة مولدة لفريق سعودي يناقش أفكارًا في غرفة اجتماعات حديثة" : "Generated editorial scene of Saudi professionals in a contemporary meeting room"} /></div></section><div className="flow-wrap">{stories.map(([asset, title, copy], i) => <section className={`flow-editorial${i % 2 ? " reverse" : ""}`} key={asset}><Photo src={`notetaker/${asset}`} alt={ar ? `صورة مولدة توضيحية: ${title}` : `Generated illustrative workplace scene: ${title}`} /><div><p className="flow-eyebrow">{ar ? "مساحة للأفكار" : "BOT-FREE MEETING INTELLIGENCE"}</p><h2>{title}</h2><p>{copy}</p></div></section>)}<div className="flow-roadmap"><h3>{ar ? "قارن واكتشف المزيد عن تدوين الاجتماعات" : "Compare & explore more meeting workflows"}</h3><p>{ar ? "تعمل ميزات التدوين بدون بوت، وAsk AI بالتوقيت الزمني، واستيراد PDF/DOCX/MD/TXT، وتصدير الملاحظات إلى Notion وSlack وJira وGitHub، وربط Knowledge MCP اليوم على Windows." : "Bot-free capture, timestamped Ask AI, PDF/DOCX/MD/TXT imports, 1-click export to Notion/Slack/Jira/GitHub, and read-only Knowledge MCP are live today on Windows."}</p><div className="flow-company-links" style={{ marginTop: 18 }}><Link href={loc("/meeting-minutes")}>{ar ? "كتابة محضر اجتماع بالذكاء الاصطناعي ←" : "AI Meeting Minutes Generator →"}</Link><Link href={loc("/students-lectures")}>{ar ? "تلخيص المحاضرات وملفات PDF للطلاب ←" : "Lecture & PDF Summarizer →"}</Link><Link href={loc("/arabic-meeting-notetaker")}>{ar ? "دليل محرر الاجتماعات العربي ←" : "Arabic AI Meeting Notetaker Guide →"}</Link><Link href={loc("/compare/ai-meeting-notetakers")}>{ar ? "مقارنة ضد Fireflies وOtter وRead.ai ←" : "Compare vs Fireflies, Otter & Read.ai →"}</Link><Link href={loc("/guides/record-zoom-teams-without-bot")}>{ar ? "كيف تسجّل Zoom وTeams بدون بوت؟ ←" : "How to Record Zoom & Teams Without a Bot →"}</Link><Link href={loc("/vibe-coding-mcp")}>{ar ? "ربط الاجتماعات بـ ChatGPT وClaude (MCP) ←" : "Connect Meetings to ChatGPT & Claude (MCP) →"}</Link></div></div><ProductScreenshot ar={ar} notetaker /></div><FAQ ar={ar} /><Campaign ar={ar} /></main>;
}

export function BusinessPage({ ar }: { ar: boolean }) {
  const loc = (href: string) => (ar ? `/ar${href}` : href);
  const items = ar ? [
    ["18-leadership", "بوابة إدارة الفرق على الويب — متاحة اليوم.", "أدِر فريقك من hirzexa.com/admin.flow: أنشئ الأقسام، وزّع المقاعد، شارك قاموس الشركة والاختصارات والأساليب الموحدة، وصدّر سجلات التدقيق بصيغتي PDF وCSV."],
    ["22-support", "إنتاجية مشتركة دون التضحية بالخصوصية.", "تابع مؤشرات التبني الإجمالية ولوحة الصدارة التي تحترم الخصوصية دون التجسس على نصوص إملاء الموظفين الخاصة. وابدأ اليوم بتجربة Team مجانية لمدة 7 أيام (حتى 5 مقاعد)."],
  ] : [
    ["18-leadership", "Web Admin Portal — live for teams today.", "Manage your organization at hirzexa.com/admin.flow: organize departments, manage seats, sync a shared team dictionary, snippets, and writing styles, and export PDF & CSV audit logs."],
    ["22-support", "Shared velocity with privacy-first analytics.", "Track aggregate team adoption and privacy-respecting leaderboards without exposing individual employees’ private dictation transcripts. Start today with a 7-day free Team trial (up to 5 seats)."],
  ];
  return <main id="flow-main" className="flow-page"><section className="flow-hero flow-business-hero"><p className="flow-eyebrow">{ar ? "هيرزيكسا فلو للفرق · تجربة مجانية 7 أيام (حتى 5 مقاعد)" : "HIRZEXA FLOW FOR TEAMS · 7-DAY FREE TRIAL (UP TO 5 SEATS)"}</p><h1>{ar ? "امنح فريقك قوة" : "Give your team"}<br /><em>{ar ? "العمل بالصوت." : "the power of voice."}</em></h1><p className="flow-hero-copy">{ar ? "تواصل أوضح، اجتماعات بدون بوت، قاموس مشترك، وبوابة إدارة ويب كاملة مع سجلات تدقيق PDF/CSV للفرق السعودية والخليجية والعالمية." : "Clearer communication, bot-free meeting summaries, a shared team dictionary, and a live Web Admin Portal with PDF & CSV audit logs."}</p><div className="flow-seo-cta-row"><FlowButton href={loc("/pricing")}>{ar ? "ابدأ تجربة Team المجانية (7 أيام)" : "Explore Team Plan (7-Day Trial)"}</FlowButton><FlowButton href={loc("/book")} secondary>{ar ? "احجز عرضًا للمؤسسات" : "Book an Enterprise Demo"}</FlowButton></div><div className="flow-business-photo"><Photo src="business/17-team" alt={ar ? "فريق عربي مولد يتعاون في مكتب معاصر في الرياض" : "Generated Arab professional team collaborating in a contemporary Riyadh office"} priority /></div></section><section className="flow-business-intro flow-wrap"><p className="flow-eyebrow">{ar ? "من المنطقة، إلى العالم" : "ROOTED IN THE REGION. OPEN TO THE WORLD."}</p><h2>{ar ? "تجربة تفهم" : "Work that feels"}<br /><em>{ar ? "لغة يومك." : "a little more human."}</em></h2><p>{ar ? "صُممت التجربة حول العربية ولهجاتها، مع الإنجليزية والمحادثات المختلطة. للشركات السعودية والخليجية والفرق التي تعمل عبر اللغات." : "Built around Arabic and its dialects, alongside English and mixed-language conversations. For Saudi and Gulf businesses, and teams working across languages."}</p></section><div className="flow-wrap">{items.map(([asset, title, copy], i) => <section className={`flow-editorial${i % 2 ? " reverse" : ""}`} key={asset}><Photo src={`business/${asset}`} alt={ar ? `صورة توضيحية مولدة: ${title}` : `Generated illustrative professional scene: ${title}`} /><div><h2>{title}</h2><p>{copy}</p></div></section>)}</div><section className="flow-business-trust" data-flow-dark><div className="flow-wrap"><LockKeyhole size={32} /><h2>{ar ? "الثقة تبدأ" : "Trust starts"}<br /><em>{ar ? "بالتفاصيل الواضحة." : "with clear expectations."}</em></h2><p>{ar ? "يُرسل صوتك عبر اتصال مشفر إلى خادم HIRZEXA وGoogle Gemini لتحويله إلى نص وترتيبه. لا نحفظ صوت الإملاء ولا نصه في قاعدة بياناتنا، بل بيانات الاستخدام فقط، مثل المدة وعدد الكلمات، ولا ندرّب أي نماذج ذكاء اصطناعي على بيانات عملائنا. وسجل الإملاء اختياري، ويُحفظ مشفرًا على جهازك. بوابة إدارة الفرق وتقارير التدقيق PDF/CSV متاحة اليوم في باقة Team، بينما الدخول الموحد (SSO) واتفاقيات المؤسسات المخصصة متاحة عبر تواصل Enterprise؛ ولا ندّعي شهادات امتثال غير موثقة." : "Your voice is sent over an encrypted connection to HIRZEXA's server and Google Gemini to be turned into clean text. We do not store dictation audio or text in our database, only usage data such as duration and word count, and we never train AI models on customer data. Dictation history is optional and stays encrypted on your PC. Our Web Admin Portal, departments, and PDF/CSV audit logs are live today in Team, while custom Enterprise SSO and volume agreements are handled via Enterprise onboarding — no unverified compliance certifications are claimed."}</p><FlowButton href={loc("/security")} light>{ar ? "الأمان والخصوصية" : "Security & privacy"}</FlowButton></div></section><section className="flow-business-close flow-wrap"><h2>{ar ? "لنبدأ بمحادثة." : "It starts with a conversation."}</h2><p>{ar ? "أخبرنا كيف يعمل فريقك، وما الذي تريدون تحسينه." : "Tell us how your team works, and what you’d like to make easier."}</p><FlowButton href={loc("/book")}>{ar ? "احجز عرضًا توضيحيًا" : "Book a demo"}</FlowButton></section></main>;
}

export function LabPage({ ar }: { ar: boolean }) {
  const loc = (href: string) => (ar ? `/ar${href}` : href);
  const topics = ar ? [
    ["اللغة كما نعيشها.", "العربية ليست قالبًا واحدًا. نهتم بالفصحى ولهجات المنطقة والمزج الطبيعي بين اللغات.", Languages],
    ["التقاط فوري في أجزاء من الثانية.", "فتح محلي فوري للميكروفون بـ WASAPI مع ربط سحابي متوازٍ لضمان التقاط أول كلمة دون تأخير.", AudioLines],
    ["السياق يصنع الفرق.", "صياغة رسمية، تحويلات AI Transforms، وVibe Coding بوعي ملفات المشروع ورموز الكود.", SlidersHorizontal],
    ["اجتماعات بذاكرة حقيقية.", "ربط الملخصات والقرارات والمهام بالتوقيت الزمني (Timestamps) وتوفيرها عبر Knowledge MCP دون اختلاق نتائج.", NotebookPen],
  ] : [
    ["Language, as it is lived.", "Arabic is not one voice. Our work embraces regional dialects, formal Arabic, and natural code-switching.", Languages],
    ["Millisecond audio capture.", "Instant local WASAPI microphone capture with parallel cloud streaming so your very first word is never clipped.", AudioLines],
    ["Context makes the difference.", "Formal writing, one-click AI Transforms, and Vibe Coding aware of your project files and live symbols.", SlidersHorizontal],
    ["Meetings with a memory.", "Grounding summaries, decisions, tasks, and Knowledge MCP answers in timestamped evidence without hallucinating.", NotebookPen],
  ];
  return <main id="flow-main" className="flow-page"><section className="flow-hero"><p className="flow-eyebrow">HIRZEXA LAB</p><h1>{ar ? "نصغي اليوم." : "Listening closer."}<br /><em>{ar ? "لنبني ما يأتي." : "Thinking further."}</em></h1><p className="flow-hero-copy">{ar ? "نستكشف العلاقة بين الصوت واللغة والعمل. تبدأ أفضل الأدوات بفهم الإنسان." : "Exploring the space between voice, language, and work. Better tools begin with understanding people."}</p><div className="flow-lab-signal" aria-hidden="true"><Mic /><Waveform /><span>{ar ? "صوت" : "Voice"}</span><span className="flow-signal-line" /><span>{ar ? "سياق" : "Context"}</span><span className="flow-signal-line" /><span>{ar ? "معنى" : "Meaning"}</span></div></section><section className="flow-lab-topics flow-wrap">{topics.map(([title, text, Icon]) => <article key={String(title)}><Icon size={28} /><h2>{String(title)}</h2><p>{String(text)}</p></article>)}</section><section className="flow-lab-future" data-flow-dark><div className="flow-wrap"><p className="flow-eyebrow">{ar ? "التكاملات و KNOWLEDGE MCP" : "WORKSPACE CONNECTORS & KNOWLEDGE MCP"}</p><h2>{ar ? "المستقبل له صوت." : "The future has a voice."}</h2><p>{ar ? "تتوفر اليوم 8 تكاملات للتقويم ومساحات العمل إضافةً إلى Vibe Coding وHIRZEXA Knowledge MCP للقراءة فقط مع ChatGPT وClaude وCursor، ونواصل تطوير تطبيق Android ونسخ macOS وiOS." : "8 calendar and workspace connectors, Vibe Coding, and read-only HIRZEXA Knowledge MCP for ChatGPT, Claude & Cursor are live today on Windows, while we continue building Android, macOS, and iOS."}</p><Link href={loc("/integrations")} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}><Link2 size={16} />{ar ? "استكشف تطبيقات فلو والتكاملات وMCP" : "Explore Flow applications, connectors & MCP"}</Link></div></section><Campaign ar={ar} /></main>;
}
