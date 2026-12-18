import type { Metadata } from "next";
import { getLocale } from "@/lib/locale";
import { SITE_URL } from "@/lib/site";

const titles: Record<string, [string, string]> = {
  "/": [
    "HIRZEXA Flow — AI Voice Dictation & Meeting Notetaker",
    "هيرزيكسا فلو (HIRZEXA Flow) — الإملاء الصوتي وتدوين الاجتماعات بالذكاء الاصطناعي",
  ],
  "/notetaker": [
    "HIRZEXA Flow Notetaker — AI Meeting Transcription & Summaries",
    "تدوين الاجتماعات بالذكاء الاصطناعي — هيرزيكسا فلو (HIRZEXA Flow)",
  ],
  "/business": ["Give your team the power of voice.", "امنح فريقك قوة العمل بالصوت."],
  "/pricing": ["Plans & pricing", "الخطط والأسعار"],
  "/lab": ["HIRZEXA Lab", "مختبر هيرزيكسا"],
  "/download": [
    "Download HIRZEXA Flow for Windows — Official Microsoft Store App",
    "تنزيل هيرزيكسا فلو (HIRZEXA Flow) لويندوز — متجر مايكروسوفت الرسمي",
  ],
  "/compare/wispr-flow": [
    "HIRZEXA Flow vs Wispr Flow — Best Windows & Arabic AI Dictation Alternative",
    "مقارنة HIRZEXA Flow مقابل Wispr Flow — أفضل بديل للإملاء الصوتي على ويندوز",
  ],
  "/arabic-voice-dictation": [
    "Arabic Voice Dictation for Windows — Dialects & Bilingual AI | HIRZEXA Flow",
    "أفضل برنامج إملاء صوتي عربي لويندوز — الفصحى واللهجات والإنجليزية | HIRZEXA Flow",
  ],
  "/windows-ai-dictation": [
    "AI Voice Dictation for Windows 10 & 11 — Microsoft Store App | HIRZEXA Flow",
    "الإملاء الصوتي بالذكاء الاصطناعي لويندوز 10 و 11 — متجر مايكروسوفت | HIRZEXA Flow",
  ],
  "/integrations": ["Applications & integrations", "التطبيقات والتكاملات"],
  "/contact": ["Talk to the Flow team", "تواصل مع فريق فلو"],
  "/book": ["Book a Flow demo", "احجز عرضًا لفلو"],
  "/security": ["Security & privacy", "الأمان والخصوصية"],
  "/help": ["Help with Flow", "المساعدة في فلو"],
  "/about": [
    "About HIRZEXA — AI & Software Engineering",
    "عن هيرزيكسا (HIRZEXA) — الذكاء الاصطناعي وهندسة البرمجيات",
  ],
  "/careers": ["Careers at HIRZEXA", "العمل في هيرزيكسا"],
  "/privacy": ["Privacy Policy", "سياسة الخصوصية"],
  "/terms": ["Terms of Service", "شروط الخدمة"],
  "/account-deletion": ["Account & Data Deletion", "حذف الحساب والبيانات"],
  "/integrations/google": ["Google connections and permissions", "ربط Google والصلاحيات"],
  "/docs/zoom": ["Zoom integration guide", "دليل تكامل Zoom"],
};
const descriptions: Record<string, [string, string]> = {
  "/account-deletion": ["Request HIRZEXA Flow account deletion without reinstalling the app, and learn what account data is removed.", "اطلب حذف حساب هيرزيكسا فلو دون إعادة تثبيت التطبيق وتعرّف على البيانات المحذوفة."],
  "/privacy": ["How HIRZEXA Flow handles account, audio, Gmail and Calendar data, cloud AI processing, retention, disconnection and deletion requests.", "كيف تعالج هيرزيكسا فلو بيانات الحساب والصوت وGmail والتقويم، والذكاء الاصطناعي السحابي والاحتفاظ وقطع الربط وطلبات الحذف."],
  "/terms": ["Terms for HIRZEXA Flow: individual operator, development access, content ownership, Google permissions, recording consent and your rights.", "شروط هيرزيكسا فلو: المشغّل الفردي ونسخ التطوير وملكية المحتوى وصلاحيات Google وموافقة التسجيل وحقوقك."],
  "/integrations/google": ["Understand Google Sign-In, Gmail and read-only Calendar access in HIRZEXA Flow, with connection, revocation and deletion guidance.", "تعرّف على تسجيل الدخول وGmail ووصول التقويم للقراءة في فلو، وكيفية الربط وإلغاء الصلاحيات وطلب الحذف."],
  "/docs/zoom": ["Step-by-step guide to adding, using, and removing the read-only Zoom integration in HIRZEXA Flow.", "دليل خطوة بخطوة لإضافة واستخدام وإزالة تكامل Zoom للقراءة فقط في هيرزيكسا فلو."],
  "/": [
    "HIRZEXA Flow is an Arabic-first and multilingual AI voice dictation and meeting notetaker for Windows. Speak naturally and write effortlessly in every app. Free on Microsoft Store.",
    "هيرزيكسا فلو (HIRZEXA Flow) تطبيق إملاء صوتي وتدوين اجتماعات بالذكاء الاصطناعي لويندوز يدعم العربية واللهجات والإنجليزية. تحدث بطبيعتك واكتب في كل تطبيق. متاح مجانًا على Microsoft Store.",
  ],
  "/notetaker": [
    "Capture meeting transcripts, structured summaries, key decisions, and action items automatically with HIRZEXA Flow Notetaker for Windows.",
    "التقط نصوص الاجتماعات والملخصات المنظمة والقرارات والمهام تلقائيًا عبر تدوين الاجتماعات في هيرزيكسا فلو (HIRZEXA Flow) لويندوز.",
  ],
  "/business": ["Voice productivity for Saudi, Gulf, and international teams. Book a conversation about HIRZEXA Flow.", "الإنتاجية بالصوت للفرق السعودية والخليجية والدولية. احجز محادثة حول هيرزيكسا فلو."],
  "/pricing": [
    "Start free with HIRZEXA Flow on Windows, and explore Free, Pro, and Business plans for individuals and teams.",
    "ابدأ مجانًا مع هيرزيكسا فلو (HIRZEXA Flow) على ويندوز، واستكشف خطط Free وPro وBusiness للأفراد والفرق.",
  ],
  "/download": [
    "Download HIRZEXA Flow for Windows 10 & 11 directly from the Microsoft Store. Start free with Arabic and English AI voice dictation and meeting notes.",
    "حمّل هيرزيكسا فلو (HIRZEXA Flow) لويندوز 10 و 11 مباشرة من Microsoft Store. ابدأ مجانًا مع الإملاء الصوتي وتدوين الاجتماعات بالذكاء الاصطناعي.",
  ],
  "/compare/wispr-flow": [
    "Compare HIRZEXA Flow vs Wispr Flow on Windows: Arabic & regional dialects, seamless Arabic-English code-switching, built-in AI Meeting Notetaker, and official Microsoft Store installation.",
    "قارن بين HIRZEXA Flow و Wispr Flow على ويندوز: دعم العربية واللهجات، المزج مع الإنجليزية، تدوين الاجتماعات المدمج، والتثبيت الرسمي من Microsoft Store.",
  ],
  "/arabic-voice-dictation": [
    "Type faster in Arabic and English on Windows 10 & 11. HIRZEXA Flow understands MSA, Gulf/Saudi, Egyptian, Levantine, Yemeni dialects, and mixed technical speech. Free on Microsoft Store.",
    "اكتب بصوتك بالعربية واللهجات والإنجليزية على ويندوز 10 و 11. يفهم HIRZEXA Flow الفصحى والسعودي والمصري والشامي واليمني ويصيغ نصوصًا احترافية مجانًا على Microsoft Store.",
  ],
  "/windows-ai-dictation": [
    "System-wide AI voice dictation and meeting notetaker built for Windows 10 & 11. Press one hotkey in any app and install free directly from the Microsoft Store.",
    "تطبيق إملاء صوتي وتدوين اجتماعات بالذكاء الاصطناعي لنظام Windows 10 و 11. اضغط اختصارًا واحدًا في أي تطبيق وحمّله مجانًا من Microsoft Store.",
  ],
};
const FLOW_KEYWORDS = [
  "HIRZEXA",
  "HIRZEXA Flow",
  "HirzexaFlow",
  "هيرزيكسا",
  "هيرزيكسا فلو",
  "AI voice dictation",
  "Arabic voice dictation",
  "AI meeting notetaker",
  "Windows dictation app",
];
export async function flowMetadata(path: string): Promise<Metadata> {
  const ar = (await getLocale()) === "ar";
  const entry = titles[path] ?? titles["/"];
  const rawTitle = entry[ar ? 1 : 0];
  const title = /hirzexa/i.test(rawTitle)
    ? rawTitle
    : `${rawTitle}${ar ? " | هيرزيكسا فلو (HIRZEXA Flow)" : " | HIRZEXA Flow"}`;
  const description = (descriptions[path] ?? ["Explore " + entry[0] + " for HIRZEXA Flow, the Arabic-first voice productivity platform.", "تعرّف على " + entry[1] + " في هيرزيكسا فلو، منصة الإنتاجية بالصوت التي تبدأ بالعربية."])[ar ? 1 : 0];
  const canonical = `${SITE_URL}${path}${ar ? "?lang=ar" : ""}`;
  return {
    title: { absolute: title },
    description,
    keywords: FLOW_KEYWORDS,
    alternates: { canonical, languages: { en: `${SITE_URL}${path}?lang=en`, ar: `${SITE_URL}${path}?lang=ar`, "x-default": `${SITE_URL}${path}` } },
    openGraph: { title, description, url: canonical, siteName: "HIRZEXA Flow", locale: ar ? "ar_SA" : "en_US", alternateLocale: ar ? "en_US" : "ar_SA", type: "website", images: [{ url: "/brand/v2/social-card.png", width: 1200, height: 630, alt: "HIRZEXA Flow" }] },
    twitter: { card: "summary_large_image", title, description, images: ["/brand/v2/social-card.png"] },
  };
}
