import type { Metadata } from "next";
import { getLocale } from "@/lib/locale";
import { SITE_URL } from "@/lib/site";

const titles: Record<string, [string, string]> = {
  "/": ["Speak naturally. Work effortlessly.", "تحدث بطبيعتك. واكتب باحترافية."],
  "/notetaker": ["Be in the meeting. Leave the notes to us.", "ركّز على الاجتماع. واترك التدوين لنا."],
  "/business": ["Give your team the power of voice.", "امنح فريقك قوة العمل بالصوت."],
  "/pricing": ["Plans & pricing", "الخطط والأسعار"], "/lab": ["HIRZEXA Lab", "مختبر هيرزيكسا"],
  "/download": ["Get HIRZEXA Flow", "احصل على هيرزيكسا فلو"], "/integrations": ["Applications & integrations", "التطبيقات والتكاملات"],
  "/contact": ["Talk to the Flow team", "تواصل مع فريق فلو"],
  "/book": ["Book a Flow demo", "احجز عرضًا لفلو"],
  "/security": ["Security & privacy", "الأمان والخصوصية"], "/help": ["Help with Flow", "المساعدة في فلو"],
  "/about": ["About HIRZEXA", "عن هيرزيكسا"], "/careers": ["Careers at HIRZEXA", "العمل في هيرزيكسا"],
  "/privacy": ["Privacy Policy", "سياسة الخصوصية"], "/terms": ["Terms of Service", "شروط الخدمة"],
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
  "/": ["Arabic-first voice dictation, writing refinement, and meeting intelligence. Discover HIRZEXA Flow. Public release in preparation.", "الإملاء الصوتي وصياغة النصوص وذكاء الاجتماعات، بتجربة تبدأ بالعربية. اكتشف هيرزيكسا فلو. الإصدار العام قيد الإعداد."],
  "/notetaker": ["Explore meeting transcripts, structured summaries, decisions, and action items in the Flow Windows development experience.", "استكشف نصوص الاجتماعات وملخصاتها وقراراتها ومهامها ضمن تجربة فلو في ويندوز قيد التطوير."],
  "/business": ["Voice productivity for Saudi, Gulf, and international teams. Book a conversation about HIRZEXA Flow.", "الإنتاجية بالصوت للفرق السعودية والخليجية والدولية. احجز محادثة حول هيرزيكسا فلو."],
  "/pricing": ["Explore planned Free, Pro, and Business tiers. Pricing and subscription terms are not yet announced.", "تعرّف على خطط Free وPro وBusiness المقترحة. لم تُعلن الأسعار وشروط الاشتراك بعد."],
  "/download": ["Check platform availability and register interest in the upcoming HIRZEXA Flow public release.", "اطّلع على إتاحة المنصات وسجّل اهتمامك بالإصدار العام المرتقب من هيرزيكسا فلو."],
};
export async function flowMetadata(path: string): Promise<Metadata> {
  const ar = (await getLocale()) === "ar";
  const entry = titles[path] ?? titles["/"];
  const title = `${entry[ar ? 1 : 0]} | HIRZEXA Flow`;
  const description = (descriptions[path] ?? ["Explore " + entry[0] + " for HIRZEXA Flow, the Arabic-first voice productivity platform.", "تعرّف على " + entry[1] + " في هيرزيكسا فلو، منصة الإنتاجية بالصوت التي تبدأ بالعربية."])[ar ? 1 : 0];
  const canonical = `${SITE_URL}${path}${ar ? "?lang=ar" : ""}`;
  return { title: { absolute: title }, description,
    alternates: { canonical, languages: { en: `${SITE_URL}${path}?lang=en`, ar: `${SITE_URL}${path}?lang=ar`, "x-default": `${SITE_URL}${path}` } },
    openGraph: { title, description, url: canonical, siteName: "HIRZEXA Flow", locale: ar ? "ar_SA" : "en_US", alternateLocale: ar ? "en_US" : "ar_SA", type: "website", images: [{ url: "/brand/v2/social-card.png", width: 1200, height: 630, alt: "HIRZEXA Flow" }] },
    twitter: { card: "summary_large_image", title, description, images: ["/brand/v2/social-card.png"] },
  };
}
