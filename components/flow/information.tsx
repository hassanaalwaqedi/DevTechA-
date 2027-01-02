import Link from "next/link";
import { COMPANY_EMAILS } from "@/lib/company-emails";
import { ConnectorsMarquee } from "./connectors-marquee";
import { FlowButton, VoiceCapsule } from "./primitives";
import { FAQ } from "./experiences";
import { FounderAndTeamSection } from "@/components/team/FounderAndTeamSection";

export type InformationKind = "integrations" | "security" | "help" | "about" | "privacy" | "terms";
const content: Record<InformationKind, { en: [string, string, string, string[][]]; ar: [string, string, string, string[][]] }> = {
  integrations: {
    en: ["YOUR WORKSPACE, CONNECTED", "Keep your favorite tools.", "8 calendar & workspace connectors, Vibe Coding in your IDE, and Knowledge MCP for external AI assistants.", [
      ["System-wide Windows dictation (Available Now)", "Instant Hold-to-Talk dictation works across Windows 10 & 11 in webmail, Outlook, WhatsApp Desktop, Word, Slack, Notion, Cursor, VS Code, and browsers. If a field blocks insertion, explicit copy recovery keeps your text safe."],
      ["Bot-free meeting audio capture (Available Now)", "HIRZEXA Flow captures microphone and system audio natively on Windows so it works seamlessly across Zoom, Google Meet, Microsoft Teams, and in-person meetings without inserting an awkward bot."],
      ["8 Calendar & Workspace Connectors (Available Now)", "Connect Google Calendar, Microsoft Outlook, Microsoft Teams, OneDrive, Notion, Slack, Jira, GitHub, and Zoom — with 1-click export of meeting summaries and action items. Free includes 1 calendar + 1 workspace app (30-day swap); Pro & Team unlock all 8 connectors. Note: public Google/Zoom OAuth scopes follow provider verification policies."],
      ["Vibe Coding for IDEs & Terminals (Available Now)", "Dictate naturally inside Cursor, VS Code, Windsurf, JetBrains, and Windows Terminal with automatic @file mentions and live project symbol recognition."],
      ["HIRZEXA Knowledge MCP (OAuth 2.1 Read-Only)", "Connect your authorized meeting summaries, decisions, action items, and timestamped transcripts to ChatGPT, Claude, or Cursor at https://mcp.hirzexa.com/mcp with granular read-only scopes and instant revocation. Includes a 7-day free trial on Free and full access on Pro & Team."]]],
    ar: ["مساحة عملك متصلة بصوتك", "احتفظ بأدواتك المفضلة.", "8 تكاملات للتقويم والعمل، وVibe Coding داخل محررات الكود، وKnowledge MCP لربط اجتماعاتك بمساعدي الذكاء الاصطناعي.", [
      ["إملاء صوتي فوري في كل تطبيقات ويندوز (متاح الآن)", "يعمل الإملاء الفوري اليوم على Windows 10 و 11 في Outlook وWhatsApp وWord وSlack وNotion وCursor وVS Code والمتصفحات، مع نسخ احتياطي آمن عند تغيّر التركيز."],
      ["تدوين اجتماعات بدون بوت (متاح الآن)", "يلتقط هيرزيكسا فلو صوت الميكروفون والنظام محليًا على ويندوز ليعمل مع Zoom وGoogle Meet وMicrosoft Teams والاجتماعات الحضورية دون إدخال أي بوت للمكالمة."],
      ["8 تكاملات للتقويم وأدوات العمل (متاحة الآن)", "اربط Google Calendar وMicrosoft Outlook وTeams وOneDrive وNotion وSlack وJira وGitHub وZoom مع تصدير الملخصات والمهام بضغطة زر. تمنحك الباقة المجانية تقويمًا واحدًا + تطبيق عمل واحدًا (قابل للتبديل كل 30 يومًا)، وتفتح Pro وTeam جميع التكاملات الثمانية (مع مراعاة سياسات التحقق لموصلات Google وZoom العامة)."],
      ["Vibe Coding لمحررات الأكواد والطرفية (متاح الآن)", "اكتب الكود والمطالبات بصوتك داخل Cursor وVS Code وWindsurf وJetBrains وTerminal مع تعرّف فوري على @file ورموز مشروعك."],
      ["HIRZEXA Knowledge MCP (OAuth 2.1 للقراءة فقط)", "اربط ملاحظات اجتماعاتك المصرح بها مع ChatGPT أو Claude أو Cursor عبر https://mcp.hirzexa.com/mcp بصلاحيات دقيقة للقراءة فقط وإلغاء فوري. يشمل تجربة مجانية 7 أيام على Free ووصولًا كاملًا في Pro وTeam."]]],
  },
  security: {
    en: ["CLEAR BY DESIGN", "Your words deserve care.", "Dictation is processed on HIRZEXA's server and by Google Gemini over an encrypted connection, with zero AI training on customer data, optional dictation history encrypted on your PC, and transparent controls for meetings and MCP.", [
      ["How dictation is processed & optional local history", "Your voice is sent over an encrypted connection to HIRZEXA's server and Google Gemini to be turned into clean text. We do not store dictation audio or text in our database, only usage data such as duration and word count. Dictation history is optional and stays encrypted on your PC with Windows DPAPI, and you can delete it anytime."],
      ["Zero AI model training", "HIRZEXA never uses customer recordings, dictation transcripts, meeting summaries, imported files, or connected workspace data to train or fine-tune AI models."],
      ["Meetings have transparent cloud sync & full deletion", "Meeting transcripts, summaries, decisions, action items, and Ask AI history sync to your account so you can search and revisit them. Always obtain participant consent before recording; deleting a meeting or account removes associated records via cascade deletion."],
      ["Granular, read-only Knowledge MCP & safe insertion", "Knowledge MCP uses OAuth 2.1 PKCE with strictly read-only scopes (defaulting to selected meetings only) and instant revocation. The Windows agent also blocks sensitive password fields and never auto-sends messages."],
      ["Team audit logs & Enterprise roadmap", "Team plans include our Web Admin Portal (hirzexa.com/admin.flow), departments, and exportable PDF & CSV audit logs. Custom Enterprise SSO is handled via Enterprise onboarding; we do not claim unverified SOC 2 or HIPAA certifications."]]],
    ar: ["وضوح من البداية", "كلماتك تستحق العناية.", "تتم معالجة الإملاء الصوتي عبر خادم HIRZEXA وGoogle Gemini باتصال مشفر دون تدريب النماذج على بياناتك، مع سجل إملاء اختياري مشفر على جهازك وتحكم كامل في الاجتماعات وMCP.", [
      ["كيف يُعالج الإملاء الصوتي وسجل الإملاء الاختياري", "يُرسل صوتك عبر اتصال مشفر إلى خادم HIRZEXA وGoogle Gemini لتحويله إلى نص وترتيبه. لا نحفظ صوت الإملاء ولا نصه في قاعدة بياناتنا، بل بيانات الاستخدام فقط، مثل المدة وعدد الكلمات. وسجل الإملاء اختياري، ويُحفظ مشفرًا على جهازك بتشفير Windows DPAPI ويمكنك مسحه في أي وقت."],
      ["لا تدريب لنماذج الذكاء الاصطناعي على بياناتك", "لا تستخدم HIRZEXA تسجيلات العملاء أو نصوص الإملاء أو ملخصات الاجتماعات أو الملفات المستوردة لتدريب نماذج الذكاء الاصطناعي أو ضبطها."],
      ["مزامنة شفافة للاجتماعات وحذف كامل", "تُحفظ نصوص وملخصات وقرارات ومهام الاجتماعات في حسابك للبحث وAsk AI. احصل دائمًا على موافقة المشاركين قبل التسجيل، ويمكنك حذف أي اجتماع أو حسابك بالكامل مع إزالة كل السجلات المرتبطة به."],
      ["صلاحيات MCP للقراءة فقط وإدخال نص آمن", "يعمل Knowledge MCP ببروتوكول OAuth 2.1 PKCE للقراءة فقط (وافتراضيًا للاجتماعات المختارة فقط) مع إلغاء فوري. كما يحجب وكيل ويندوز حقول كلمات المرور ولا يرسل الرسائل تلقائيًا."],
      ["سجلات تدقيق للفرق وخيارات المؤسسات", "تتضمن باقة Team بوابة إدارة ويب (hirzexa.com/admin.flow) وأقسامًا وسجلات تدقيق PDF وCSV. أما الدخول الموحد (SSO) واتفاقيات المؤسسات فمتاحة ضمن تواصل Enterprise، ولا ندّعي شهادات امتثال غير موثقة."]]],
  },
  help: {
    en: ["A LITTLE GUIDANCE", "Let’s find your flow.", "Practical guidance for installing, customizing shortcuts, and getting the most out of HIRZEXA Flow on Windows.", [
      ["Getting started (Microsoft Store — Official)", "Download HIRZEXA Flow free for Windows 10 & 11 (64-bit) directly from the official Microsoft Store via our Download page for signed installation and automatic updates."],
      ["Instant dictation shortcuts (Hold-to-Talk & Hands-Free)", "Focus any text box and hold Ctrl + Win (default) — or switch in Settings to a single key like Right Ctrl, Left Ctrl, or Right Alt. Speak immediately as the local mic starts, release to insert, or tap Space while holding to lock Hands-Free mode."],
      ["When text doesn’t appear", "Check Windows microphone permissions, your selected input device in Settings, internet connectivity, and target-field compatibility. If focus shifted while speaking, use the explicit copy recovery action."],
      ["Recording a bot-free meeting & using Ask AI", "Obtain participant consent first. Open Notetaker, verify microphone and system audio capture, record up to 2 hours on Pro/Team, and stop to generate structured summaries, decisions, action items, and timestamped Ask AI answers."],
      ["Plans, billing, referrals & support", "Track your weekly usage in Settings → Account and manage Free/Pro/Team plans, your 7-day Team trial, or Polar.sh subscription inside Settings → Plans & Billing. Invite 3 friends who verify their email and use Flow on 3 different days to earn 1 free month of Pro (up to 12 months). For help, email support with your Windows version — never send passwords or private recordings."]]],
    ar: ["مساعدة في وقتها", "لنجد إيقاعك مع فلو.", "إرشادات عملية لتثبيت وتخصيص اختصارات واستخدام هيرزيكسا فلو على ويندوز.", [
      ["البدء السريع (Microsoft Store — القناة الرسمية)", "حمّل هيرزيكسا فلو مجانًا لنظام Windows 10 و 11 (64-bit) مباشرة من متجر Microsoft Store الرسمي عبر صفحة التنزيل لنسخة موقّعة وتحديثات تلقائية."],
      ["اختصارات الإملاء الفوري ووضع Hands-Free", "ضع المؤشر داخل أي حقل نص واضغط مع الاستمرار على Ctrl + Win (الافتراضي) — أو اختر من الإعدادات مفتاحًا واحدًا سريعًا مثل Right Ctrl أو Left Ctrl أو Right Alt. ابدأ الكلام فورًا، أو اضغط Space أثناء الإمساك لتثبيت وضع التحدث بدون يدين (Hands-Free)."],
      ["عندما لا يظهر النص", "تحقق من إذن الميكروفون في ويندوز، وجهاز الإدخال المختار في الإعدادات، والاتصال بالإنترنت، وتوافق الحقل. استخدم خيار النسخ الاحتياطي إذا تغيّر التطبيق النشط."],
      ["تسجيل اجتماع بدون بوت واستخدام Ask AI", "احصل على موافقة المشاركين أولًا، ثم افتح Notetaker وتأكد من الميكروفون وصوت النظام، وسجّل اجتماعك (حتى ساعتين في Pro وTeam) لتوليد النص والملخص والقرارات والمهام وإجابات Ask AI المرتبطة بالتوقيت."],
      ["الباقات والفوترة والإحالات والدعم", "تابع استخدامك الأسبوعي من «الإعدادات ← الحساب» وأدِر باقات Free وPro وTeam أو تجربة الفريق (7 أيام) واشتراك Polar.sh من «الإعدادات ← الباقات والفوترة». ادعُ 3 أصدقاء يؤكدون بريدهم ويستخدمون التطبيق في 3 أيام مختلفة لتربح شهر Pro مجانيًا (حتى 12 شهرًا). للمساعدة راسل الدعم مع ذكر إصدار ويندوز دون إرسال كلمات مرور أو تسجيلات خاصة."]]],
  },
  about: {
    en: ["HELLO, WE’RE HIRZEXA", "Technology, closer to people.", "We build HIRZEXA Flow — an Arabic-first and multilingual AI voice dictation and bot-free meeting notetaker for Windows, uniting natural speech, clear writing, and structured meeting memory.", [
      ["Our flagship product: HIRZEXA Flow", "HIRZEXA Flow is live today on the Microsoft Store for Windows 10 & 11. It unites instant Hold-to-Talk voice dictation, a bot-free AI Meeting Notetaker with timestamped Ask AI, Vibe Coding, 8 workspace connectors, Knowledge MCP, and our Team Web Admin Portal."],
      ["Arabic-first, built for global work", "Regional Arabic dialects (Saudi/Gulf, Egyptian, Levantine, Yemeni), Modern Standard Arabic, English, 100+ languages, and natural mid-sentence code-switching sit at the foundation of our voice engineering."],
      ["Transparent product roadmap", "Available Now: HIRZEXA Flow for Windows (Microsoft Store), live Free, Pro & Team plans via Polar.sh, 7-day Team trial, Web Admin Portal, 8 connectors, and Knowledge MCP. In Testing: Android mobile companion (with Smart Listen). Planned: macOS and iOS."],
      ["Publisher & operator transparency", "HIRZEXA is founded and operated by Hassan Alwaqedi. On the Microsoft Store, HirzexaFlow is published via the founder’s verified individual publisher account (“Hassan AL-waqedi”) under the HIRZEXA brand (“Developed by: Hirzexa”)."]]],
    ar: ["أهلًا، نحن هيرزيكسا", "تقنية أقرب إلى الإنسان.", "نبني هيرزيكسا فلو (HIRZEXA Flow) — تطبيق الذكاء الاصطناعي للإملاء الصوتي الفوري وتدوين الاجتماعات بدون بوت على ويندوز، المصمم للعربية ولهجاتها والإنجليزية.", [
      ["منتجنا الرئيسي: HIRZEXA Flow", "هيرزيكسا فلو متاح اليوم رسميًا على Microsoft Store لنظام Windows 10 و 11، ويجمع الإملاء الصوتي الفوري، وتدوين الاجتماعات بدون بوت مع Ask AI، وVibe Coding، و8 تكاملات عمل، وKnowledge MCP، وبوابة إدارة الفرق على الويب."],
      ["عربي من الأساس، ومصمم للعمل العالمي", "نضع اللهجات العربية (السعودية والخليجية والمصرية والشامية واليمنية) والفصحى والإنجليزية وأكثر من 100 لغة والمزج الطبيعي بينها في قلب هندسة الصوت لدينا."],
      ["خارطة طريق واضحة وشفافة", "متاح الآن: HIRZEXA Flow لويندوز (Microsoft Store)، وباقات Free وPro وTeam عبر Polar.sh مع تجربة 7 أيام للفريق، وبوابة الإدارة، و8 تكاملات، وKnowledge MCP. قيد الاختبار: تطبيق Android (مع Smart Listen). مخطط قريبًا: macOS و iOS."],
      ["شفافية المطور والناشر", "يُؤسَّس ويُشغَّل مشروع HIRZEXA بواسطة حسان الواقدي (Hassan Alwaqedi). وعلى متجر Microsoft Store يُنشر التطبيق عبر حساب المطور الفردي الموثّق للمؤسس («Hassan AL-waqedi») تحت العلامة التجارية HIRZEXA («Developed by: Hirzexa»)."]]],
  },
  privacy: {
    en: ["PRIVACY & DATA REQUESTS", "Clear about your information.", "A practical notice covering this website and HIRZEXA Flow.", [
      ["Website inquiries", "Contact and release-interest forms collect your name, email, selected category or platform, and message so the team can route and respond to your request. Do not include sensitive recordings or account credentials."],
      ["Recruitment and booking", "Applications can include CVs and cover letters held in private storage for authorized recruitment staff. Booking uses the information you submit to arrange and manage the requested meeting. Existing departmental request channels remain available."],
      ["Website preferences and analytics", "A language cookie remembers your preference. The site retains its existing cookie controls and first-party visitor tracking, including its Do Not Track behavior. See the cookie controls for available choices."],
      ["Flow audio and text", "Dictation history is strictly local (DPAPI-encrypted on Windows) and not stored in our cloud database; meeting records follow separate cloud sync, retention, and deletion controls. See the full Privacy Policy for details."],
      ["Access, correction, and deletion requests", "Contact the privacy team to ask about your information or request correction or deletion. Include enough context to locate your request, but never send passwords."]]],
    ar: ["الخصوصية وطلبات البيانات", "وضوح بشأن معلوماتك.", "بيان عملي للموقع وتطبيق هيرزيكسا فلو.", [
      ["استفسارات الموقع", "تجمع نماذج التواصل والاهتمام بالإصدار اسمك وبريدك والتصنيف أو المنصة ورسالتك لتوجيه الطلب والرد عليه. لا ترفق تسجيلات حساسة أو بيانات دخول."],
      ["التوظيف والحجز", "قد تتضمن طلبات التوظيف سيرة ذاتية وخطابًا محفوظين في تخزين خاص لفريق التوظيف المخوّل. يستخدم الحجز معلوماتك لتنظيم الاجتماع المطلوب وإدارته. تبقى قنوات الطلبات المختصة متاحة."],
      ["تفضيلات الموقع والتحليلات", "يتذكر ملف تعريف ارتباط اختيار اللغة. يحتفظ الموقع بضوابط ملفات الارتباط الحالية وتحليل الزيارات من الطرف الأول، بما في ذلك احترام عدم التتبع. راجع الضوابط للاطلاع على الخيارات."],
      ["الصوت والنص في فلو", "سجل الإملاء محلي مشفر بـ Windows DPAPI ولا يُحفظ في قاعدة بياناتنا السحابية، بينما تتبع سجلات الاجتماعات ضوابط حفظ وحذف مستقلة موضحة في سياسة الخصوصية الكاملة."],
      ["طلبات الوصول والتصحيح والحذف", "تواصل مع فريق الخصوصية بشأن معلوماتك أو لطلب تصحيحها أو حذفها. اذكر ما يكفي لتحديد طلبك دون إرسال كلمات مرور."]]],
  },
  terms: {
    en: ["AVAILABILITY & TERMS", "Know where things stand.", "Clear product availability, Polar.sh billing, and terms for HIRZEXA Flow.", [
      ["Current availability", "HIRZEXA Flow for Windows is live via the official Microsoft Store with Free, Pro, and Team plans (including a 7-day Team trial). Android is in closed testing, and macOS & iOS are planned."],
      ["Demonstrations and imagery", "Animated examples are illustrative. Actual application screenshots are labeled. Generated professional photography does not represent real customers, employees, testimonials, or endorsements."],
      ["Using generated text", "Speech recognition and generated summaries can contain mistakes. Review outputs before sending, publishing, or using them to make decisions. Obtain participant consent before recording meetings."],
      ["Commercial & billing terms", "Paid Pro and Team subscriptions, invoices, and taxes are processed by Polar.sh as Merchant of Record, with cancel-anytime management and a 14-day refund policy for initial purchases. See /terms for full legal terms."],
      ["Questions", "Contact our legal team for contractual inquiries. Existing written agreements remain governed by their own terms."]]],
    ar: ["الإتاحة والشروط", "اعرف التفاصيل بوضوح.", "معلومات واضحة حول إتاحة هيرزيكسا فلو وفوترة Polar.sh وشروط الاستخدام.", [
      ["الإتاحة الحالية", "تطبيق هيرزيكسا فلو لويندوز متاح الآن عبر Microsoft Store الرسمي بباقات Free وPro وTeam (مع تجربة مجانية 7 أيام للفريق). تطبيق Android قيد الاختبار المغلق، ونسخ macOS وiOS ضمن الخارطة."],
      ["العروض والصور", "الأمثلة المتحركة توضيحية. لقطات التطبيق الحقيقية موسومة بوضوح. الصور المهنية المولدة لا تمثل عملاء أو موظفين أو شهادات أو توصيات حقيقية."],
      ["استخدام النص الناتج", "قد يخطئ التعرف على الكلام وتوليد الملخصات. راجع المخرجات قبل إرسالها أو نشرها أو اتخاذ قرارات بناءً عليها، واحصل على موافقة المشاركين قبل تسجيل الاجتماعات."],
      ["الشروط التجارية والفوترة", "تُعالج اشتراكات Pro وTeam والضرائب عبر Polar.sh بصفتها التاجر المسجّل، مع إمكانية الإلغاء بأي وقت وضمان استرداد خلال 14 يومًا للمشتركين الجدد. راجع /terms للشروط الكاملة."],
      ["الاستفسارات", "تواصل مع الفريق القانوني بشأن العقود. تبقى الاتفاقيات المكتوبة القائمة خاضعة لشروطها الخاصة."]]],
  },
};

export function InformationPage({ kind, ar }: { kind: InformationKind; ar: boolean }) {
  const loc = (href: string) => (ar ? `/ar${href}` : href);
  const [eyebrow, title, intro, sections] = content[kind][ar ? "ar" : "en"];
  const email = kind === "privacy" ? COMPANY_EMAILS.privacy : kind === "terms" ? COMPANY_EMAILS.legal : kind === "security" || kind === "help" ? COMPANY_EMAILS.support : COMPANY_EMAILS.general;
  return <main id="flow-main" className={`flow-page flow-info flow-info-${kind}`}><section className="flow-hero flow-short-hero"><p className="flow-eyebrow">{eyebrow}</p><h1>{title}</h1><p className="flow-hero-copy">{intro}</p>{kind === "integrations" ? <><VoiceCapsule ar={ar} /><ConnectorsMarquee ar={ar} /></> : null}</section><div className="flow-info-body flow-wrap"><aside><p className="flow-eyebrow">{ar ? "في هذه الصفحة" : "ON THIS PAGE"}</p>{sections.map(([heading], i) => <a href={`#info-${i}`} key={heading}>{heading}</a>)}</aside><div>{sections.map(([heading, copy], i) => <section id={`info-${i}`} key={heading}><h2>{heading}</h2><p>{copy}</p></section>)}<a className="flow-text-link" href={`mailto:${email}`}>{email}</a>{kind === "about" ? <div className="flow-company-links">{[["/business", "Flow for teams", "فلو للفرق"], ["/lab", "Flow Lab", "مختبر فلو"], ["/careers", "Careers", "الوظائف"], ["/contact", "Contact", "تواصل معنا"]].map(([href, en, arabic]) => <Link href={loc(href)} key={href}>{ar ? arabic : en}</Link>)}</div> : null}</div></div>{kind === "about" ? <div className="flow-founder"><FounderAndTeamSection locale={ar ? "ar" : "en"} /></div> : null}{kind === "help" ? <FAQ ar={ar} /> : null}<section className="flow-info-close"><FlowButton href={loc(kind === "security" ? "/business" : "/download")}>{ar ? "اكتشف الخطوة التالية" : "Explore your next step"}</FlowButton></section></main>;
}
