import { FLOW_LEGAL } from "@/lib/flow-legal-config";
import { LegalLayout } from "./legal";
import type { LegalDocument } from "@/lib/flow-legal-content";

export function ZoomDocsPage({ ar }: { ar: boolean }) {
  const document: LegalDocument = ar
    ? {
        title: "دليل تكامل Zoom مع HIRZEXA Flow",
        intro:
          "إرشادات خطوة بخطوة لربط حساب Zoom واستخدام الاجتماعات القادمة وإلغاء الربط وحذف البيانات بأمان.",
        sections: [
          {
            id: "overview",
            title: "نظرة عامة والمتطلبات",
            paragraphs: [
              "يتيح تكامل Zoom في HIRZEXA Flow عرض اجتماعات Zoom المجدولة التي تستضيفها مباشرة داخل تطبيق HIRZEXA Flow لسطح المكتب، وتلقي التذكيرات قبل الاجتماع، وفتح رابط الاجتماع وتنظيم ملاحظاتك الذكية باللغتين العربية والإنجليزية.",
              "المتطلبات: حساب فعّال في HIRZEXA Flow (تطبيق سطح المكتب على Windows) وحساب Zoom شخصي أو مؤسسي.",
            ],
          },
          {
            id: "adding",
            title: "1. إضافة وربط Zoom (Adding the App)",
            paragraphs: [
              "1) افتح تطبيق HIRZEXA Flow لسطح المكتب وسجّل الدخول إلى حسابك.",
              "2) انتقل إلى الإعدادات (Settings) ← التكاملات (Connectors) ثم اضغط «ربط» (Connect) على بطاقة Zoom.",
              "3) سيفتح متصفحك الافتراضي صفحة تفويض Zoom الرسمية عبر OAuth 2.0 (+ PKCE). راجع الصلاحيتين المطلوبتين للقراءة فقط (user:read:user و meeting:read:list_meetings) ثم اضغط Allow.",
              "4) عند العودة إلى HIRZEXA Flow، ستتحول حالة بطاقة Zoom تلقائياً إلى «متصل» (Connected) مع مؤشر حالة الاتصال.",
            ],
          },
          {
            id: "using",
            title: "2. استخدام التكامل (Using the App)",
            paragraphs: [
              "• عرض اجتماعات Zoom القادمة: افتح تبويب «الملاحظات» (Notetaker) أو اضغط «عرض الاجتماعات» (View meetings) داخل إعدادات Zoom لرؤية قائمة اجتماعاتك المجدولة (العنوان، وقت البدء، المدة، ورابط الانضمام).",
              "• الانضمام وتدوين الملاحظات بموافقتك: اضغط «انضمام للاجتماع» (Join Meeting) لفتح Zoom، أو «انضمام وبدء Notetaker» بعد تأكيد موافقة التسجيل الصريحة. لا ينضم HIRZEXA Flow أبداً كبوت داخل مكالمات Zoom.",
              "• إدارة الاتصال وفحص الحالة: افتح الإعدادات ← التكاملات ← Zoom ← «إدارة» (Manage) للتحقق من سلامة الاتصال (Validate connection) أو مراجعة الصلاحيات أو إعادة التفويض (Reauthorize) في أي وقت.",
            ],
          },
          {
            id: "permissions",
            title: "3. الصلاحيات وأمن البيانات",
            paragraphs: [
              "يطلب HIRZEXA Flow الحد الأدنى فقط من الصلاحيات للقراءة فقط، ولا يقوم أبداً بإنشاء أو تعديل أو حذف أي اجتماعات في Zoom:",
              "تُحفظ رموز OAuth مشفّرة بالكامل باستخدام AES-256-GCM داخل خزنة الاعتمادات المعزولة على الخادم ولا تُرسل إلى جهاز المستخدم. لا تُباع بيانات Zoom ولا تُستخدم لتدريب نماذج الذكاء الاصطناعي.",
            ],
            table: {
              headers: ["الصلاحية (Scope)", "الغرض الدقيق"],
              rows: [
                [
                  "user:read:user",
                  "قراءة الهوية الأساسية لحساب Zoom المتصل (الاسم، البريد، المعرّف) وفحص صحة الاتصال عبر GET /v2/users/me.",
                ],
                [
                  "meeting:read:list_meetings",
                  "قراءة قائمة اجتماعات Zoom المجدولة التي يستضيفها المستخدم (العنوان، التوقيت، المدة، رابط الانضمام) عبر GET /v2/users/me/meetings للقراءة فقط.",
                ],
              ],
            },
          },
          {
            id: "removing",
            title: "4. إزالة التطبيق وإلغاء الربط (Removing the App)",
            paragraphs: [
              "يمكنك إلغاء ربط Zoom في أي وقت بطريقتين — وكلاهما يمسح رموز وبيانات الاتصال المخزّنة فوراً:",
              "الطريقة الأولى (من داخل HIRZEXA Flow): افتح الإعدادات ← التكاملات ← Zoom ← «إدارة» (Manage) ← اضغط «فصل» (Disconnect). يقوم التطبيق بإبطال رمز الوصول لدى Zoom وحذف سجل الاتصال والرموز المشفّرة نهائياً من قاعدة البيانات.",
              "الطريقة الثانية (من Zoom App Marketplace): سجّل الدخول إلى حسابك في Zoom ← افتح marketplace.zoom.us ← اضغط Manage ← Added Apps ← ابحث عن HIRZEXA Flow واضغط Remove. يرسل Zoom إشعار Deauthorization موقّعاً (HMAC-SHA256) إلى خادم HIRZEXA Flow ليحذف جميع رموز وبيانات اتصال Zoom الخاصة بحسابك فوراً.",
              "حذف البيانات والملاحظات: لا يؤدي فصل Zoom إلى حذف اجتماعاتك على Zoom. لحذف الملاحظات المحفوظة مسبقاً أو حذف حسابك في HIRZEXA Flow بالكامل، استخدم صفحة حذف الحساب أو راسل privacy@hirzexa.com.",
            ],
            links: [
              { href: "https://marketplace.zoom.us/user/installed", label: "إدارة التطبيقات المثبتة في Zoom" },
              { href: "/account-deletion", label: "حذف الحساب والبيانات" },
            ],
          },
          {
            id: "troubleshooting",
            title: "5. استكشاف الأخطاء والدعم الفني",
            paragraphs: [
              "• إذا ظهرت حالة الاتصال بحاجة إلى تجديد، افتح الإعدادات ← التكاملات ← Zoom ← Manage واضغط Reauthorize.",
              "• إذا لم تظهر اجتماعاتك القادمة، تأكد أنك سجّلت الدخول بنفس حساب Zoom الذي يستضيف الاجتماعات واضغط زر التحديث (Sync) في صفحة Notetaker.",
              "• للتواصل مع فريق الدعم الفني، راسلنا عبر البريد الإلكتروني أو صفحة التواصل (يرجى عدم إرسال كلمات مرور أو رموز وصول).",
            ],
            links: [
              { href: "/contact", label: "صفحة الدعم والتواصل" },
              { href: "/privacy", label: "سياسة الخصوصية" },
              { href: "/terms", label: "شروط الخدمة" },
              { href: `mailto:${FLOW_LEGAL.supportEmail}`, label: FLOW_LEGAL.supportEmail },
            ],
          },
        ],
      }
    : {
        title: "Zoom Integration Guide for HIRZEXA Flow",
        intro:
          "Step-by-step documentation for adding, using, troubleshooting, and removing the HIRZEXA Flow Zoom integration.",
        sections: [
          {
            id: "overview",
            title: "Overview & Prerequisites",
            paragraphs: [
              "The HIRZEXA Flow Zoom integration connects your Zoom account (read-only) to the HIRZEXA Flow desktop app so you can see upcoming scheduled hosted Zoom meetings, receive timely pre-meeting reminders, open meeting join links, and organize bilingual (Arabic & English) AI meeting notes.",
              "Prerequisites: An active HIRZEXA Flow account with the Windows desktop application installed, and a personal or business Zoom account.",
            ],
          },
          {
            id: "adding",
            title: "1. Adding the Zoom Integration",
            paragraphs: [
              "1) Launch the HIRZEXA Flow desktop app and sign in to your HIRZEXA account.",
              "2) Open Settings → Connectors and click Connect on the Zoom card.",
              "3) Your default browser opens Zoom's official OAuth 2.0 (+ PKCE S256) authorization page. Review the two read-only permissions (user:read:user and meeting:read:list_meetings) and click Allow.",
              "4) After authorization completes, return to HIRZEXA Flow. The Zoom card automatically updates to Connected with a live Healthy status badge.",
            ],
          },
          {
            id: "using",
            title: "2. Using the Zoom Integration",
            paragraphs: [
              "• View Upcoming Hosted Meetings: Open the Notetaker tab (or click View meetings on the Zoom card in Settings → Connectors) to view your upcoming scheduled Zoom meetings including topic, start time, duration, and join URL.",
              "• Join & Capture Notes with Consent: Click Join Meeting to launch your Zoom session, or click Join & Start Notetaker and confirm the explicit user recording consent dialog to capture transcripts, structured summaries, and action items. HIRZEXA Flow never joins Zoom meetings as a bot.",
              "• Validate or Reauthorize Anytime: Open Settings → Connectors → Zoom → Manage to run Validate connection, review granted read-only permissions, or click Reauthorize if your session needs refreshing.",
            ],
          },
          {
            id: "permissions",
            title: "3. Scopes, Encryption & Data Handling",
            paragraphs: [
              "HIRZEXA Flow requests only the minimum read-only scopes required and never creates, edits, or deletes Zoom meetings:",
              "All Zoom OAuth access and refresh tokens are encrypted at rest using AES-256-GCM inside HIRZEXA's isolated server-side credential vault and are never exposed to desktop clients. Zoom account and meeting metadata are never sold and are never used for AI model training.",
            ],
            table: {
              headers: ["Zoom Scope", "Exact Purpose"],
              rows: [
                [
                  "user:read:user",
                  "Reads basic Zoom profile identity (display name, email, Zoom user ID) via GET /v2/users/me to display the connected account and validate connection health.",
                ],
                [
                  "meeting:read:list_meetings",
                  "Reads upcoming scheduled meetings hosted by the authorized user (topic, start time, duration, join URL) via GET /v2/users/me/meetings (strictly read-only).",
                ],
              ],
            },
          },
          {
            id: "removing",
            title: "4. Removing & Disconnecting the App",
            paragraphs: [
              "You can disconnect HIRZEXA Flow from Zoom at any time using either method below. Both immediately revoke access and permanently wipe stored Zoom credentials:",
              "Option A — Disconnect from HIRZEXA Flow: Open Settings → Connectors → Zoom → Manage and click Disconnect. HIRZEXA Flow revokes the token with Zoom and permanently deletes the stored Zoom connection record and encrypted credentials.",
              "Option B — Remove from Zoom App Marketplace: Sign in to your Zoom account, go to Zoom App Marketplace (https://marketplace.zoom.us), click Manage → Added Apps, locate HIRZEXA Flow, and click Remove. Zoom sends an HMAC-SHA256 verified Deauthorization webhook notification to HIRZEXA Flow, which immediately purges all stored Zoom tokens and connection records for that Zoom user.",
              "Data Retention & Deletion: Disconnecting does not alter or delete meetings stored in Zoom. Previously captured notes in HIRZEXA Flow remain under your control and can be deleted individually inside the app or via a full account deletion request.",
            ],
            links: [
              { href: "https://marketplace.zoom.us/user/installed", label: "Zoom Marketplace Added Apps" },
              { href: "/account-deletion", label: "Account & Data Deletion" },
            ],
          },
          {
            id: "support",
            title: "5. Troubleshooting & Support",
            paragraphs: [
              "• Connection shows expired or unhealthy: Open Settings → Connectors → Zoom → Manage and click Reauthorize to issue fresh tokens.",
              "• Upcoming meetings not listed: Verify you connected the same Zoom account that hosts the scheduled meetings, then click Sync in the Notetaker tab.",
              "• Need help? Contact our technical support team with your app version and a brief description of the issue (never include passwords or access tokens).",
            ],
            links: [
              { href: "/contact", label: "Contact Support" },
              { href: "/privacy", label: "Privacy Policy" },
              { href: "/terms", label: "Terms of Service" },
              { href: `mailto:${FLOW_LEGAL.supportEmail}`, label: FLOW_LEGAL.supportEmail },
            ],
          },
        ],
      };

  return <LegalLayout document={document} ar={ar} dated={false} />;
}
