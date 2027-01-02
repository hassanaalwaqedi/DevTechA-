export interface GuideStep {
  title: string;
  body: string;
}

export interface GuideFaq {
  q: string;
  a: string;
}

export interface GuideLocaleContent {
  title: string;
  seoTitle: string;
  description: string;
  eyebrow: string;
  readTime: string;
  intro: string;
  stepsHeading: string;
  steps: GuideStep[];
  proTipsHeading: string;
  proTips: string[];
  faqs: GuideFaq[];
  keywords: string[];
}

export interface GuideExampleSlot {
  spoken: string;
  written: string;
}

export interface GuideVideoSlot {
  src: string;
  poster: string;
  caption?: string;
}

export interface FlowGuide {
  slug: string;
  publishedAt: string;
  modifiedAt?: string;
  relatedPath: string;
  relatedLabelAr: string;
  relatedLabelEn: string;
  realExample?: GuideExampleSlot | null;
  demoVideo?: GuideVideoSlot | null;
  ar: GuideLocaleContent;
  en: GuideLocaleContent;
}

export const FLOW_GUIDES: FlowGuide[] = [
  {
    slug: "record-zoom-teams-without-bot",
    publishedAt: "2026-12-25",
    relatedPath: "/meeting-minutes",
    relatedLabelAr: "صفحة كتابة محضر الاجتماع وتلخيص Zoom وTeams",
    relatedLabelEn: "Bot-Free AI Meeting Minutes",
    ar: {
      eyebrow: "دليل الاجتماعات · بدون بوت",
      title: "كيف تسجّل وتلخّص اجتماع Zoom أو Teams بالعربي بدون ما يدخل بوت؟",
      seoTitle: "كيف تسجل وتلخص اجتماع Zoom وTeams وGoogle Meet بالعربي بدون بوت | HIRZEXA Flow",
      description:
        "خطوات عملية لتسجيل وتفريغ وتلخيص اجتماعات Zoom وMicrosoft Teams وGoogle Meet بالعربية واللهجات على ويندوز بدون إدخال أي بوت محرج للمكالمة.",
      readTime: "3 دقائق قراءة",
      intro:
        "كثير من المدراء والفرق يتجنّبون أدوات تلخيص الاجتماعات التقليدية لأنها تُدخل حسابًا غريبًا («AI Bot») يظهر أمام العملاء ويسبب إحراجًا. إليك الطريقة الأنظف لالتقاط صوت الاجتماع وتلخيصه بالعربية والإنجليزية بدون أي بوت.",
      stepsHeading: "الخطوات العملية (أقل من دقيقتين)",
      steps: [
        {
          title: "1. ثبّت HIRZEXA Flow من Microsoft Store وسجّل الدخول",
          body: "حمّل التطبيق المجاني لنظام Windows 10/11 من متجر مايكروسوفت الرسمي. لا تحتاج إضافات متصفح أو صلاحيات مشرف Zoom.",
        },
        {
          title: "2. أعلِم المشاركين بالتسجيل (موافقة واضحة وشفافة)",
          body: "نؤمن بالتدوين المسؤول؛ احرص دائمًا على إخبار الحاضرين في بداية المكالمة أنك تستخدم أداة لتدوين ملخص الاجتماع والقرارات.",
        },
        {
          title: "3. اضغط «تسجيل فوري» أو «انضمام وبدء Notetaker» من التقويم",
          body: "يلتقط HIRZEXA Flow صوت الميكروفون وصوت النظام (WASAPI Loopback) محليًا على ويندوز، فيسمع صوتك وصوت جميع المشاركين في Zoom أو Microsoft Teams أو Google Meet بصمت تام ودون دخول أي بوت.",
        },
        {
          title: "4. استلم الملخص والقرارات والمهام وصدّرها بضغطة زر",
          body: "فور انتهاء المكالمة، يجهّز فلو نصًا كاملًا + ملخصًا تنفيذيًا + قرارات + مهام، مع إمكانية طرح أسئلة عبر Ask AI بالتوقيت الزمني وتصديرها فورًا إلى Notion أو Slack أو Jira أو GitHub.",
        },
      ],
      proTipsHeading: "نصائح لأفضل دقة بالعربية واللهجات",
      proTips: [
        "استخدم سماعة أذن أو ميكروفون واضح لمنع صدى السماعة الخارجية أثناء التسجيل.",
        "أضف أسماء مشاريعك وعملائك في «القاموس الشخصي» ليُكتب كل اسم بدقة 100% في المحضر.",
        "اربط تقويم Google أو Outlook لتظهر اجتماعاتك القادمة تلقائيًا في بطاقة «التالي» أعلى صفحة الملاحظات.",
      ],
      faqs: [
        {
          q: "هل يظهر إشعار بوت للعملاء في Zoom أو Google Meet؟",
          a: "لا، لا ينضم أي بوت أو مشارك إضافي للمكالمة لأن التقاط الصوت يتم محليًا على نظام ويندوز.",
        },
        {
          q: "هل يعمل على الاجتماعات الحضورية في المكتب أيضًا؟",
          a: "نعم، يمكنك اختيار وضع الميكروفون فقط لتلخيص أي اجتماع حضوري في قاعة الاجتماعات.",
        },
      ],
      keywords: [
        "تسجيل اجتماع زوم بدون بوت",
        "تلخيص اجتماع تيمز بالعربي",
        "برنامج يلخص اجتماعات Google Meet بدون بوت",
        "تفريغ اجتماعات اونلاين عربي",
      ],
    },
    en: {
      eyebrow: "MEETING GUIDE · BOT-FREE",
      title: "How to Record & Summarize Zoom, Teams & Google Meet Without a Bot",
      seoTitle: "How to Summarize Zoom, Teams & Google Meet Without a Bot | HIRZEXA Flow",
      description:
        "Step-by-step guide to capturing and summarizing Zoom, Microsoft Teams, and Google Meet calls in Arabic & English on Windows without inviting an awkward meeting bot.",
      readTime: "3 min read",
      intro:
        "Many professionals stop using cloud meeting bots because an uninvited participant titled “AI Notetaker” creates friction with clients. Here is how to capture clean bilingual transcripts and summaries silently on Windows.",
      stepsHeading: "Step-by-Step Setup (Under 2 Minutes)",
      steps: [
        {
          title: "1. Install HIRZEXA Flow from the Microsoft Store",
          body: "Download the verified Windows 10/11 app (Store ID 9N6NHN4CH5ST). No Zoom admin approval or browser extensions required.",
        },
        {
          title: "2. Inform Call Participants Clearly",
          body: "Bot-free never means secret recording — always notify attendees at the start of the call that you are capturing meeting notes.",
        },
        {
          title: "3. Click Quick Record or Start from Your Synced Calendar",
          body: "HIRZEXA Flow captures both microphone and Windows system audio (WASAPI loopback), working seamlessly with Zoom, Microsoft Teams, Google Meet, or in-person sessions.",
        },
        {
          title: "4. Review Summary, Decisions & Export in One Click",
          body: "Within moments after ending the call, get a structured summary, decisions, action items, timestamped Ask AI answers, and 1-click export to Notion, Slack, Jira, or GitHub.",
        },
      ],
      proTipsHeading: "Tips for Maximum Bilingual Accuracy",
      proTips: [
        "Use headphones during online calls to keep microphone and system audio tracks crisp.",
        "Add company names, client names, and product acronyms to your Personal Dictionary.",
        "Connect Google Calendar or Outlook so upcoming calls appear in your top hero card.",
      ],
      faqs: [
        {
          q: "Does a bot appear in the Zoom or Teams participant list?",
          a: "Never. Audio capture happens locally on Windows via OS loopback, so zero bots enter your calls.",
        },
        {
          q: "Does it work for Arabic and English mixed meetings?",
          a: "Yes — it handles MSA, Gulf/Saudi, Egyptian, Levantine, Yemeni dialects, and mixed English terminology.",
        },
      ],
      keywords: [
        "record zoom without bot",
        "bot-free meeting notetaker windows",
        "summarize teams meeting without bot",
      ],
    },
  },
  {
    slug: "write-arabic-meeting-minutes-ai",
    publishedAt: "2026-12-25",
    relatedPath: "/meeting-minutes",
    relatedLabelAr: "تعرّف على ميزة محضر الاجتماع بالذكاء الاصطناعي",
    relatedLabelEn: "Explore AI Meeting Minutes",
    ar: {
      eyebrow: "دليل العمل والإدارة",
      title: "كيف تكتب محضر اجتماع رسمي بالذكاء الاصطناعي في دقيقتين؟",
      seoTitle: "كيف تكتب محضر اجتماع رسمي بالذكاء الاصطناعي بالعربي في دقيقتين | HIRZEXA Flow",
      description:
        "تعلّم كيف تحوّل أي اجتماع عمل بالعربية أو اللهجات إلى محضر اجتماع رسمي متكامل (ملخص + قرارات + مهام بأسماء المسؤولين) باستخدام HIRZEXA Flow.",
      readTime: "3 دقائق قراءة",
      intro:
        "كتابة محضر الاجتماع بعد المكالمات تستهلك عادةً 20 إلى 40 دقيقة من وقت المدير أو منسّق المشروع — وغالبًا ما تُنسى تفاصيل مهمة. بالذكاء الاصطناعي يمكنك تجهيز محضر رسمي دقيق قبل أن تغلق نافذة الاجتماع.",
      stepsHeading: "طريقة إعداد محضر اجتماع احترافي تلقائيًا",
      steps: [
        {
          title: "1. ابدأ التسجيل عبر HIRZEXA Flow Notetaker",
          body: "سواء كان الاجتماع عبر Zoom أو Teams أو Google Meet أو حضوريًا، افتح صفحة «الملاحظات الذكية» واضغط «تسجيل فوري» بموافقة الفريق.",
        },
        {
          title: "2. تكلّم بطبيعتك دون تكلّف",
          body: "لا داعي لتغيير لهجتك أو التوقف لإملاء النقاط؛ يفهم التطبيق اللهجة السعودية والمصرية والشامية واليمنية ويميز المصطلحات الإنجليزية تلقائيًا.",
        },
        {
          title: "3. راجع الأقسام الأربعة الجاهزة في المحضر",
          body: "ستجد فورًا: (1) الملخص التنفيذي، (2) المواضيع الرئيسية، (3) القرارات المعتمدة، (4) بنود العمل والمهام (Action Items) المرتبطة بالتوقيت.",
        },
        {
          title: "4. شارك أو صدّر المحضر للفريق فورًا",
          body: "أرسله بضغطة زر إلى صفحة المشروع في Notion أو قناة Slack أو تذكرة Jira، أو انسخه مباشرة إلى البريد الإلكتروني.",
        },
      ],
      proTipsHeading: "عناصر لا غنى عنها في أي محضر اجتماع عربي ناجح",
      proTips: [
        "اذكر اسم الشخص المسؤول والموعد النهائي بوضوح أثناء النقاش (مثل: «خالد يتولى إرسال العرض يوم الخميس») ليُدرج تلقائيًا في قائمة المهام.",
        "استخدم شريط Ask AI للتحقق من أي رقم أو التزام مالي ذُكر خلال الاجتماع بالتوقيت الدقيق.",
        "فعّل مشاركة القاموس في باقة Team حتى تتوحّد مسميات الإدارات والمشاريع لدى كل موظفي الشركة.",
      ],
      faqs: [
        {
          q: "هل ينفع للمحاضر الحكومية أو محاضر اللجان والشركات في السعودية والخليج؟",
          a: "نعم، يُخرج التطبيق بنية رسمية واضحة (ملخص، قرارات، مهام) يمكنك تعديلها أو تصديرها مباشرة إلى قوالب شركتك في Word أو Notion.",
        },
      ],
      keywords: [
        "كتابة محضر اجتماع بالذكاء الاصطناعي",
        "نموذج محضر اجتماع جاهز",
        "برنامج كتابة محضر اجتماع عربي",
        "تلخيص اجتماعات الشركات",
      ],
    },
    en: {
      eyebrow: "OPERATIONS & TEAMS GUIDE",
      title: "How to Write Structured Arabic & English Meeting Minutes in 2 Minutes",
      seoTitle: "Write Arabic & Bilingual Meeting Minutes Automatically with AI | HIRZEXA Flow",
      description:
        "Learn how to turn any bilingual team call into formal meeting minutes — executive summary, key decisions, and owners — in minutes with HIRZEXA Flow.",
      readTime: "3 min read",
      intro:
        "Writing clean meeting minutes manually often costs 30 minutes per call and still misses key commitments. Here is a repeatable 2-minute workflow.",
      stepsHeading: "4 Steps to Clean Meeting Minutes",
      steps: [
        {
          title: "1. Capture the Meeting with HIRZEXA Flow Notetaker",
          body: "Start Quick Record on Windows (with attendee consent) for Zoom, Teams, Google Meet, or room meetings.",
        },
        {
          title: "2. Speak Naturally Across Arabic & English",
          body: "Keep your natural pace and code-switching; Flow normalizes mixed speech into structured professional prose.",
        },
        {
          title: "3. Review Summary, Decisions & Action Items",
          body: "Verify the auto-extracted executive overview, topic tags, finalized decisions, and timestamped tasks.",
        },
        {
          title: "4. Export to Notion, Slack, Jira, or Email",
          body: "Send the finalized minutes directly to your workspace in one click while the context is still fresh.",
        },
      ],
      proTipsHeading: "Best Practices for Crisp Minutes",
      proTips: [
        "Recap owners and dates aloud before wrapping up so every action item is captured cleanly.",
        "Use Ask AI to verify exact figures or deadlines with timestamp citations.",
        "Use a shared Team dictionary so client and department names are always spelled consistently.",
      ],
      faqs: [
        {
          q: "Can I edit or customize the minutes before exporting?",
          a: "Yes — every summary, decision, and action item can be reviewed, checked off, copied, or exported to Notion, Slack, Jira, GitHub, or OneDrive.",
        },
      ],
      keywords: [
        "AI meeting minutes generator Arabic",
        "automatic meeting minutes Windows",
        "bilingual meeting summary tool",
      ],
    },
  },
  {
    slug: "voice-typing-word-arabic-dialects",
    publishedAt: "2026-12-25",
    modifiedAt: "2027-01-02",
    relatedPath: "/voice-to-text",
    relatedLabelAr: "صفحة تحويل الصوت إلى نص عربي باللهجات",
    relatedLabelEn: "Arabic Voice-to-Text & Dialects",
    realExample: null,
    demoVideo: null,
    ar: {
      eyebrow: "دليل الإملاء الصوتي في Word",
      title: "الكتابة بالصوت في الوورد بالعربي",
      seoTitle: "الكتابة بالصوت في الوورد بالعربي: الطريقة خطوة بخطوة",
      description:
        "كيف تكتب بصوتك في Word بالعربي؟ خطوات الأداة المدمجة، ولماذا لا يعمل Win + H بالعربي، وطريقة تفهم لهجتك.",
      readTime: "4 دقائق قراءة",
      intro:
        "هناك طريقتان على ويندوز: أداة Dictate داخل Word إن كان عندك اشتراك Microsoft 365، أو برنامج HIRZEXA Flow إن كنت تتكلم بلهجتك، أو تمزج العربي بالإنجليزي، أو تكتب في Outlook وبرامج أخرى.",
      stepsHeading: "الطريقة الثانية: HIRZEXA Flow داخل Word وOutlook",
      steps: [
        {
          title: "1. ثبّت Flow من متجر Microsoft، وسجّل الدخول، واختر لهجتك من الإعدادات",
          body: "اختر لهجتك من الإعدادات (الفصحى، الخليجية، المصرية، الشامية، اليمنية، أو الكشف التلقائي).",
        },
        {
          title: "2. ضع المؤشر في المكان الذي تريد الكتابة فيه",
          body: "افتح Word أو Outlook أو أي برنامج كتابة على ويندوز وضع المؤشر داخل الحقل.",
        },
        {
          title: "3. اضغط مع الاستمرار على Ctrl + Win، وتكلم بشكل طبيعي",
          body: "يمكنك أيضًا اختيار مفتاح واحد مثل Right Ctrl أو Right Alt، أو الضغط على Space أثناء الضغط على الاختصار لوضع اليدين الحرتين.",
        },
        {
          title: "4. ارفع يدك، ويظهر النص مرتبًا مكان المؤشر",
          body: "لا تحتاج إلى نطق علامات الترقيم؛ يُضاف الترقيم تلقائيًا ويُدرج النص مكان المؤشر.",
        },
      ],
      proTipsHeading: "خيارات إضافية داخل HIRZEXA Flow",
      proTips: [
        "اختيار اللهجة والمزج مع الإنجليزية: يمكنك اختيار الفصحى أو اللهجة الخليجية أو المصرية أو الشامية أو اليمنية من الإعدادات، ومزج الكلمات الإنجليزية وسط الجملة العربية.",
        "اختصارات بديلة ووضع اليدين الحرتين (Hands-Free): بالإضافة إلى Ctrl + Win، يدعم Flow مفتاحًا واحدًا مثل Right Ctrl أو Right Alt، أو الضغط على Space أثناء الضغط على الاختصار للكتابة الطويلة بدون استمرار الضغط.",
        "الأساليب حسب التطبيق (Per-App Styles): يمكنك ضبط أسلوب رسمي داخل Word وOutlook، وأسلوب مختصر داخل WhatsApp وSlack.",
        "الاختصارات الصوتية (Voice Snippets): أنشئ عبارة قصيرة محفوظة مثل توقيع البريد أو رابط اجتماع ليُدرج النص المحفوظ عند نطقها.",
        "تحويل النص المحدد (AI Transforms): حدّد أي نص لتحويله إلى صياغة رسمية أو ترجمته من قائمة التحويلات.",
        "الخصوصية ومسار بيانات الإملاء: يُرسل صوت الإملاء والنص عبر اتصال مشفر (TLS) إلى خادم HIRZEXA وواجهة Google Gemini API المدفوعة لتحويل الصوت إلى نص وتحسين الصياغة؛ ولا تُحفظ نصوص الإملاء في قاعدة بياناتنا السحابية (تُحفظ بيانات وصفية للجلسة فقط مثل المدة وعدد الكلمات)، بينما يُحفظ سجل الإملاء الاختياري محليًا على جهازك بتشفير Windows DPAPI.",
      ],
      faqs: [
        {
          q: "هل أحتاج تغيير لغة الكيبورد بين عربي وإنجليزي قبل الكلام؟",
          a: "لا، يمكنك التحدث بالعربية وذكر مصطلحات إنجليزية وسط الجملة دون تبديل لغة لوحة المفاتيح.",
        },
        {
          q: "هل أحتاج إلى Microsoft 365 لاستخدام Flow؟",
          a: "لا. يكتب Flow في المكان الذي يقف فيه المؤشر.",
        },
        {
          q: "هل تعمل الكتابة بالصوت بدون إنترنت؟",
          a: "لا، كلتا الطريقتين تحتاجان إلى الإنترنت.",
        },
        {
          q: "هل يعمل Flow على ويندوز 10؟",
          a: "نعم، على ويندوز 10 و11.",
        },
        {
          q: "زر Dictate غير موجود أو لا يعمل، ما السبب؟",
          a: "تأكد أنك سجلت الدخول بحساب فيه اشتراك Microsoft 365، وأن Word محدّث، وأن الميكروفون مسموح به، وأن المستند ليس للقراءة فقط.",
        },
      ],
      keywords: [
        "الكتابة بالصوت في الوورد",
        "الكتابة بالصوت في الوورد بالعربي",
        "الكتابة بالصوت في Word بالعربي",
        "إملاء صوتي عربي لويندوز",
      ],
    },
    en: {
      eyebrow: "VOICE DICTATION GUIDE",
      title: "How to Voice Type in Microsoft Word & Outlook Across Arabic Dialects",
      seoTitle: "Voice Typing in Microsoft Word & Outlook (Arabic Dialects & English) | HIRZEXA Flow",
      description:
        "Fix built-in Windows and Word dictation errors: dictate instantly in Saudi, Egyptian, Levantine Arabic & English inside Word, Outlook, and Chrome.",
      readTime: "3 min read",
      intro:
        "Windows Voice Typing (Win + H) does not currently list Arabic, and Microsoft Word Dictate requires Microsoft 365 with Saudi, Egyptian, and Bahraini Arabic in preview. Here is how to dictate in Arabic dialects and mixed English inside Word, Outlook, and other Windows apps.",
      stepsHeading: "Set Up Fast Voice Typing in 1 Minute",
      steps: [
        {
          title: "1. Install HIRZEXA Flow & Pick Your Languages",
          body: "Install from the Microsoft Store and choose your preferred Arabic dialect and English settings.",
        },
        {
          title: "2. Pick Hold-to-Talk (Ctrl + Win or Right Ctrl)",
          body: "Hold Ctrl + Win (or a single key like Right Ctrl / Right Alt) for quick replies, or tap Space for Hands-Free long writing.",
        },
        {
          title: "3. Click Inside Word, Outlook, or Chrome & Speak",
          body: "Local WASAPI capture starts as soon as you hold the shortcut. Release the key and punctuated text is inserted at your cursor.",
        },
        {
          title: "4. Set Per-App Writing Styles",
          body: "Keep Outlook and Word formal while keeping WhatsApp Web and Slack concise automatically.",
        },
      ],
      proTipsHeading: "Power-User Dictation Shortcuts",
      proTips: [
        "Create Voice Snippets for recurring email sign-offs, addresses, or calendar links.",
        "Add brand and client names to your Personal Dictionary to improve recognition.",
        "Dictation audio and text are sent over TLS to HIRZEXA's server and the paid Google Gemini API for transcription and refinement; dictated text is not stored in our cloud database (only session metadata such as duration and word count is recorded), while optional local dictation history stays on your Windows PC encrypted with Windows DPAPI.",
      ],
      faqs: [
        {
          q: "Do I need to switch my Windows keyboard layout before dictating?",
          a: "No — speak Arabic, English, or mixed bilingual sentences seamlessly regardless of your keyboard layout.",
        },
      ],
      keywords: [
        "voice typing Microsoft Word Arabic",
        "Windows dictation alternative",
        "Arabic speech to text Word",
      ],
    },
  },
  {
    slug: "translate-whatsapp-voice-40-languages",
    publishedAt: "2026-12-25",
    relatedPath: "/android",
    relatedLabelAr: "صفحة تطبيق أندرويد والترجمة الفورية (40 لغة)",
    relatedLabelEn: "HIRZEXA Flow for Android (40 Languages)",
    ar: {
      eyebrow: "دليل أندرويد وواتساب · 40 لغة",
      title: "كيف تتكلم عربي ويترجم فوري للإنجليزي أو التركي (40 لغة) في واتساب؟",
      seoTitle: "اتكلم عربي ويكتب انجليزي او تركي في الواتس اب (40 لغة) | HIRZEXA Flow",
      description:
        "طريقة استخدام ميزة الترجمة الصوتية الفورية في HIRZEXA Flow لأندرويد: اختر 3 لغات مفضلة من بين 40 لغة عالمية وتكلّم بعفوية ليردّ بلسان الطرف الآخر داخل واتساب.",
      readTime: "3 دقائق قراءة",
      intro:
        "سواء كنت تتواصل مع مورّد في تركيا، أو عميل في أوروبا، أو فريق تقني بالإنجليزية، نسخ الكلام إلى تطبيق ترجمة ثم إعادته لواتساب يضيع وقتك. في HIRZEXA Flow لأندرويد، أصبحت الترجمة الصوتية تتم بضغطة واحدة داخل المحادثة.",
      stepsHeading: "كيف تضبط لغاتك الثلاث المفضلة؟",
      steps: [
        {
          title: "1. افتح الإعدادات واختر 3 لغات من قائمة 40 لغة عالمية",
          body: "أثناء الإعداد الأولي أو من الإعدادات في أي وقت، حدد أكثر 3 لغات تستخدمها في عملك أو سفرك (مثل الإنجليزية، التركية، الفرنسية، الألمانية، الإسبانية، الصينية، وغيرها).",
        },
        {
          title: "2. افتح محادثة واتساب واضغط زر الصوت العائم",
          body: "أثناء الاستماع، يفهم هيرزيكسا فلو أي لغة أو لهجة عربية تتحدث بها دون الحاجة لتغيير إعدادات الميكروفون.",
        },
        {
          title: "3. اختر لغة الإخراج من أزرارك الثلاثة السريعة",
          body: "بلمسة واحدة تتحوّل رسالتك الصوتية إلى نص مترجم بصياغة طبيعية محترفة (وليس ترجمة حرفية مكسّرة) وجاهز للإرسال فورًا في واتساب.",
        },
      ],
      proTipsHeading: "متى تكون هذه الميزة فارقة فعلًا؟",
      proTips: [
        "التجارة والاستيراد والتواصل اليومي مع المصانع والمورّدين في تركيا والصين وأوروبا.",
        "الفرق متعددة الجنسيات التي تستخدم Slack وWhatsApp طوال اليوم.",
        "السفر والعمل عن بُعد مع عملاء دوليين مع الحفاظ على سرعة الردود.",
      ],
      faqs: [
        {
          q: "هل يمكنني تغيير اللغات الثلاث لاحقًا؟",
          a: "نعم في أي لحظة من صفحة الإعدادات، يمكنك استبدال أي لغة من اللغات الثلاث من قائمة 40 لغة عالمية.",
        },
        {
          q: "كيف أحصل على نسخة أندرويد الآن؟",
          a: "تطبيق أندرويد في الاختبار المغلق حاليًا على Google Play؛ تواصل معنا من صفحة أندرويد لإرسال دعوة التجربة المباشرة.",
        },
      ],
      keywords: [
        "اتكلم عربي ويكتب انجليزي في الواتس",
        "ترجمة فورية في الواتس اب بالصوت",
        "كيبورد يترجم عربي تركي انجليزي",
        "ترجمة رسائل الواتساب 40 لغة",
      ],
    },
    en: {
      eyebrow: "ANDROID & WHATSAPP GUIDE · 40 LANGUAGES",
      title: "How to Speak Arabic and Reply Instantly in English, Turkish, or 40 Languages on WhatsApp",
      seoTitle: "Speak Arabic & Translate Instantly in WhatsApp (40 Languages) | HIRZEXA Flow",
      description:
        "Configure 3 pinned quick-translate languages out of 40 global languages in HIRZEXA Flow for Android and reply naturally inside WhatsApp without copy-pasting.",
      readTime: "3 min read",
      intro:
        "Copy-pasting messages back and forth between WhatsApp and translation apps breaks your flow. With HIRZEXA Flow for Android, you speak naturally in your native language and send fluent replies in seconds.",
      stepsHeading: "Set Up Your 3 Quick-Translate Slots",
      steps: [
        {
          title: "1. Pick Any 3 Languages from 40 Global Languages",
          body: "During setup or anytime in Settings, choose the 3 target languages you use most (e.g., English, Turkish, French, German, Spanish, Mandarin).",
        },
        {
          title: "2. Open WhatsApp & Tap the Floating Voice Control",
          body: "Speak freely in any language or Arabic dialect — Flow understands your speech automatically.",
        },
        {
          title: "3. Tap Your Target Language & Send",
          body: "Your spoken message is translated into natural, idiomatic phrasing directly ready to send inside WhatsApp or any chat app.",
        },
      ],
      proTipsHeading: "Ideal Everyday Scenarios",
      proTips: [
        "Cross-border trade and supplier coordination across MENA, Turkey, Europe, and Asia.",
        "Multilingual teams collaborating over WhatsApp, Slack, and Telegram.",
        "Fast, natural replies while traveling or working on mobile.",
      ],
      faqs: [
        {
          q: "Can I swap my 3 pinned languages anytime?",
          a: "Yes — pick any 3 languages from the 40-language catalog anytime in Android Settings.",
        },
      ],
      keywords: [
        "WhatsApp voice translator Android 40 languages",
        "speak Arabic type English WhatsApp",
        "multilingual voice keyboard Android",
      ],
    },
  },
  {
    slug: "connect-meetings-claude-chatgpt-mcp",
    publishedAt: "2026-12-25",
    relatedPath: "/docs/mcp",
    relatedLabelAr: "دليل الإعداد التقني لـ HIRZEXA Knowledge MCP",
    relatedLabelEn: "Technical HIRZEXA Knowledge MCP Docs",
    ar: {
      eyebrow: "دليل الذكاء الاصطناعي · KNOWLEDGE MCP",
      title: "كيف تربط ملخصات اجتماعاتك مع Claude وChatGPT عبر موصّل HIRZEXA MCP؟",
      seoTitle: "ربط ملخصات الاجتماعات مع Claude وChatGPT وCursor عبر HIRZEXA MCP | HIRZEXA Flow",
      description:
        "اربط قرارات ومهام اجتماعاتك مباشرة مع Claude (المعتمد في دليل موصّلات Anthropic الرسمي) وChatGPT وCursor بأمان عبر OAuth 2.1 للقراءة فقط.",
      readTime: "3 دقائق قراءة",
      intro:
        "بدل نسخ ملخصات الاجتماعات يدويًا ولصقها داخل Claude أو ChatGPT، يتيح لك موصّل HIRZEXA Knowledge MCP (المعتمد في دليل موصّلات Claude الرسمي) سؤال مساعدك الذكي مباشرة عن قراراتك ومهامك ومشاريعك من اجتماعاتك السابقة.",
      stepsHeading: "خطوات الربط الآمن (للقراءة فقط)",
      steps: [
        {
          title: "1. افتح إعدادات الموصّلات في Claude أو ChatGPT أو Cursor",
          body: "في Claude يمكنك البحث مباشرة عن «HIRZEXA Flow» في دليل الموصّلات، أو إضافة رابط الخادم الرسمي https://mcp.hirzexa.com/mcp في ChatGPT وCursor.",
        },
        {
          title: "2. سجّل الدخول عبر OAuth 2.1 PKCE بحسابك في HIRZEXA",
          body: "تمنحك شاشة الموافقة صلاحية «للقراءة فقط» (Read-Only) لملخصات ومهام اجتماعاتك — لا يستطيع أي مساعد ذكي حذف أو تعديل بياناتك.",
        },
        {
          title: "3. ابدأ بطرح أسئلة ذكية عبر كل اجتماعاتك",
          body: "جرّب مثلًا: «ما القرارات التي اتفقنا عليها مع فريق المبيعات هذا الشهر؟» أو «اكتب لي إيميل متابعة بناءً على اجتماع أمس».",
        },
        {
          title: "4. تحكّم كامل وإلغاء فوري متى شئت",
          body: "من إعدادات MCP داخل تطبيق HIRZEXA Flow يمكنك رؤية الجلسات المتصلة وإلغاء أي اتصال بضغطة زر واحدة.",
        },
      ],
      proTipsHeading: "أمان وخصوصية MCP في هيرزيكسا فلو",
      proTips: [
        "نصوص الإملاء الصوتي العادية (Dictation) لا تُحفظ في قاعدة بياناتنا ولا تصل أبدًا إلى MCP؛ سجل الإملاء اختياري، ومشفر على جهازك.",
        "يتوفر MCP بتجربة مجانية 7 أيام على الباقة المجانية، وبشكل كامل ومستمر على باقات Pro وTeam.",
        "جميع النتائج مبنية على بيانات اجتماعاتك الفعلية مع التوقيت الزمني (بدون اختلاق).",
      ],
      faqs: [
        {
          q: "هل يستطيع Claude أو ChatGPT قراءة نصوص إملائي الشخصي في واتساب أو الإيميل؟",
          a: "لا أبدًا. يُرسل صوتك عبر اتصال مشفر إلى خادم HIRZEXA وGoogle Gemini لتحويله إلى نص وترتيبه. لا نحفظ صوت الإملاء ولا نصه في قاعدة بياناتنا، بل بيانات الاستخدام فقط، مثل المدة وعدد الكلمات. وسجل الإملاء اختياري، ويُحفظ مشفرًا على جهازك، وموصّل MCP يقرأ فقط ملاحظات الاجتماعات المخوّلة منك.",
        },
      ],
      keywords: [
        "ربط الاجتماعات مع Claude MCP",
        "ربط الاجتماعات مع ChatGPT",
        "HIRZEXA Flow Claude connector",
        "Knowledge MCP عربي",
      ],
    },
    en: {
      eyebrow: "AI WORKFLOWS · KNOWLEDGE MCP",
      title: "How to Connect Your Meeting Notes to Claude, ChatGPT & Cursor via Knowledge MCP",
      seoTitle: "Connect Meeting Notes to Claude, ChatGPT & Cursor via MCP | HIRZEXA Flow",
      description:
        "Connect your authorized HIRZEXA Flow meeting summaries, decisions, and action items to Claude (approved in Anthropic's Connector Directory), ChatGPT, and Cursor via read-only OAuth 2.1.",
      readTime: "3 min read",
      intro:
        "Stop copy-pasting meeting notes into AI chats. HIRZEXA Knowledge MCP — approved for Anthropic's official Claude Connector Directory — lets Claude, ChatGPT, and Cursor query your authorized meeting decisions and tasks directly.",
      stepsHeading: "Connect in 4 Quick Steps",
      steps: [
        {
          title: "1. Add HIRZEXA Flow in Claude, ChatGPT, or Cursor",
          body: "Find HIRZEXA Flow in Claude Connectors or add https://mcp.hirzexa.com/mcp in ChatGPT or Cursor MCP settings.",
        },
        {
          title: "2. Authorize Read-Only OAuth 2.1 Access",
          body: "Sign in with your HIRZEXA account. All 7 MCP tools are strictly read-only — external AI clients cannot delete or overwrite your notes.",
        },
        {
          title: "3. Ask Cross-Meeting Questions",
          body: "Ask prompts like “Summarize all Q1 action items assigned to engineering” or “Draft a follow-up email from yesterday's client call.”",
        },
        {
          title: "4. Revoke Access Anytime in One Click",
          body: "Review connected sessions and revoke MCP tokens instantly inside HIRZEXA Flow Settings.",
        },
      ],
      proTipsHeading: "Privacy Guarantees",
      proTips: [
        "Dictation audio and text are not stored in our database and are never exposed via MCP; optional dictation history stays encrypted on your PC.",
        "Includes a 7-day MCP trial on Free and full ongoing access on Pro and Team.",
        "Every answer is grounded in your real meeting transcripts and timestamps.",
      ],
      faqs: [
        {
          q: "Can Claude or ChatGPT see my private voice dictations?",
          a: "No. Your voice is sent over an encrypted connection to HIRZEXA's server and Google Gemini to be turned into clean text. We do not store dictation audio or text in our database, only usage data such as duration and word count. Dictation history is optional and stays encrypted on your PC, and MCP reads only your authorized meeting notes.",
        },
      ],
      keywords: [
        "HIRZEXA Flow Claude connector",
        "connect meeting notes to Claude MCP",
        "ChatGPT meeting notes MCP",
      ],
    },
  },
  {
    slug: "send-translated-voice-notes-in-your-own-voice",
    publishedAt: "2026-12-27",
    relatedPath: "/voice-reply",
    relatedLabelAr: "صفحة الرد الصوتي بصوتك الشخصي (40+ لغة)",
    relatedLabelEn: "Personal Voice Reply Translator (40+ Languages)",
    ar: {
      eyebrow: "الرد الصوتي بصوتك الشخصي · 40+ لغة",
      readTime: "3 دقائق قراءة",
      title: "كيف ترسل رسالة صوتية مترجمة بصوتك الشخصي في واتساب (40+ لغة)؟",
      seoTitle:
        "كيف ترسل رسالة صوتية مترجمة بصوتك الشخصي في واتساب بـ 40 لغة | HIRZEXA Flow",
      description:
        "تعلّم كيف تتحدث بلغتك الطبيعية مع كتابة مباشرة (Live) وترسل رسالة صوتية مترجمة بنفس نبرة صوتك الحقيقية إلى التركية أو الإنجليزية أو الإيطالية أو الإسبانية أو أي من 40+ لغة داخل واتساب.",
      intro:
        "بدل إرسال نص مترجم بارد أو صوت آلي غريب، يتيح لك HIRZEXA Flow على أندرويد التحدث بلغتك الأم وإرسال رسالة صوتية مترجمة بصوتك الحقيقي إلى أكثر من 40 لغة — مع معاينة كاملة قبل المشاركة.",
      stepsHeading: "الخطوات العملية (أقل من دقيقة)",
      steps: [
        {
          title: "1. أكمل إعداد «صوتك الشخصي» لمرة واحدة (25 ثانية)",
          body: "افتح شاشة «صوتك الشخصي» داخل HIRZEXA Flow، اقرأ عبارة التحقق القصيرة وتحدّث بطبيعتك 15–20 ثانية في مكان هادئ. تُحفظ تسجيلاتك محلياً على جهازك فقط.",
        },
        {
          title: "2. افتح محادثة واتساب واضغط «صوت» على الفقاعة العائمة",
          body: "تحدّث بأي لغة (العربية بأي لهجة، الإنجليزية، التركية، الفرنسية، الإسبانية...) — يلتقط فلو كلامك مع ظهور النص مباشرة (Live) أمامك.",
        },
        {
          title: "3. استمع للمعاينة وبدّل اللغة بضغطة واحدة إذا أردت",
          body: "خلال ثوانٍ يعرض لك المقطع الصوتي بصوتك الشخصي باللغة المختارة (صيغة OGG/Opus) مع النص الأصلي والمترجم، ويمكنك التبديل إلى أي لغة أخرى من 40+ لغة دون إعادة التسجيل.",
        },
        {
          title: "4. اضغط «واتساب» أو «مشاركة» للإرسال",
          body: "اختر المحادثة وأرسل الرسالة الصوتية فوراً. لا يتم إرسال أي مقطع تلقائياً دون موافقتك.",
        },
      ],
      proTipsHeading: "نصائح لأفضل جودة صوتية",
      proTips: [
        "ثبّت أكثر 3 لغات تستخدمها (مثلاً الإنجليزية والتركية والإيطالية) من الإعدادات لتظهر مباشرة على بطاقة المعاينة.",
        "عند الترجمة إلى العربية يمكنك اختيار لهجتك المفضلة: سعودي، يمني، مصري، شامي، أو فصحى.",
        "إذا انقطع الإنترنت أثناء التسجيل، يحفظ التطبيق تسجيلك محلياً لتعيد المحاولة بضغطة واحدة عند عودة الاتصال.",
      ],
      faqs: [
        {
          q: "هل تعمل الميزة بين الإنجليزية والإيطالية أو الإسبانية وليس العربية فقط؟",
          a: "نعم، الميزة عالمية بالكامل وتكتشف تلقائياً أكثر من 70 لغة إدخال وتترجم صوتياً بصوتك الشخصي إلى أكثر من 40 لغة عالمية.",
        },
        {
          q: "هل تُخزّن بصمتي الصوتية على سيرفرات خارجية؟",
          a: "لا، يتم استخدام مفتاح صوتي مؤقت غير مخزّن (store=False) وتبقى تسجيلاتك محلياً على جهازك فقط مع إمكانية الحذف الفوري بضغطة زر.",
        },
      ],
      keywords: [
        "ترجمة رسالة صوتية بصوتي في واتساب",
        "رد صوتي مترجم بصوتك الشخصي 40 لغة",
        "اتكلم عربي ويطلع صوتي بالتركي او الانجليزي",
        "translate voice message in my own voice whatsapp",
      ],
    },
    en: {
      eyebrow: "PERSONAL VOICE REPLY · 40+ LANGUAGES",
      readTime: "3 min read",
      title: "How to Send Translated WhatsApp Voice Notes in Your Own Voice (40+ Languages)",
      seoTitle:
        "How to Send Translated WhatsApp Voice Messages in Your Own Voice (40+ Languages) | HIRZEXA Flow",
      description:
        "Speak naturally in any language with live captions and send a translated WhatsApp voice note in your own real voice across 40+ languages — English, Spanish, Italian, Turkish, French, German, Arabic & more.",
      intro:
        "Instead of copying text into a translator or sending robotic TTS audio, HIRZEXA Flow for Android lets you speak in your native language and send a translated OGG/Opus voice message that genuinely sounds like you across 40+ global languages.",
      stepsHeading: "Step-by-Step Walkthrough",
      steps: [
        {
          title: "1. Complete Your One-Time 25-Second Voice Setup",
          body: "Open Your Voice in HIRZEXA Flow, read a short verification phrase, and speak naturally for 15–20 seconds in a quiet spot. Your recordings stay privately on your device.",
        },
        {
          title: "2. Open WhatsApp & Tap Voice on the Floating Bubble",
          body: "Speak freely in any of 70+ auto-detected languages (English, Arabic dialects, Spanish, Turkish, French, German, and more) while watching live captions appear in real time.",
        },
        {
          title: "3. Preview Your Voice & Switch Languages in 1 Tap",
          body: "Listen to your translated voice clip alongside both transcripts before sharing. Want to send the exact same clip in Italian, Spanish, or Arabic too? Tap another language chip without re-recording.",
        },
        {
          title: "4. Tap WhatsApp or Share",
          body: "Send the WhatsApp-ready OGG/Opus voice clip straight into your chat. Nothing is ever sent automatically without your confirmation.",
        },
      ],
      proTipsHeading: "Tips for Best Results",
      proTips: [
        "Pin your top 3 languages in Settings (e.g., Spanish, Italian, Turkish) for 1-tap switching on the preview card.",
        "When translating into Arabic, pick your preferred natural dialect (Saudi/Gulf, Egyptian, Levantine, Yemeni, or MSA).",
        "If your mobile connection drops mid-recording, your clip is preserved locally so you can retry in 1 tap once back online.",
      ],
      faqs: [
        {
          q: "Does this work for global language pairs like English to Italian or Spanish?",
          a: "Yes. HIRZEXA Flow auto-detects 70+ spoken input languages and speaks your translated reply in your own voice across 40+ global languages.",
        },
        {
          q: "Are my voice recordings stored on cloud servers or used for AI training?",
          a: "No. Personal Voice relies on a stateless, non-stored voice key (store=False), never trains public AI models on your voice, and can be deleted permanently in 1 tap.",
        },
      ],
      keywords: [
        "translate voice message in my own voice whatsapp",
        "send voice note in another language my voice",
        "AI voice translator 40 languages Android",
        "speak English send Italian Spanish voice note",
      ],
    },
  },
];

export function getFlowGuide(slug: string): FlowGuide | undefined {
  return FLOW_GUIDES.find((g) => g.slug === slug);
}
