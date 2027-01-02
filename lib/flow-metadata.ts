import type { Metadata } from "next";
import { getLocale } from "@/lib/locale";
import { SITE_URL } from "@/lib/site";

const titles: Record<string, [string, string]> = {
  "/": [
    "HIRZEXA Flow — AI Voice Dictation, Bot-Free Meeting Notetaker & 40+ Language Voice Reply",
    "هيرزيكسا فلو (HIRZEXA Flow) — الإملاء الصوتي، تدوين الاجتماعات بدون بوت، والرد الصوتي بصوتك بـ 40+ لغة",
  ],
  "/voice-reply": [
    "Translate Voice Messages in Your Own Voice (40+ Languages) for WhatsApp & Android | HIRZEXA Flow",
    "الرد الصوتي المترجم بصوتك الشخصي لأكثر من 40 لغة داخل واتساب وأندرويد | HIRZEXA Flow",
  ],
  "/features": [
    "All Features — Voice Dictation, Personal Voice Reply (40+ Languages), Bot-Free Notetaker & MCP | HIRZEXA Flow",
    "جميع ميزات هيرزيكسا فلو — الإملاء الفوري، الرد الصوتي بصوتك (40+ لغة)، تدوين الاجتماعات وMCP | HIRZEXA Flow",
  ],
  "/changelog": [
    "Changelog & Release Notes — What’s New in HIRZEXA Flow",
    "سجل التحديثات والإصدارات — ما الجديد في هيرزيكسا فلو",
  ],
  "/meeting-minutes": [
    "AI Arabic & Bilingual Meeting Minutes — Summarize Zoom, Teams & Meet Without a Bot | HIRZEXA Flow",
    "كتابة محضر اجتماع بالذكاء الاصطناعي وتلخيص اجتماعات Zoom وTeams بالعربي بدون بوت | HIRZEXA Flow",
  ],
  "/android": [
    "HIRZEXA Flow for Android — Translate WhatsApp Voice Notes & Reply in Your Own Voice (40+ Languages)",
    "هيرزيكسا فلو لأندرويد — ترجمة فويسات واتساب والرد الصوتي بصوتك الشخصي (40+ لغة) | HIRZEXA Flow",
  ],
  "/voice-to-text": [
    "Arabic Voice-to-Text & Dialects for Word, Outlook & Windows — Better Than Built-in Dictation | HIRZEXA Flow",
    "تحويل الصوت إلى نص عربي باللهجات — أفضل برنامج للكتابة بالصوت في Word والكمبيوتر | HIRZEXA Flow",
  ],
  "/students-lectures": [
    "AI Lecture Notetaker & PDF Summarizer for Students & Researchers | HIRZEXA Flow",
    "تلخيص المحاضرات الجامعية وتفريغ الصوت وملفات PDF بالذكاء الاصطناعي للطلاب | HIRZEXA Flow",
  ],
  "/guides": [
    "Practical Guides — Bot-Free Meeting Minutes, Arabic Voice Typing, WhatsApp Translation & MCP | HIRZEXA Flow",
    "أدلة عملية: تلخيص Zoom بدون بوت، محضر الاجتماع، الكتابة بالصوت في Word، ترجمة واتساب وMCP | HIRZEXA Flow",
  ],
  "/docs/mcp": [
    "HIRZEXA Knowledge MCP Setup Guide — Connect Meetings to ChatGPT, Claude & Cursor",
    "دليل إعداد HIRZEXA Knowledge MCP — ربط اجتماعاتك مع ChatGPT وClaude وCursor",
  ],
  "/notetaker": [
    "HIRZEXA Flow Notetaker — Bot-Free AI Meeting Transcription, Ask AI & Summaries",
    "تدوين وتلخيص الاجتماعات أونلاين بالعربي بدون بوت — هيرزيكسا فلو (HIRZEXA Flow)",
  ],
  "/arabic-meeting-notetaker": [
    "Best Arabic AI Meeting Notetaker (Bot-Free for Zoom, Teams & Google Meet) | HIRZEXA Flow",
    "أفضل محرر ومُدوّن لقاءات واجتماعات أونلاين عربي بدون بوت (Zoom وMeet وTeams) | HIRZEXA Flow",
  ],
  "/compare/ai-meeting-notetakers": [
    "Best Arabic AI Meeting Notetakers Compared: HIRZEXA Flow vs Fireflies, Otter, Read.ai & Granola",
    "مقارنة أفضل أدوات تلخيص وتفريغ الاجتماعات بالعربي: HIRZEXA Flow مقابل Fireflies وOtter وRead.ai",
  ],
  "/vibe-coding-mcp": [
    "Vibe Coding by Voice & Knowledge MCP for Cursor, Claude & ChatGPT | HIRZEXA Flow",
    "البرمجة بالصوت (Vibe Coding) وربط اجتماعاتك مع ChatGPT وClaude وCursor عبر MCP | HIRZEXA Flow",
  ],
  "/business": [
    "HIRZEXA Flow for Teams — Shared Voice AI, Web Admin Portal & Audit Logs",
    "هيرزيكسا فلو للفرق والشركات — بوابة إدارة، قاموس مشترك وتجربة مجانية 7 أيام",
  ],
  "/pricing": [
    "Plans & Pricing (Free, Pro & Team) — Transparent Voice AI Pricing",
    "الخطط والأسعار (Free وPro وTeam) — تسعير شفاف وتجربة مجانية للفريق",
  ],
  "/lab": ["HIRZEXA Lab", "مختبر هيرزيكسا"],
  "/download": [
    "Download HIRZEXA Flow for Windows — Official Microsoft Store App",
    "تنزيل هيرزيكسا فلو (HIRZEXA Flow) لويندوز — متجر مايكروسوفت الرسمي",
  ],
  "/compare/wispr-flow": [
    "HIRZEXA Flow vs Wispr Flow — Best Windows & Arabic AI Dictation Alternative",
    "مقارنة HIRZEXA Flow مقابل Wispr Flow — أفضل بديل للإملاء الصوتي وتدوين الاجتماعات على ويندوز",
  ],
  "/arabic-voice-dictation": [
    "Arabic Voice Dictation for Windows — Dialects, Instant Hold-to-Talk & Bilingual AI | HIRZEXA Flow",
    "أفضل برنامج تحويل الصوت إلى نص عربي لويندوز — الفصحى واللهجات والإنجليزية | HIRZEXA Flow",
  ],
  "/windows-ai-dictation": [
    "AI Voice Dictation for Windows 10 & 11 — Instant Hold-to-Talk & Microsoft Store App | HIRZEXA Flow",
    "الإملاء الصوتي الفوري بالذكاء الاصطناعي لويندوز 10 و 11 — متجر مايكروسوفت | HIRZEXA Flow",
  ],
  "/integrations": ["Apps, 8 Workspace Connectors & Knowledge MCP", "التطبيقات و8 تكاملات عمل وKnowledge MCP"],
  "/contact": ["Talk to the Flow team", "تواصل مع فريق فلو"],
  "/book": ["Book a Flow demo", "احجز عرضًا لفلو"],
  "/security": ["Security, Zero-Training & Local Dictation Privacy", "الأمان والخصوصية — بدون تدريب وحفظ إملاء محلي"],
  "/help": ["Help, Shortcuts & Quickstart for Flow", "المساعدة واختصارات التشغيل في فلو"],
  "/about": [
    "About HIRZEXA — Arabic-First AI Voice & Meeting Intelligence",
    "عن هيرزيكسا (HIRZEXA) — الذكاء الاصطناعي الصوتي وهندسة البرمجيات",
  ],
  "/careers": ["Careers at HIRZEXA", "العمل في هيرزيكسا"],
  "/privacy": ["Privacy Policy", "سياسة الخصوصية"],
  "/terms": ["Terms of Service", "شروط الخدمة"],
  "/account-deletion": ["Account & Data Deletion", "حذف الحساب والبيانات"],
  "/integrations/google": ["Google connections and permissions", "ربط Google والصلاحيات"],
  "/docs/zoom": ["Zoom integration guide", "دليل تكامل Zoom"],
};

const descriptions: Record<string, [string, string]> = {
  "/account-deletion": [
    "Request HIRZEXA Flow account deletion without reinstalling the app, and learn what account data is removed.",
    "اطلب حذف حساب هيرزيكسا فلو دون إعادة تثبيت التطبيق وتعرّف على البيانات المحذوفة.",
  ],
  "/privacy": [
    "How HIRZEXA Flow handles account, audio, Google Calendar, and Knowledge MCP data, AWS Lightsail hosting, paid Gemini AI processing, retention, disconnection and deletion requests.",
    "كيف تعالج هيرزيكسا فلو بيانات الحساب والصوت وتقويم Google وKnowledge MCP، والاستضافة على AWS Lightsail، والذكاء الاصطناعي والاحتفاظ وقطع الربط وطلبات الحذف.",
  ],
  "/terms": [
    "Terms for HIRZEXA Flow: individual operator, Windows availability, Polar.sh billing, 14-day refund policy, content ownership, recording consent and your rights.",
    "شروط هيرزيكسا فلو: المشغّل الفردي وإتاحة ويندوز وفوترة Polar.sh وضمان الاسترداد خلال 14 يومًا وملكية المحتوى وموافقة التسجيل وحقوقك.",
  ],
  "/integrations/google": [
    "Understand Google Sign-In and read-only Google Calendar access in HIRZEXA Flow, with data retention, revocation and deletion guidance.",
    "تعرّف على تسجيل الدخول بحساب Google ووصول Google Calendar للقراءة فقط في فلو، وكيفية الاحتفاظ وإلغاء الصلاحيات وحذف البيانات.",
  ],
  "/docs/zoom": [
    "Step-by-step guide to adding, using, and removing the read-only Zoom integration in HIRZEXA Flow.",
    "دليل خطوة بخطوة لإضافة واستخدام وإزالة تكامل Zoom للقراءة فقط في هيرزيكسا فلو.",
  ],
  "/docs/mcp": [
    "Step-by-step setup guide for HIRZEXA Knowledge MCP (https://mcp.hirzexa.com/mcp): connect your authorized meeting notes to ChatGPT, Claude, and Cursor via read-only OAuth 2.1 PKCE with 7 scoped tools and instant revocation.",
    "دليل إعداد HIRZEXA Knowledge MCP خطوة بخطوة (https://mcp.hirzexa.com/mcp): اربط ملخصات وقرارات ومهام اجتماعاتك مع ChatGPT وClaude وCursor عبر OAuth 2.1 للقراءة فقط مع 7 أدوات وإلغاء فوري.",
  ],
  "/voice-reply": [
    "Speak naturally in any of 70+ languages with live captions and send translated WhatsApp voice replies in your own real voice across 40+ languages — English, Spanish, Italian, Turkish, French, German, Arabic & more. Preview first, never auto-sends.",
    "تكلّم بأي لغة مع كتابة مباشرة (Live) وأرسل رداً صوتياً مترجماً بنفس نبرة صوتك الحقيقية بأكثر من 40 لغة عالمية (إنجليزي، تركي، إيطالي، إسباني، فرنسي، ألماني، و5 لهجات عربية) داخل واتساب وتيليجرام بعد المعاينة.",
  ],
  "/features": [
    "Explore every feature inside HIRZEXA Flow for Windows & Android: instant dictation, AI Transforms, Bot-Free Meeting Notetaker, Vibe Coding, Knowledge MCP, and Personal Voice Translated Replies in 40+ languages.",
    "تعرّف على جميع ميزات HIRZEXA Flow لويندوز وأندرويد: الإملاء الصوتي الفوري، الرد الصوتي المترجم بصوتك الشخصي (40+ لغة)، AI Transforms، تدوين الاجتماعات بدون بوت، 8 تكاملات، Vibe Coding وKnowledge MCP.",
  ],
  "/changelog": [
    "Release history for HIRZEXA Flow on Android (Personal Voice Translated Replies in 40+ languages + Live Transcript Preview) and Windows (instant Hold-to-Talk dictation, Bot-Free Notetaker, 8 connectors & Knowledge MCP).",
    "سجل التحديثات والإصدارات لتطبيق هيرزيكسا فلو على أندرويد (الرد الصوتي بصوتك الشخصي بـ 40+ لغة مع الكتابة المباشرة Live) وويندوز (الإملاء الفوري وتدوين الاجتماعات وMCP).",
  ],
  "/": [
    "HIRZEXA Flow is an international & Arabic-first AI voice platform for Windows and Android: instant dictation, bot-free AI Meeting Notetaker, Knowledge MCP, and Personal Voice Translated Replies in 40+ languages for WhatsApp.",
    "هيرزيكسا فلو (HIRZEXA Flow) منصة ذكاء اصطناعي صوتي لويندوز وأندرويد: إملاء صوتي فوري، تدوين اجتماعات بدون بوت، رد صوتي مترجم بصوتك الشخصي لأكثر من 40 لغة داخل واتساب، وVibe Coding وMCP.",
  ],
  "/meeting-minutes": [
    "Turn Zoom, Microsoft Teams, Google Meet, and in-person calls into clean Arabic & English meeting minutes — executive summary, decisions, action items & timestamped Ask AI with zero bots joining your calls.",
    "برنامج يكتب محضر اجتماع رسمي ويلخّص اجتماعات Zoom وMicrosoft Teams وGoogle Meet بالعربية واللهجات والإنجليزية (ملخص + قرارات + مهام) بدون دخول أي بوت للمكالمة.",
  ],
  "/android": [
    "Speak in any of 70+ languages on Android and reply in WhatsApp in your own voice across 40+ global languages — with live real-time captions, incoming voice-note translation, 1-tap language switching, and synced meetings.",
    "تكلّم بأي لغة داخل واتساب وكل تطبيقات أندرويد: استمع للرسائل الصوتية الواردة وترجمها، وأرسل رداً صوتياً مترجماً بصوتك الشخصي بأكثر من 40 لغة مع كتابة مباشرة (Live) ومزامنة اجتماعاتك.",
  ],
  "/voice-to-text": [
    "A faster, dialect-aware alternative to Windows Dictation, Microsoft Word Dictate, and Google Docs Voice Typing — instant voice capture across Arabic dialects and 100+ languages with optional dictation history, encrypted on your PC.",
    "بديل ذكي وسريع للكتابة بالصوت في Microsoft Word وGoogle Docs: تكلّم باللهجة السعودية أو المصرية أو الشامية أو اليمنية أو الفصحى ليُكتب كلامك فورًا بعلامات الترقيم الصحيحة في أي برنامج على ويندوز.",
  ],
  "/students-lectures": [
    "Transcribe and summarize Arabic & English university lectures, import PDF/DOCX readings (up to 120 pages on Pro), ask timestamped Ask AI questions, and write papers faster by voice.",
    "فرّغ ولخّص محاضرات الجامعة الأونلاين والحضورية بالعربية والإنجليزية، استورد ملفات PDF وWord الطويلة واسأل Ask AI بالتوقيت الزمني، واكتب أبحاثك بالصوت في Word.",
  ],
  "/guides": [
    "Actionable step-by-step playbooks for bot-free Zoom/Teams meeting summaries, Arabic AI meeting minutes, dialect voice typing in Word, 40-language WhatsApp translation, and Knowledge MCP.",
    "أدلة عملية قصيرة: كيف تسجّل وتلخّص Zoom وTeams بدون بوت، كيف تكتب محضر اجتماع بالذكاء الاصطناعي، الكتابة بالصوت في الوورد، الترجمة الفورية في واتساب، وربط Claude وChatGPT عبر MCP.",
  ],
  "/notetaker": [
    "Bot-free AI meeting notetaker for Zoom, Google Meet, Microsoft Teams, and in-person meetings. Capture Arabic & English transcripts, structured summaries, Ask AI with timestamps, file imports, and 1-click export to Notion, Slack, Jira & GitHub.",
    "محرر ومُدوّن اجتماعات أونلاين بالذكاء الاصطناعي بدون بوت لـ Zoom وGoogle Meet وMicrosoft Teams. تفريغ فوري للعربية واللهجات، ملخصات وقرارات ومهام، Ask AI مع التوقيت الزمني، وتصدير بضغطة زر إلى Notion وSlack وJira وGitHub.",
  ],
  "/arabic-meeting-notetaker": [
    "Looking for the best Arabic AI meeting notetaker? HIRZEXA Flow transcribes and summarizes Zoom, Google Meet, and Microsoft Teams calls in MSA, Saudi/Gulf, Egyptian, Levantine & Yemeni dialects without adding an awkward bot.",
    "تبحث عن أفضل محرر ومُدوّن لقاءات واجتماعات أونلاين عربي؟ يفرّغ HIRZEXA Flow ويلخّص اجتماعات Zoom وGoogle Meet وMicrosoft Teams بالعربية والفصحى واللهجات (السعودي والمصري والشامي واليمني) بدون دخول أي بوت للمكالمة.",
  ],
  "/compare/ai-meeting-notetakers": [
    "Honest comparison of HIRZEXA Flow vs Fireflies.ai, Otter.ai, Read.ai, Tactiq, and Granola for Arabic dialects, bot-free privacy, Ask AI, built-in instant dictation, 8 connectors, Knowledge MCP, and $7/mo Pro pricing.",
    "مقارنة شاملة وصادقة بين HIRZEXA Flow وFireflies.ai وOtter.ai وRead.ai وGranola: دقة العربية واللهجات، تسجيل بدون بوت محرج، Ask AI بالتوقيت، إملاء صوتي فوري مدمج، 8 تكاملات وMCP بسعر يبدأ من 7$ شهريًا.",
  ],
  "/vibe-coding-mcp": [
    "Speak code naturally in Cursor, VS Code, Windsurf, JetBrains & Terminal with @file mentions and live code symbols, and connect your meeting knowledge to ChatGPT, Claude & Cursor via read-only OAuth 2.1 Knowledge MCP.",
    "اكتب الأكواد والمطالبات بصوتك داخل Cursor وVS Code وWindsurf وJetBrains مع تاق @file ورموز المشروع، واربط ملاحظات اجتماعاتك مع ChatGPT وClaude وCursor بأمان عبر HIRZEXA Knowledge MCP.",
  ],
  "/business": [
    "Voice productivity and bot-free meeting notes for Saudi, Gulf, and global teams. Start a 7-day Team trial (up to 5 seats) with our live Web Admin Portal, departments, shared dictionary, leaderboard, and PDF/CSV audit logs.",
    "إنتاجية صوتية وتدوين اجتماعات للفرق السعودية والخليجية والعالمية. ابدأ تجربة مجانية 7 أيام لفريقك (حتى 5 مقاعد) مع بوابة إدارة ويب، أقسام، قاموس مشترك، وتقارير تدقيق PDF/CSV.",
  ],
  "/pricing": [
    "Start free forever with HIRZEXA Flow on Windows, or upgrade to Pro ($7/mo annual) and Team ($12/seat/mo annual with 7-day free trial) — billed transparently via Polar.sh with a 14-day refund policy.",
    "ابدأ مجانًا للأبد مع هيرزيكسا فلو على ويندوز، أو انتقل إلى Pro (7$/شهر سنويًا) وTeam (12$/مقعد/شهر سنويًا مع تجربة مجانية 7 أيام) — فوترة شفافة عبر Polar.sh وضمان استرداد 14 يومًا.",
  ],
  "/download": [
    "Download HIRZEXA Flow for Windows 10 & 11 directly from the official Microsoft Store. Start free with instant Arabic & English dictation, bot-free AI Meeting Notetaker, Vibe Coding, and MCP.",
    "حمّل هيرزيكسا فلو لويندوز 10 و 11 مباشرة من Microsoft Store. ابدأ مجانًا مع الإملاء الصوتي الفوري وتدوين الاجتماعات بدون بوت وVibe Coding وMCP.",
  ],
  "/compare/wispr-flow": [
    "Compare HIRZEXA Flow vs Wispr Flow on Windows: instant Hold-to-Talk, Right Ctrl single-key dictation, Arabic dialects & code-switching, built-in bot-free AI Meeting Notetaker, 8 connectors, MCP, and $7/mo Pro pricing.",
    "قارن بين HIRZEXA Flow و Wispr Flow على ويندوز: إملاء صوتي فوري، اختصار Right Ctrl، دعم العربية واللهجات، تدوين اجتماعات مدمج بدون بوت، 8 تكاملات وMCP، بسعر أقل.",
  ],
  "/arabic-voice-dictation": [
    "Type 4x faster in Arabic and English on Windows 10 & 11. HIRZEXA Flow starts listening right away, understands MSA, Saudi/Gulf, Egyptian, Levantine, Yemeni dialects, and mixed technical speech. Free on Microsoft Store.",
    "حوّل الصوت إلى نص عربي وإنجليزي فوريًا على ويندوز 10 و 11. يبدأ HIRZEXA Flow الالتقاط فورًا ويفهم الفصحى والسعودي والمصري والشامي واليمني ويصيغ نصوصًا احترافية مجانًا على Microsoft Store.",
  ],
  "/windows-ai-dictation": [
    "System-wide AI voice dictation (instant Hold-to-Talk with Ctrl+Win or Right Ctrl) and bot-free meeting notetaker built natively for Windows 10 & 11. Install free from the Microsoft Store.",
    "تطبيق إملاء صوتي فوري (باختصار Ctrl+Win أو Right Ctrl) وتدوين اجتماعات بدون بوت لنظام Windows 10 و 11. حمّله مجانًا من Microsoft Store.",
  ],
  "/integrations": [
    "Connect HIRZEXA Flow with 8 live calendar and workspace tools — Google Calendar, Outlook, Teams, OneDrive, Notion, Slack, Jira, GitHub & Zoom — plus Vibe Coding and Knowledge MCP for ChatGPT, Claude & Cursor.",
    "اربط هيرزيكسا فلو مع 8 أدوات تقويم وعمل — Google Calendar وOutlook وTeams وOneDrive وNotion وSlack وJira وGitHub وZoom — إضافةً إلى Vibe Coding وKnowledge MCP لـ ChatGPT وClaude وCursor.",
  ],
  "/security": [
    "Dictation is processed on HIRZEXA's server and Google Gemini over an encrypted connection with zero AI training; we do not store dictation audio or text in our database, and optional dictation history stays encrypted on your PC.",
    "تتم معالجة الإملاء الصوتي عبر خادم HIRZEXA وGoogle Gemini باتصال مشفر دون تدريب النماذج؛ لا نحفظ صوت الإملاء ولا نصه في قاعدة بياناتنا، وسجل الإملاء اختياري، ومشفر على جهازك.",
  ],
};

const BASE_KEYWORDS = [
  "HIRZEXA",
  "HIRZEXA Flow",
  "HirzexaFlow",
  "هيرزيكسا",
  "هيرزيكسا فلو",
  "AI voice dictation",
  "Arabic voice dictation",
  "AI meeting notetaker",
  "Arabic AI meeting notetaker",
  "bot-free meeting notetaker",
  "translate voice message in my own voice",
  "WhatsApp voice translator in your own voice",
  "40 languages AI voice reply",
  "personal voice translator Android",
  "Windows dictation app",
  "رد صوتي مترجم بصوتك الشخصي",
  "ترجمة رسائل الواتساب الصوتية 40 لغة",
  "أفضل محرر لقاءات اجتماعات أونلاين عربي",
  "تدوين الاجتماعات بالذكاء الاصطناعي بالعربي",
  "تلخيص اجتماعات زووم وتيمز وجوجل ميت بالعربي",
  "تفريغ الاجتماعات بالعربي بدون بوت",
  "تحويل الصوت إلى نص عربي",
  "إملاء صوتي عربي لويندوز",
  "كتابة محضر اجتماع بالذكاء الاصطناعي",
  "الكتابة بالصوت في الوورد",
  "ترجمة رسائل الواتساب 40 لغة",
  "تلخيص المحاضرات الصوتية",
];

const ROUTE_KEYWORDS: Record<string, string[]> = {
  "/notetaker": [
    "تلخيص اجتماعات Zoom بالعربي",
    "تدوين اجتماعات Google Meet بدون بوت",
    "تفريغ اجتماعات Microsoft Teams بالعربي",
    "مساعد اجتماعات ذكاء اصطناعي عربي",
    "Ask AI meeting notes",
    "bot-free AI notetaker Windows",
  ],
  "/arabic-meeting-notetaker": [
    "أفضل محرر لقاءات اجتماعات أونلاين عربي",
    "أفضل برنامج تلخيص اجتماعات عربي",
    "تفريغ اجتماعات أونلاين باللهجة السعودية والمصرية",
    "مسجل ومفرغ اجتماعات زووم وتيمز بدون بوت",
    "Arabic Zoom transcription",
    "Arabic Google Meet notetaker",
    "Arabic Microsoft Teams meeting summary",
    "bot-free Arabic meeting assistant",
  ],
  "/compare/ai-meeting-notetakers": [
    "بديل Fireflies عربي",
    "بديل Otter.ai يدعم العربي",
    "بديل Read.ai بدون بوت",
    "بديل Granola لويندوز",
    "Fireflies vs Otter vs HIRZEXA Flow",
    "best Arabic meeting transcription comparison",
  ],
  "/vibe-coding-mcp": [
    "Vibe Coding voice dictation",
    "Cursor voice coding @file",
    "VS Code voice dictation",
    "Knowledge MCP ChatGPT Claude Cursor",
    "البرمجة بالصوت في Cursor و VS Code",
    "ربط الاجتماعات مع ChatGPT و Claude عبر MCP",
  ],
  "/compare/wispr-flow": [
    "بديل Wispr Flow لويندوز",
    "بديل Wispr Flow يدعم العربي",
    "Wispr Flow Windows alternative",
    "Wispr Flow Arabic alternative",
  ],
  "/features": [
    "AI Transforms voice writing",
    "voice snippets Windows",
    "Arabic custom dictionary dictation",
    "per-app writing styles dictation",
    "ميزات هيرزيكسا فلو",
    "القاموس والاختصارات الصوتية بالعربي",
  ],
  "/changelog": [
    "HIRZEXA Flow changelog",
    "HIRZEXA Flow release notes",
    "سجل تحديثات هيرزيكسا فلو",
  ],
  "/meeting-minutes": [
    "كتابة محضر اجتماع بالذكاء الاصطناعي",
    "برنامج يلخص اجتماعات زوم بالعربي",
    "تفريغ اجتماع تيمز إلى نص",
    "برنامج يكتب كلام الاجتماع لحاله",
    "تسجيل اجتماع Google Meet بدون بوت",
    "Arabic AI meeting minutes generator",
  ],
  "/voice-reply": [
    "translate voice message in my own voice whatsapp",
    "send voice note in another language with my own voice",
    "AI voice translator 40 languages Android",
    "speak English send Italian voice message whatsapp",
    "speak English send Spanish voice note whatsapp",
    "WhatsApp voice note translator and reply",
    "personal voice cloning translator app",
    "live voice translation floating bubble Android",
    "ترجمة رسالة صوتية بصوتي في واتساب",
    "رد صوتي مترجم بصوتك الشخصي 40 لغة",
    "اتكلم عربي ويطلع صوتي بالانجليزي او التركي",
    "استنساخ صوتي للترجمة في واتساب",
  ],
  "/android": [
    "WhatsApp voice translator in my own voice Android",
    "translate incoming WhatsApp voice notes Android",
    "AI voice reply 40 languages floating bubble",
    "اتكلم عربي ويكتب انجليزي في الواتس",
    "ارسل فويس مترجم بصوتي في واتساب",
    "ترجمة فورية في الواتس اب بالصوت",
    "كيبورد يكتب بالصوت ويترجم",
    "ترجمة رسائل الواتساب 40 لغة",
    "تطبيق HIRZEXA Flow أندرويد",
    "WhatsApp voice translator 40 languages Android",
  ],
  "/voice-to-text": [
    "تحويل الصوت إلى كتابة عربي",
    "برنامج اتكلم وهو يكتب عربي",
    "الكتابة بالصوت في الوورد بدون أخطاء",
    "بديل الكتابة بالصوت في Google Docs و Word",
    "تحويل الصوت إلى نص باللهجة السعودية والمصرية",
    "Arabic dialect speech to text Windows",
  ],
  "/students-lectures": [
    "تلخيص محاضرات الجامعة من الصوت",
    "تفريغ محاضرة أونلاين بالعربي",
    "تلخيص ملف PDF بالذكاء الاصطناعي وسؤاله",
    "تحويل تسجيل المحاضرة إلى ملاحظات مذاكرة",
    "Arabic lecture transcription AI",
  ],
  "/guides": [
    "أدلة هيرزيكسا فلو العملية",
    "كيف اسجل اجتماع زوم بدون بوت",
    "كيف اكتب محضر اجتماع بالذكاء الاصطناعي",
    "كيف اكتب بالصوت في الوورد",
  ],
  "/docs/mcp": [
    "HIRZEXA Knowledge MCP setup",
    "connect meeting notes to Claude MCP",
    "connect meeting notes to ChatGPT MCP",
    "Cursor meeting notes MCP OAuth 2.1",
    "دليل إعداد MCP لربط الاجتماعات مع ChatGPT و Claude",
  ],
};

export function canonicalUrlFor(path: string, ar: boolean): string {
  const normalized = path === "/" ? "" : path.replace(/\/+$/, "");
  return ar ? `${SITE_URL}/ar${normalized}` : `${SITE_URL}${normalized}`;
}

export async function flowMetadata(path: string): Promise<Metadata> {
  const ar = (await getLocale()) === "ar";
  const entry = titles[path] ?? titles["/"];
  const rawTitle = entry[ar ? 1 : 0];
  const title = /hirzexa|هيرزيكسا/i.test(rawTitle)
    ? rawTitle
    : `${rawTitle}${ar ? " | هيرزيكسا فلو (HIRZEXA Flow)" : " | HIRZEXA Flow"}`;
  const description = (
    descriptions[path] ?? [
      "Explore " + entry[0] + " for HIRZEXA Flow, the Arabic-first AI voice dictation and bot-free meeting notetaker.",
      "تعرّف على " + entry[1] + " في هيرزيكسا فلو، منصة الإملاء الصوتي وتدوين الاجتماعات بالذكاء الاصطناعي للعربية واللهجات.",
    ]
  )[ar ? 1 : 0];

  const enUrl = canonicalUrlFor(path, false);
  const arUrl = canonicalUrlFor(path, true);
  const canonical = ar ? arUrl : enUrl;
  const keywords = [...BASE_KEYWORDS, ...(ROUTE_KEYWORDS[path] ?? [])];

  return {
    title: { absolute: title },
    description,
    keywords,
    alternates: {
      canonical,
      languages: {
        en: enUrl,
        ar: arUrl,
        "ar-SA": arUrl,
        "x-default": enUrl,
      },
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "HIRZEXA Flow",
      locale: ar ? "ar_SA" : "en_US",
      alternateLocale: ar ? "en_US" : "ar_SA",
      type: "website",
      images: [
        {
          url: "/brand/v2/social-card.png",
          width: 1200,
          height: 630,
          alt: ar ? "هيرزيكسا فلو — الإملاء الصوتي وتدوين الاجتماعات بالذكاء الاصطناعي" : "HIRZEXA Flow — AI Voice Dictation & Bot-Free Meeting Notetaker",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/brand/v2/social-card.png"],
    },
  };
}
