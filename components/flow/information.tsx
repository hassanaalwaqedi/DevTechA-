import Link from "next/link";
import { COMPANY_EMAILS } from "@/lib/company-emails";
import { FlowButton, VoiceCapsule } from "./primitives";
import { FAQ } from "./experiences";
import { FounderAndTeamSection } from "@/components/team/FounderAndTeamSection";

export type InformationKind = "integrations" | "security" | "help" | "about" | "privacy" | "terms";
const content: Record<InformationKind, { en: [string, string, string, string[][]]; ar: [string, string, string, string[][]] }> = {
  integrations: {
    en: ["YOUR WORKSPACE, WITH A VOICE", "Keep your favorite tools.", "Bring a more natural way of writing into your day.", [
      ["Compatible Windows text fields", "Dictation has been locally verified with common messaging, email, document, and development text fields. Compatibility depends on the application and field. If insertion cannot be completed safely, use the explicit copy fallback."],
      ["Meeting audio", "The Windows implementation captures microphone and system audio. This is operating-system audio capture, not a native integration or endorsement by a meeting provider."],
      ["Calendars", "Google Calendar read-only synchronization is implemented in development builds. Public connector access remains in preparation. See the Google integration guide for permissions and disconnection."],
      ["Workflow actions", "External actions and deeper integrations are research directions. No third-party automation marketplace is currently available."]]],
    ar: ["صوتك في مساحة عملك", "احتفظ بأدواتك المفضلة.", "وأضف طريقة طبيعية للكتابة إلى يومك.", [
      ["حقول النص المتوافقة في ويندوز", "تم التحقق محليًا من الإملاء في حقول شائعة للبريد والرسائل والمستندات والبرمجة. يعتمد التوافق على التطبيق والحقل؛ إذا تعذّر الإدخال الآمن، استخدم النسخ اليدوي."],
      ["صوت الاجتماعات", "يلتقط إصدار ويندوز صوت الميكروفون والجهاز. هذا التقاط صوت على مستوى النظام، وليس تكاملًا أصليًا أو اعتمادًا من مزودي الاجتماعات."],
      ["التقاويم", "دعم التقويم المحلي منفّذ. مزامنة جوجل ومايكروسوفت الحية قادمة؛ البنية الأولية لربط الحسابات لا توفر مزامنة أحداث فعلية بعد."],
      ["إجراءات العمل", "الإجراءات الخارجية والتكاملات المتقدمة اتجاهات بحثية. لا يتوفر سوق لأتمتة التطبيقات حاليًا."]]],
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
    en: ["A LITTLE GUIDANCE", "Let’s find your flow.", "Practical guidance for the current development experience.", [
      ["Getting started", "Public installers are not available yet. Register your interest on the Get Flow page. Existing testers should use the build and setup instructions supplied by the team."],
      ["Windows dictation", "Focus a compatible text field. The default shortcut is Ctrl + Alt + H, though your configuration may differ. Start, speak, and stop. Review the text before sending."],
      ["When text doesn’t appear", "Check microphone permissions, the selected input device, connection status, and target-field compatibility. Use the explicit copy recovery action if the application focus changed."],
      ["Recording a meeting", "Get participant consent. Confirm both microphone and system audio capture, start the session, then stop and review the transcript and generated summary."],
      ["Need a person?", "Email support with your operating system, app build, and a description of the issue. Avoid sending passwords, private recordings, or confidential transcripts."]]],
    ar: ["مساعدة في وقتها", "لنجد إيقاعك مع فلو.", "إرشادات عملية لتجربة التطوير الحالية.", [
      ["البدء", "لا تتوفر مثبتات عامة بعد. سجّل اهتمامك من صفحة الحصول على فلو. على المشاركين الحاليين في الاختبار اتباع تعليمات الإصدار التي يرسلها الفريق."],
      ["الإملاء في ويندوز", "حدد حقل نص متوافقًا. الاختصار الافتراضي Ctrl + Alt + H، وقد يختلف وفق إعداداتك. ابدأ، وتحدث، ثم أوقف التسجيل وراجع النص قبل إرساله."],
      ["عندما لا يظهر النص", "تحقق من إذن الميكروفون وجهاز الإدخال والاتصال وتوافق الحقل. استخدم استعادة النص بالنسخ إذا تغيّر التطبيق النشط."],
      ["تسجيل اجتماع", "احصل على موافقة المشاركين، وتحقق من التقاط صوت الميكروفون والجهاز، ثم ابدأ الجلسة. أوقفها وراجع النص والملخص الناتج."],
      ["تحتاج إلى مساعدة؟", "راسل الدعم باسم النظام وإصدار التطبيق ووصف المشكلة. تجنب إرسال كلمات المرور أو التسجيلات الخاصة أو النصوص السرية."]]],
  },
  about: {
    en: ["HELLO, WE’RE HIRZEXA", "Technology, closer to people.", "We’re building a more natural way to write, communicate, and capture meetings with your voice.", [
      ["A voice for the way we work", "HIRZEXA Flow is our flagship productivity direction: dictation, thoughtful writing, and meeting intelligence, with Arabic-speaking professionals at the center."],
      ["Arabic from the beginning", "Regional dialects, natural code-switching, and a considered Arabic interface belong at the foundation of the experience."],
      ["Engineering behind the experience", "Flow brings dictation, writing refinement, and meeting intelligence into one product direction. Explore how it fits your work, or talk to us about your team’s needs."]]],
    ar: ["أهلًا، نحن هيرزيكسا", "تقنية أقرب إلى الإنسان.", "نبني طريقة طبيعية للكتابة والتواصل وتدوين الاجتماعات بصوتك.", [
      ["صوت لطريقة عملنا", "هيرزيكسا فلو هو اتجاهنا الرئيسي في الإنتاجية: الإملاء وصياغة النصوص وذكاء الاجتماعات، مع وضع المحترفين الناطقين بالعربية في قلب التجربة."],
      ["العربية من البداية", "اللهجات المحلية والمزج الطبيعي بين اللغات وواجهة عربية متقنة عناصر أساسية في تصميم التجربة."],
      ["هندسة وراء التجربة", "يجمع فلو الإملاء وصياغة النصوص وذكاء الاجتماعات في تجربة واحدة. استكشف كيف ينسجم مع عملك، أو تحدث معنا عن احتياجات فريقك."]]],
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
    en: ["AVAILABILITY & TERMS", "Know where things stand.", "Information about this website and the upcoming public release.", [
      ["Current availability", "The site introduces HIRZEXA Flow and its development capabilities. Public installers and paid checkout are not yet available. Registering interest sends an inquiry; it does not grant product access or create a subscription."],
      ["Demonstrations and imagery", "Animated examples are illustrative. Actual development screenshots are labeled. Generated professional photography does not represent real customers, employees, testimonials, or endorsements."],
      ["Using generated text", "Speech recognition and generated summaries can contain mistakes. Review outputs before sending, publishing, or using them to make decisions. Obtain participant consent before recording meetings."],
      ["Commercial terms", "Final license, subscription, renewal, cancellation, refund, and data-processing terms await commercial and legal approval. No prices or entitlements shown as planned create a purchase commitment."],
      ["Questions", "Contact our legal team for contractual inquiries. Existing written agreements remain governed by their own terms."]]],
    ar: ["الإتاحة والشروط", "اعرف المرحلة الحالية.", "معلومات عن الموقع والإصدار العام المرتقب.", [
      ["الإتاحة الحالية", "يعرّف الموقع بهيرزيكسا فلو وقدراته قيد التطوير. لا تتوفر مثبتات عامة أو عملية دفع. تسجيل الاهتمام يرسل استفسارًا ولا يمنح وصولًا للمنتج أو ينشئ اشتراكًا."],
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
