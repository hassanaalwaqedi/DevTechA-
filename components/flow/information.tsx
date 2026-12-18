import Link from "next/link";
import { COMPANY_EMAILS } from "@/lib/company-emails";
import { FlowButton, VoiceCapsule } from "./primitives";
import { FAQ } from "./experiences";
import { FounderAndTeamSection } from "@/components/team/FounderAndTeamSection";

export type InformationKind = "integrations" | "security" | "help" | "about" | "privacy" | "terms";
const content: Record<InformationKind, { en: [string, string, string, string[][]]; ar: [string, string, string, string[][]] }> = {
  integrations: {
    en: ["YOUR WORKSPACE, WITH A VOICE", "Keep your favorite tools.", "Bring a more natural way of writing into your day.", [
      ["Compatible Windows text fields (Available Now)", "System-wide dictation works today on Windows 10 & 11 across common email, messaging, document, and code editors. If a specific field blocks safe insertion, use the explicit copy recovery option."],
      ["Meeting audio capture (Available Now)", "HIRZEXA Flow for Windows captures microphone and system audio at the OS level so it works with any online meeting tool without requiring a bot to join your call."],
      ["External calendars & Gmail connectors (In Review)", "Built-in local scheduling works today. Public Google Calendar, Gmail, and Zoom connectors are currently undergoing provider verification before wide rollout. See the Google integration guide for scope details."],
      ["Workflow actions (Planned)", "Automated external workflow actions and a broader connector directory are planned for future updates."]]],
    ar: ["صوتك في مساحة عملك", "احتفظ بأدواتك المفضلة.", "وأضف طريقة طبيعية للكتابة إلى يومك.", [
      ["حقول النص المتوافقة في ويندوز (متاح الآن)", "يعمل الإملاء الصوتي اليوم على Windows 10 و 11 في تطبيقات البريد والرسائل والمستندات والبرمجة، مع مسار نسخ احتياطي آمن عند تغيّر التركيز."],
      ["صوت الاجتماعات (متاح الآن)", "يلتقط تطبيق هيرزيكسا فلو لويندوز صوت الميكروفون والجهاز على مستوى النظام للعمل مع أي منصة اجتماعات دون إدخال بوت داخل المكالمة."],
      ["موصلات التقاويم وGmail (قيد المراجعة)", "التقويم المحلي متاح اليوم داخل التطبيق؛ بينما موصلات Google Calendar وGmail وZoom العامة تمر حاليًا بمراجعة المزوّدين قبل الإتاحة العامة."],
      ["إجراءات العمل المتقدمة (مخطط)", "الأتمتة الخارجية وتكاملات التطبيقات الأوسع ضمن التحديثات المستقبلية المخططة."]]],
  },
  security: {
    en: ["CLEAR BY DESIGN", "Your words deserve care.", "Understand what is stored, what is processed, and what remains in development.", [
      ["Dictation history is your choice", "Local dictation history is opt-in. On Windows, enabled history is protected using Windows data protection. In-memory recovery lets you explicitly copy a transcript if a target changes. History controls include deletion."],
      ["Local and cloud processing", "Speech processing depends on the selected engine and deployment configuration. Cloud processing can transmit audio to a provider; do not assume every session stays on your device."],
      ["Meetings have a separate lifecycle", "Meeting transcripts, notes, summaries, and associated records can be persisted. Obtain participant consent and review the applicable retention settings before recording. Dictation’s ephemeral defaults must not be assumed to apply to meetings."],
      ["Safe text insertion", "The Windows agent verifies the target field, blocks sensitive fields such as passwords, and does not auto-submit messages. A changed or incompatible field leads to a recovery flow."],
      ["Enterprise controls", "Centralized administration, enterprise SSO, and compliance certifications are not claimed as available. Ask us about your requirements before a business trial."]]],
    ar: ["وضوح من البداية", "كلماتك تستحق العناية.", "تعرّف على ما يُحفظ وما يُعالج وما يزال قيد التطوير.", [
      ["سجل الإملاء اختيارك", "حفظ سجل الإملاء اختياري. عند تفعيله في ويندوز، تحميه آليات حماية بيانات النظام. يمكنك استعادة النص بالنسخ اليدوي عند تغيّر الحقل وحذف السجل من إعداداته."],
      ["المعالجة المحلية والسحابية", "تعتمد المعالجة على المحرك المختار وإعدادات التشغيل. قد تُرسل المعالجة السحابية الصوت إلى مزود خدمة؛ لا تفترض بقاء كل جلسة على جهازك."],
      ["للاجتماعات دورة حفظ منفصلة", "قد تُحفظ النصوص والملاحظات والملخصات والسجلات المرتبطة. احصل على موافقة المشاركين وراجع إعدادات الاحتفاظ قبل التسجيل. لا تنطبق افتراضات الإملاء المؤقت تلقائيًا على الاجتماعات."],
      ["إدخال آمن للنص", "يتحقق وكيل ويندوز من الحقل المستهدف ويمنع الحقول الحساسة مثل كلمات المرور، ولا يُرسل الرسائل تلقائيًا. تغيّر الحقل أو عدم توافقه يؤدي إلى مسار استعادة النص."],
      ["ضوابط المؤسسات", "لا ندّعي إتاحة إدارة مركزية أو دخول موحد للمؤسسات أو شهادات امتثال. ناقش متطلباتكم معنا قبل التجربة."]]],
  },
  help: {
    en: ["A LITTLE GUIDANCE", "Let’s find your flow.", "Practical guidance for installing and using HIRZEXA Flow on Windows.", [
      ["Getting started (Microsoft Store — Official)", "Download HIRZEXA Flow free for Windows 10 & 11 (64-bit) directly from the official Microsoft Store via our Download page. Installing through the Microsoft Store ensures automatic updates and signed installation."],
      ["Windows dictation", "Focus any compatible text field and press your dictation shortcut (default Ctrl + Alt + H, customizable in Settings). Speak naturally in Arabic, English, or mixed speech, stop recording, and review the refined text."],
      ["When text doesn’t appear", "Check Windows microphone permissions, the selected input device, internet connection status, and target-field compatibility. Use the explicit copy recovery action if the active window changed."],
      ["Recording a meeting (AI Notetaker)", "Obtain participant consent first. Confirm both microphone and system audio capture inside the Notetaker tab, start the session, and stop to generate a structured summary, decisions, and action items."],
      ["Need a person?", "Email support with your Windows version, app version (e.g. v0.1.2), and a short description of the issue. Never send passwords, private recordings, or confidential transcripts."]]],
    ar: ["مساعدة في وقتها", "لنجد إيقاعك مع فلو.", "إرشادات عملية لتثبيت واستخدام هيرزيكسا فلو على ويندوز.", [
      ["البدء السريع (Microsoft Store — القناة الرسمية)", "حمّل هيرزيكسا فلو مجانًا لنظام Windows 10 و 11 (64-bit) مباشرة من متجر Microsoft Store الرسمي عبر صفحة التنزيل. التثبيت من المتجر يضمن لك نسخة موقّعة وتحديثات تلقائية."],
      ["الإملاء الصوتي في ويندوز", "ضع المؤشر داخل أي حقل نص واضغط اختصار الإملاء (الافتراضي Ctrl + Alt + H ويمكن تغييره من الإعدادات). تحدث بطبيعتك بالعربية أو الإنجليزية أو كليهما، ثم راجع النص المصاغ قبل الإرسال."],
      ["عندما لا يظهر النص", "تحقق من إذن الميكروفون في ويندوز، وجهاز الإدخال المختار، والاتصال بالإنترنت، وتوافق الحقل. استخدم خيار النسخ الاحتياطي إذا تغيّر التطبيق النشط."],
      ["تسجيل اجتماع (AI Notetaker)", "احصل على موافقة المشاركين أولًا، ثم تأكد من تفعيل الميكروفون وصوت الجهاز في تبويب Notetaker، وابدأ الجلسة ثم أوقفها لتوليد النص المفرّغ والملخص والقرارات والمهام."],
      ["تحتاج إلى مساعدة؟", "راسل الدعم مع ذكر إصدار ويندوز وإصدار التطبيق (مثل v0.1.2) ووصف مختصر للمشكلة، دون إرسال كلمات مرور أو تسجيلات خاصة."]]],
  },
  about: {
    en: ["HELLO, WE’RE HIRZEXA", "Technology, closer to people.", "We build HIRZEXA Flow — an Arabic-first and multilingual AI voice productivity app for Windows, focused on turning natural speech into clear writing and structured meeting notes.", [
      ["Our single flagship focus: HIRZEXA Flow", "HIRZEXA Flow (v0.1.2) is live today on the Microsoft Store for Windows 10 & 11. It unites two practical daily workflows in one native application: system-wide AI voice dictation & text refinement, and a built-in AI Meeting Notetaker."],
      ["Arabic-first, built for global work", "Regional Arabic dialects (Saudi/Gulf, Egyptian, Levantine, Yemeni), Modern Standard Arabic, English, and natural mid-sentence code-switching sit at the foundation of our voice engineering."],
      ["Transparent product roadmap", "Available Now: HIRZEXA Flow for Windows (Microsoft Store, Free to start). In Development: Android mobile app and public Google/Zoom connectors. Planned: macOS, iOS, and paid Pro & Business subscriptions."],
      ["Publisher & operator transparency", "HIRZEXA is founded and operated by Hassan Alwaqedi. On the Microsoft Store, HirzexaFlow is currently published via the founder’s verified individual publisher account (“Hassan AL-waqedi”) under the HIRZEXA brand (“Developed by: Hirzexa”)."]]],
    ar: ["أهلًا، نحن هيرزيكسا", "تقنية أقرب إلى الإنسان.", "نبني هيرزيكسا فلو (HIRZEXA Flow) — تطبيق ذكاء اصطناعي للإنتاجية بالصوت وتدوين الاجتماعات على ويندوز، مصمم للعربية ولهجاتها والإنجليزية.", [
      ["تركيزنا الرئيسي: HIRZEXA Flow", "هيرزيكسا فلو (الإصدار v0.1.2) متاح اليوم رسميًا على Microsoft Store لنظام Windows 10 و 11، ويجمع في تطبيق واحد بين الإملاء الصوتي وتحسين الصياغة داخل كل التطبيقات، وتدوين الاجتماعات وتلخيصها (AI Notetaker)."],
      ["عربي من الأساس، ومصمم للعمل العالمي", "نضع اللهجات العربية (السعودية والخليجية والمصرية والشامية واليمنية) والفصحى والإنجليزية والمزج الطبيعي بينهما في قلب هندسة الصوت لدينا."],
      ["خارطة طريق واضحة وشفافة", "متاح الآن: تطبيق Windows على Microsoft Store (مجاني للبدء). قيد التطوير: تطبيق Android وموصلات Google/Zoom العامة. مخطط قريبًا: نسخ macOS و iOS وخطط Pro و Business المدفوعة."],
      ["شفافية المطور والناشر", "يُؤسَّس ويُشغَّل مشروع HIRZEXA بواسطة حسان الواقدي (Hassan Alwaqedi). وعلى متجر Microsoft Store يُنشر التطبيق حاليًا عبر حساب المطور الفردي الموثّق للمؤسس («Hassan AL-waqedi») تحت العلامة التجارية HIRZEXA («Developed by: Hirzexa»)."]]],
  },
  privacy: {
    en: ["PRIVACY & DATA REQUESTS", "Clear about your information.", "A practical notice covering this website and the current Flow development experience.", [
      ["Website inquiries", "Contact and release-interest forms collect your name, email, selected category or platform, and message so the team can route and respond to your request. Do not include sensitive recordings or account credentials."],
      ["Recruitment and booking", "Applications can include CVs and cover letters held in private storage for authorized recruitment staff. Booking uses the information you submit to arrange and manage the requested meeting. Existing departmental request channels remain available."],
      ["Website preferences and analytics", "A language cookie remembers your preference. The site retains its existing cookie controls and first-party visitor tracking, including its Do Not Track behavior. See the cookie controls for available choices."],
      ["Flow audio and text", "Processing may be local or cloud-based depending on configuration. Dictation history is optional; meeting records follow separate persistence and retention controls. This notice is not a promise that all audio remains on-device."],
      ["Access, correction, and deletion requests", "Contact the privacy team to ask about your information or request correction or deletion. Include enough context to locate your request, but never send passwords. Final commercial Flow processor, retention, and regional terms must be published before public enrollment."]]],
    ar: ["الخصوصية وطلبات البيانات", "وضوح بشأن معلوماتك.", "بيان عملي للموقع وتجربة تطوير فلو الحالية.", [
      ["استفسارات الموقع", "تجمع نماذج التواصل والاهتمام بالإصدار اسمك وبريدك والتصنيف أو المنصة ورسالتك لتوجيه الطلب والرد عليه. لا ترفق تسجيلات حساسة أو بيانات دخول."],
      ["التوظيف والحجز", "قد تتضمن طلبات التوظيف سيرة ذاتية وخطابًا محفوظين في تخزين خاص لفريق التوظيف المخوّل. يستخدم الحجز معلوماتك لتنظيم الاجتماع المطلوب وإدارته. تبقى قنوات الطلبات المختصة متاحة."],
      ["تفضيلات الموقع والتحليلات", "يتذكر ملف تعريف ارتباط اختيار اللغة. يحتفظ الموقع بضوابط ملفات الارتباط الحالية وتحليل الزيارات من الطرف الأول، بما في ذلك احترام عدم التتبع. راجع الضوابط للاطلاع على الخيارات."],
      ["الصوت والنص في فلو", "قد تكون المعالجة محلية أو سحابية وفق الإعدادات. سجل الإملاء اختياري، وللاجتماعات ضوابط حفظ واحتفاظ منفصلة. لا يعني هذا البيان بقاء كل الصوت على الجهاز."],
      ["طلبات الوصول والتصحيح والحذف", "تواصل مع فريق الخصوصية بشأن معلوماتك أو لطلب تصحيحها أو حذفها. اذكر ما يكفي لتحديد طلبك دون إرسال كلمات مرور. يجب نشر تفاصيل المعالجة والاحتفاظ والشروط الإقليمية النهائية قبل التسجيل التجاري العام."]]],
  },
  terms: {
    en: ["AVAILABILITY & TERMS", "Know where things stand.", "Clear product availability and terms for HIRZEXA Flow.", [
      ["Current availability", "HIRZEXA Flow for Windows (v0.1.2) is available free via the official Microsoft Store. Paid Pro/Business checkout, mobile/macOS releases, and public Google/Zoom connectors remain in preparation."],
      ["Demonstrations and imagery", "Animated examples are illustrative. Actual development screenshots are labeled. Generated professional photography does not represent real customers, employees, testimonials, or endorsements."],
      ["Using generated text", "Speech recognition and generated summaries can contain mistakes. Review outputs before sending, publishing, or using them to make decisions. Obtain participant consent before recording meetings."],
      ["Commercial terms", "Final license, subscription, renewal, cancellation, refund, and data-processing terms await commercial and legal approval. No prices or entitlements shown as planned create a purchase commitment."],
      ["Questions", "Contact our legal team for contractual inquiries. Existing written agreements remain governed by their own terms."]]],
    ar: ["الإتاحة والشروط", "اعرف المرحلة الحالية.", "معلومات واضحة حول إتاحة هيرزيكسا فلو وشروط الاستخدام.", [
      ["الإتاحة الحالية", "تطبيق هيرزيكسا فلو لويندوز (v0.1.2) متاح الآن مجانًا عبر Microsoft Store الرسمي. أما خطط الدفع وتطبيقات الجوال/ماك وموصلات Google/Zoom العامة فلا تزال قيد الإعداد."],
      ["العروض والصور", "الأمثلة المتحركة توضيحية. لقطات إصدارات التطوير الحقيقية موسومة بوضوح. الصور المهنية المولدة لا تمثل عملاء أو موظفين أو شهادات أو توصيات حقيقية."],
      ["استخدام النص الناتج", "قد يخطئ التعرف على الكلام وتوليد الملخصات. راجع المخرجات قبل إرسالها أو نشرها أو اتخاذ قرارات بناءً عليها، واحصل على موافقة المشاركين قبل تسجيل الاجتماعات."],
      ["الشروط التجارية", "تنتظر شروط الترخيص والاشتراك والتجديد والإلغاء والاسترداد ومعالجة البيانات المراجعة التجارية والقانونية. الخطط المقترحة لا تنشئ التزام شراء."],
      ["الاستفسارات", "تواصل مع الفريق القانوني بشأن العقود. تبقى الاتفاقيات المكتوبة القائمة خاضعة لشروطها الخاصة."]]],
  },
};

export function InformationPage({ kind, ar }: { kind: InformationKind; ar: boolean }) {
  const [eyebrow, title, intro, sections] = content[kind][ar ? "ar" : "en"];
  const email = kind === "privacy" ? COMPANY_EMAILS.privacy : kind === "terms" ? COMPANY_EMAILS.legal : kind === "security" || kind === "help" ? COMPANY_EMAILS.support : COMPANY_EMAILS.general;
  return <main id="flow-main" className={`flow-page flow-info flow-info-${kind}`}><section className="flow-hero flow-short-hero"><p className="flow-eyebrow">{eyebrow}</p><h1>{title}</h1><p className="flow-hero-copy">{intro}</p>{kind === "integrations" ? <VoiceCapsule ar={ar} /> : null}</section><div className="flow-info-body flow-wrap"><aside><p className="flow-eyebrow">{ar ? "في هذه الصفحة" : "ON THIS PAGE"}</p>{sections.map(([heading], i) => <a href={`#info-${i}`} key={heading}>{heading}</a>)}</aside><div>{sections.map(([heading, copy], i) => <section id={`info-${i}`} key={heading}><h2>{heading}</h2><p>{copy}</p></section>)}<a className="flow-text-link" href={`mailto:${email}`}>{email}</a>{kind === "about" ? <div className="flow-company-links">{[["/business", "Flow for teams", "فلو للفرق"], ["/lab", "Flow Lab", "مختبر فلو"], ["/careers", "Careers", "الوظائف"], ["/contact", "Contact", "تواصل معنا"]].map(([href, en, arabic]) => <Link href={href} key={href}>{ar ? arabic : en}</Link>)}</div> : null}</div></div>{kind === "about" ? <div className="flow-founder"><FounderAndTeamSection locale={ar ? "ar" : "en"} /></div> : null}{kind === "help" ? <FAQ ar={ar} /> : null}<section className="flow-info-close"><FlowButton href={kind === "security" ? "/business" : "/download"}>{ar ? "اكتشف الخطوة التالية" : "Explore your next step"}</FlowButton></section></main>;
}
