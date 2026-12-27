import Link from "next/link";
import {
  AudioLines,
  Check,
  Globe,
  Headphones,
  Lock,
  Mic,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { canonicalUrlFor } from "@/lib/flow-metadata";
import { SITE_URL } from "@/lib/site";
import { FlowSpotlightClip } from "./flow-film-showcase";
import { Campaign, FlowButton, WindowsDownloadButton } from "./primitives";

interface FaqItem {
  q: string;
  a: string;
}

const SUPPORTED_LANGUAGES_EN = [
  "English",
  "Spanish",
  "Italian",
  "Turkish",
  "French",
  "German",
  "Arabic (5 Dialects)",
  "Portuguese",
  "Japanese",
  "Korean",
  "Mandarin Chinese",
  "Hindi",
  "Russian",
  "Dutch",
  "Polish",
  "Swedish",
  "Indonesian",
  "Urdu",
  "Thai",
  "Vietnamese",
  "Greek",
  "Czech",
  "Romanian",
  "Ukrainian",
  "Malay",
  "Filipino",
  "Hebrew",
  "Persian",
  "Norwegian",
  "Danish",
  "Finnish",
  "Hungarian",
  "Bulgarian",
  "Slovak",
  "Croatian",
  "Bengali",
  "Swahili",
  "Catalan",
  "Tamil",
  "Gujarati",
];

const SUPPORTED_LANGUAGES_AR = [
  "الإنجليزية",
  "الإسبانية",
  "الإيطالية",
  "التركية",
  "الفرنسية",
  "الألمانية",
  "العربية (5 لهجات)",
  "البرتغالية",
  "اليابانية",
  "الكورية",
  "الصينية",
  "الهندية",
  "الروسية",
  "الهولندية",
  "البولندية",
  "السويدية",
  "الإندونيسية",
  "الأردية",
  "التايلاندية",
  "الفيتنامية",
  "اليونانية",
  "التشيكية",
  "الرومانية",
  "الأوكرانية",
  "الماليزية",
  "الفلبينية",
  "العبرية",
  "الفارسية",
  "النرويجية",
  "الدنماركية",
  "الفنلندية",
  "المجرية",
  "البلغارية",
  "السلوفاكية",
  "الكرواتية",
  "البنغالية",
  "السواحلية",
  "الكتالونية",
  "التاميلية",
  "الغوجاراتية",
];

/**
 * Dedicated international landing page for Personal Voice Translated Replies
 * (/voice-reply and /ar/voice-reply).
 */
export function VoiceReplyLandingPage({ ar }: { ar: boolean }) {
  const loc = (href: string) => (ar ? `/ar${href}` : href);
  const pageUrl = canonicalUrlFor("/voice-reply", ar);
  const homeUrl = canonicalUrlFor("/", ar);

  const globalPairs = ar
    ? [
        {
          pair: "الإنجليزية ← الإيطالية",
          context: "متابعة عميل في ميلانو عبر واتساب",
          spoken: "“Hi Marco, thanks for your time today. I sent over the proposal — can we do a quick call Thursday at 3 PM?”",
          translated: "“Ciao Marco, grazie per il tempo che mi hai dedicato oggi. Ti ho mandato la proposta — facciamo una breve chiamata giovedì alle 15:00?”",
        },
        {
          pair: "العربية (سعودي/مصري/شامي/يمني) ← التركية",
          context: "مورد أو فندق في إسطنبول عبر واتساب",
          spoken: "«يا هلا، وصلنا المطار الحين وبنكون عندكم خلال نص ساعة، هل الغرفة جاهزة؟»",
          translated: "“Merhaba, havalimanına yeni indik, yarım saat içinde orada olacağız. Oda hazır mı?”",
        },
        {
          pair: "الإنجليزية ← الإسبانية",
          context: "تحديث فريق عن بُعد في مدريد أو مكسيكو",
          spoken: "“Hey team, the new Android build is live for testing — let me know if anything feels off.”",
          translated: "“Hola equipo, la nueva versión de Android ya está lista para pruebas; avísenme si notan algo raro.”",
        },
        {
          pair: "الإنجليزية ← العربية (5 لهجات)",
          context: "التواصل الطبيعي مع شركاء الخليج ومصر والشام",
          spoken: "“Thanks a lot for hosting us today! Let's finalize the launch timeline tomorrow morning.”",
          translated: "«يعطيكم العافية على استضافتكم اليوم! خلونا نعتمد جدول الإطلاق بكرة الصباح إن شاء الله.» (سعودي / مصري / شامي / يمني / فصحى)",
        },
        {
          pair: "التركية ← الألمانية",
          context: "تجارة دولية ودعم عملاء في أوروبا",
          spoken: "“Siparişiniz bugün kargoya verildi, takip numarasını birazdan paylaşıyorum.”",
          translated: "“Ihre Bestellung wurde heute versandt; ich schicke Ihnen gleich die Sendungsverfolgungsnummer.”",
        },
      ]
    : [
        {
          pair: "English → Italian",
          context: "Client follow-up in Milan on WhatsApp",
          spoken: "“Hi Marco, thanks for your time today. I sent over the proposal — can we do a quick call Thursday at 3 PM?”",
          translated: "“Ciao Marco, grazie per il tempo che mi hai dedicato oggi. Ti ho mandato la proposta — facciamo una breve chiamata giovedì alle 15:00?”",
        },
        {
          pair: "English → Spanish",
          context: "Remote team update in Madrid or Mexico City",
          spoken: "“Hey team, the new build is live for testing — let me know if anything needs a tweak.”",
          translated: "“Hola equipo, la nueva versión ya está lista para pruebas; avísenme si hay que ajustar algo.”",
        },
        {
          pair: "Arabic (Dialects) → Turkish",
          context: "Travel & cross-border business in Istanbul",
          spoken: "“Ya hala, we just landed at the airport and we'll be there in 30 minutes — is the room ready?”",
          translated: "“Merhaba, havalimanına yeni indik, yarım saat içinde orada olacağız. Oda hazır mı?”",
        },
        {
          pair: "English → Arabic (5 Dialects)",
          context: "Speak naturally to Middle East partners in Saudi, Egyptian, Levantine, Yemeni, or MSA",
          spoken: "“Thanks for hosting us today! Let's confirm the launch timeline tomorrow morning.”",
          translated: "“يعطيكم العافية على استضافتكم اليوم! خلونا نعتمد جدول الإطلاق بكرة الصباح.”",
        },
        {
          pair: "Turkish → German",
          context: "International commerce & customer support",
          spoken: "“Siparişiniz bugün kargoya verildi, takip numarasını birazdan paylaşıyorum.”",
          translated: "“Ihre Bestellung wurde heute versandt; ich schicke Ihnen gleich die Sendungsverfolgungsnummer.”",
        },
      ];

  const capabilities = ar
    ? [
        {
          icon: AudioLines,
          title: "صوتك الشخصي الحقيقي في أكثر من 40 لغة",
          body: "سجّل عينة واحدة سريعة لمرة واحدة (25 ثانية)، وبعدها كل رد صوتي مترجم يخرج بنبرتك وهدوئك وأسلوبك الطبيعي — بالتركية أو الإنجليزية أو الإيطالية أو الإسبانية أو الألمانية أو أي من 40+ لغة.",
        },
        {
          icon: Globe,
          title: "تعرّف تلقائي على لغتك (70+ لغة إدخال)",
          body: "لا تحتاج تبديل لغة الإدخال يدوياً؛ تكلّم بالعربية (أي لهجة) أو الإنجليزية أو التركية أو الفرنسية أو الإسبانية، ويفهم فلو لغتك تلقائياً ويترجمها فوراً للغة المختارة.",
        },
        {
          icon: Mic,
          title: "كتابة مباشرة (Live) أثناء حديثك",
          body: "شاهد كلماتك تظهر لحظياً أثناء التسجيل داخل الفقاعة العائمة أو التطبيق، لتتأكد من وضوح رسالتك قبل توليد الرد الصوتي بجزء من الثانية.",
        },
        {
          icon: RefreshCw,
          title: "بدّل اللغة بضغطة واحدة دون إعادة التسجيل",
          body: "سجّلت جملة وترجمتها للإيطالية ثم أردت إرسالها بالإنجليزية أو التركية أيضاً؟ اضغط زر اللغة الجديدة من نفس بطاقة المعاينة دون أن تعيد الكلام.",
        },
        {
          icon: Headphones,
          title: "استمع للرسائل الصوتية الواردة في واتساب وترجمها",
          body: "تعمل الفقاعة العائمة فوق واتساب وتيليجرام وسلاك: استمع لأي رسالة صوتية بلغة أجنبية، اقرأ ترجمتها فوراً، ثم أرسل ردك الصوتي بلغتهم بصوتك أنت.",
        },
        {
          icon: ShieldCheck,
          title: "معاينة قبل الإرسال + بصمة صوتية غير مخزّنة على السحابة",
          body: "لا يُرسل أي صوت تلقائياً أبداً — تستمع للمقطع وتقرأ النص الأصلي والمترجم أولاً ثم تضغط «واتساب» أو «مشاركة». كما تُحفظ تسجيلاتك محلياً على جهازك فقط (stateless voice key) ويمكنك حذفها بضغطة زر.",
        },
      ]
    : [
        {
          icon: AudioLines,
          title: "Your Own Natural Voice Across 40+ Languages",
          body: "Record a quick one-time 25-second voice setup, and every translated voice reply keeps your real tone, pacing, and vocal warmth — in Italian, Spanish, Turkish, French, German, Arabic, Japanese, and 35+ more.",
        },
        {
          icon: Globe,
          title: "Auto-Detects Any Spoken Language (70+ Inputs)",
          body: "No tedious input-language switching. Speak naturally in English, Spanish, Arabic dialects, Turkish, French, or German — Flow automatically detects what you spoke and translates it cleanly.",
        },
        {
          icon: Mic,
          title: "Live Real-Time Transcript While You Speak",
          body: "See your spoken words stream live right inside the floating bubble or app as you talk, so you always know your message was captured cleanly before the translated voice renders.",
        },
        {
          icon: RefreshCw,
          title: "Switch Output Languages in 1 Tap — Zero Re-Recording",
          body: "Recorded a reply in Italian and also want to send it in Spanish or English? Tap another language chip on the preview card to regenerate instantly from the same clip.",
        },
        {
          icon: Headphones,
          title: "Listen & Translate Incoming WhatsApp Voice Notes Too",
          body: "The Android floating bubble works right over WhatsApp, Telegram, and Slack: capture incoming voice messages in a foreign language, read the translation, and reply in their language with your own voice.",
        },
        {
          icon: ShieldCheck,
          title: "Preview First · Private Stateless Voice Profile",
          body: "Nothing is ever sent automatically — preview the audio and both transcripts first, then tap WhatsApp or Share. Voice enrollment uses a stateless key (never stored on Google servers or used for AI training) and can be deleted in 1 tap.",
        },
      ];

  const steps = ar
    ? [
        {
          title: "1. إعداد صوتك الشخصي لمرة واحدة (25 ثانية)",
          body: "اقرأ عبارة تحقق قصيرة ثم تحدّث بشكل طبيعي لمدة 15–20 ثانية في مكان هادئ. تُحفظ تسجيلاتك محلياً داخل التطبيق على جهازك فقط.",
        },
        {
          title: "2. افتح واتساب أو أي تطبيق واضغط «صوت» من الفقاعة العائمة",
          body: "اختر اللغة المستهدفة من بين 40+ لغة (مع 3 لغات سريعة تثبّتها حسب استخدامك) وتحدّث بطبيعتك بأي لغة بينما تظهر كلماتك مباشرة (Live).",
        },
        {
          title: "3. استمع للمعاينة وتأكد من النصين",
          body: "خلال ثوانٍ تسمع ردك الصوتي بصوتك الشخصي باللغة الجديدة (بصيغة OGG/Opus المتوافقة مع واتساب) وتقرأ النص الأصلي والمترجم، ويمكنك تبديل اللغة بضغطة واحدة.",
        },
        {
          title: "4. شارك مباشرة إلى واتساب أو تيليجرام أو أي تطبيق",
          body: "اضغط «واتساب» أو «مشاركة» لإرسال الرسالة الصوتية فوراً إلى محادثتك. لا يتم إرسال أي شيء دون تأكيدك الصريح.",
        },
      ]
    : [
        {
          title: "1. Quick 25-Second One-Time Voice Setup",
          body: "Read a short speaker-verification phrase and speak naturally for 15–20 seconds in a quiet spot. Your recordings stay privately on your device inside the app.",
        },
        {
          title: "2. Tap Voice From the Floating Bubble Over WhatsApp",
          body: "Pick any target language from 40+ languages (pin your top 3 for instant access) and speak freely in your native language while live captions appear in real time.",
        },
        {
          title: "3. Preview Audio & Both Transcripts First",
          body: "Within seconds, hear your reply spoken in your own voice (encoded in WhatsApp-ready OGG/Opus) alongside both original and translated transcripts — or switch languages in 1 tap.",
        },
        {
          title: "4. Share Straight to WhatsApp, Telegram, or Any App",
          body: "Tap WhatsApp or Share to send your translated voice message into the conversation. Nothing is ever sent automatically without your approval.",
        },
      ];

  const faqs: FaqItem[] = ar
    ? [
        {
          q: "هل فعلاً يخرج الرد الصوتي المترجم بنفس صوتي ونبرتي؟",
          a: "نعم. بعد إعداد «صوتك الشخصي» لمرة واحدة (25 ثانية)، يستخدم هيرزيكسا فلو تقنية Personal Voice (Gemini 3.8 Flash TTS) لتوليد الرد المترجم بنبرة صوتك الحقيقية بأكثر من 40 لغة، مع دعم 5 لهجات عربية عند الترجمة إلى العربية.",
        },
        {
          q: "هل هذه الميزة للعربية فقط أم تعمل بين أي لغتين في العالم؟",
          a: "الميزة عالمية بالكامل! تتعرّف تلقائياً على أكثر من 70 لغة إدخال وتترجم صوتياً إلى أكثر من 40 لغة (مثل الإنجليزية ↔ الإيطالية، الإنجليزية ↔ الإسبانية، العربية ↔ التركية، التركية ↔ الألمانية، الفرنسية ↔ اليابانية وغيرها).",
        },
        {
          q: "كيف تصل الرسالة الصوتية داخل واتساب؟",
          a: "يتم ترميز المقطع بصيغة OGG/Opus المتوافقة مع واتساب ومشاركته مباشرة إلى المحادثة التي تختارها، بعد أن تسمعه وتراجع النصين بنفسك أولاً.",
        },
        {
          q: "هل تُخزّن بصمتي الصوتية أو تُستخدم لتدريب الذكاء الاصطناعي؟",
          a: "لا أبداً. تُستخدم بصمة صوتية مؤقتة غير مخزّنة على سيرفرات Google (stateless store=False)، وتبقى تسجيلاتك محلياً على جهازك فقط، ولا تُستخدم لأي تدريب عام، ويمكنك حذفها نهائياً بضغطة زر من الإعدادات.",
        },
        {
          q: "هل أستطيع استنساخ صوت شخص آخر؟",
          a: "لا. خطوة التحقق الصوتي الأولى تتحقق أنك صاحب الصوت الحقيقي وتمنع استنساخ صوت أي شخص آخر، كما تترجم الميزة تسجيلك الحي فقط.",
        },
        {
          q: "على أي أجهزة تتوفر ميزة الرد الصوتي بصوتك الشخصي؟",
          a: "متوفرة اليوم في تطبيق HIRZEXA Flow لنظام Android (v0.1.6 في الاختبار المغلق على Google Play)، كما يتزامن حسابك نفسه مع تطبيق Windows الرسمي المتاح مجاناً على Microsoft Store.",
        },
      ]
    : [
        {
          q: "Does the translated voice reply really sound like my own voice?",
          a: "Yes. After a quick 25-second one-time setup, HIRZEXA Flow uses Personal Voice synthesis (Gemini 3.8 Flash TTS) to speak your translated reply in your own tone and warmth across 40+ languages — including 5 Arabic dialects when translating into Arabic.",
        },
        {
          q: "Does it only work for Arabic, or any global language pair?",
          a: "It is completely international. Flow auto-detects 70+ spoken input languages and outputs translated voice replies in 40+ global languages — English to Italian, English to Spanish, Arabic to Turkish, Turkish to German, French to Japanese, and more.",
        },
        {
          q: "How does sharing to WhatsApp work?",
          a: "Your reply is encoded into WhatsApp-ready OGG/Opus audio. You always preview the audio and read both original and translated transcripts first, then tap WhatsApp or Share to send it directly to your chosen chat.",
        },
        {
          q: "Is my voice stored on external servers or used to train AI models?",
          a: "No. Personal Voice uses a stateless, non-stored voice key (store=False) that is never saved on Google servers and never used for public AI training. Your recordings stay privately inside the app on your device and can be deleted in 1 tap.",
        },
        {
          q: "Can someone clone another person's voice with this feature?",
          a: "No. Speaker consent verification ensures only the real voice owner can enroll their own voice, and only your own live recording can be translated (no uploading third-party audio).",
        },
        {
          q: "Which platforms support Translated Voice Replies today?",
          a: "Translated Voice Replies with Personal Voice and Live Transcript Preview are live in HIRZEXA Flow for Android (v0.1.6 on Google Play Closed Beta), synced seamlessly with your HIRZEXA Flow Windows account on the Microsoft Store.",
        },
      ];

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: ar ? "هيرزيكسا فلو" : "HIRZEXA Flow", item: homeUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: ar ? "الرد الصوتي المترجم بصوتك الشخصي (40+ لغة)" : "Translated Voice Replies in Your Own Voice (40+ Languages)",
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "SoftwareApplication",
        name: "HIRZEXA Flow — Personal Voice Reply Translator",
        applicationCategory: "CommunicationApplication",
        operatingSystem: "Android, Windows 10, Windows 11",
        url: pageUrl,
        inLanguage: ar ? "ar" : "en",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        publisher: {
          "@type": "Organization",
          name: "HIRZEXA",
          url: SITE_URL,
        },
      },
      {
        "@type": "HowTo",
        name: ar
          ? "كيف ترسل رداً صوتياً مترجماً بصوتك الشخصي في واتساب (40+ لغة)"
          : "How to Send Translated Voice Replies in Your Own Voice on WhatsApp (40+ Languages)",
        inLanguage: ar ? "ar" : "en",
        step: steps.map((s, idx) => ({
          "@type": "HowToStep",
          position: idx + 1,
          name: s.title,
          text: s.body,
        })),
      },
      {
        "@type": "FAQPage",
        inLanguage: ar ? "ar" : "en",
        url: pageUrl,
        mainEntity: faqs.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };

  return (
    <main id="flow-main" className="flow-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <section className="flow-hero flow-short-hero">
        <p className="flow-eyebrow">
          {ar
            ? "ميزة عالمية جديدة · 40+ لغة · بصوتك الشخصي · واتساب وتيليجرام"
            : "GLOBAL VOICE TRANSLATION · 40+ LANGUAGES · IN YOUR OWN VOICE"}
        </p>
        <h1>
          {ar ? "تكلّم بلغتك." : "Speak in your language."}
          <br />
          <em>{ar ? "ليصل صوتك بـ 40+ لغة." : "Sound like you in 40+."}</em>
        </h1>
        <p className="flow-hero-copy">
          {ar
            ? "سجّل رسالة صوتية بأي لغة مع ظهور الكلام مباشرة (Live)، واحصل خلال ثوانٍ على رد صوتي مترجم بنفس نبرة صوتك الحقيقية — جاهز للمعاينة والمشاركة الفورية داخل واتساب وتيليجرام وأي تطبيق."
            : "Speak naturally in any language with live captions and send a translated voice message in your own voice across 40+ languages — preview audio and both transcripts first, then share straight to WhatsApp, Telegram, or Slack."}
        </p>
        <div className="flow-seo-cta-row">
          <FlowButton href={loc("/contact?category=Android%20Beta")}>
            <Smartphone size={16} />
            {ar ? "جرّب أندرويد v0.1.6 (Google Play Beta)" : "Get Android v0.1.6 (Google Play Beta)"}
          </FlowButton>
          <WindowsDownloadButton ar={ar} />
        </div>
        <p className="flow-platform-note">
          {ar
            ? "اكتشاف تلقائي لـ 70+ لغة إدخال · 40+ لغة إخراج (بينها 5 لهجات عربية) · لا إرسال تلقائي أبداً · بصمة صوتية خاصة لا تُخزّن على السحابة"
            : "Auto-detects 70+ spoken languages · 40+ output languages · Never auto-sends · Private stateless voice profile"}
        </p>
      </section>

      {/* Real 17s WhatsApp Floating Bubble + Personal Voice Reply Demo Video */}
      <FlowSpotlightClip ar={ar} variant="android" />

      {/* International Language Pairs Matrix */}
      <section className="flow-wrap flow-seo-section" style={{ paddingTop: 12 }}>
        <div className="flow-section-top">
          <div>
            <p className="flow-eyebrow">
              {ar ? "مبني للتواصل العالمي بلا حواجز" : "BUILT FOR BORDERLESS CONVERSATIONS"}
            </p>
            <h2>
              {ar ? "من أي لغة تتحدثها" : "From any language you speak"}
              <br />
              <em>{ar ? "إلى لغة الطرف الآخر بصوتك." : "to theirs — in your voice."}</em>
            </h2>
          </div>
          <p>
            {ar
              ? "سواء كنت تتحدث مع عميل في ميلانو، أو فريق في مدريد، أو مورد في إسطنبول، أو شريك في الرياض — صوتك الحقيقي يبني الثقة في كل لغة."
              : "Whether you are following up with a client in Milan, a remote team in Madrid, a supplier in Istanbul, or a partner in Riyadh — your real voice builds trust across every border."}
          </p>
        </div>

        <div className="flow-table-scroll">
          <table className="flow-seo-compare-table">
            <thead>
              <tr>
                <th>{ar ? "مسار الترجمة" : "Language pair"}</th>
                <th>{ar ? "السيناريو" : "Real-world use case"}</th>
                <th>{ar ? "ما تقوله بصوتك" : "What you speak"}</th>
                <th className="is-highlight">
                  {ar ? "الرد الصوتي بصوتك الشخصي" : "Voice reply in your voice"}
                </th>
              </tr>
            </thead>
            <tbody>
              {globalPairs.map((row) => (
                <tr key={row.pair}>
                  <td>
                    <strong>{row.pair}</strong>
                  </td>
                  <td>{row.context}</td>
                  <td>{row.spoken}</td>
                  <td className="is-highlight">{row.translated}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="flow-wrap flow-seo-section">
        <div className="flow-section-top">
          <div>
            <p className="flow-eyebrow">
              {ar ? "لماذا يختلف عن أي مترجم تقليدي؟" : "WHY IT FEELS MAGICALLY NATURAL"}
            </p>
            <h2>
              {ar ? "ليس صوتاً آلياً بارداً." : "Not a robotic text-to-speech."}
              <br />
              <em>{ar ? "بل صوتك أنت، بـ 40+ لغة." : "It’s unmistakably you."}</em>
            </h2>
          </div>
          <p>
            {ar
              ? "يجمع هيرزيكسا فلو بين الكتابة المباشرة (Live) أثناء التسجيل، وترجمة سياقية تحافظ على عفوية كلامك، وتوليد صوتي بنبرتك الشخصية."
              : "Combines live real-time captions while you talk, natural conversational translation, and stateless Personal Voice synthesis in one effortless flow."}
          </p>
        </div>

        <div className="flow-seo-grid flow-seo-grid-2">
          {capabilities.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.title} className="flow-seo-card">
                <div className="flow-seo-icon">
                  <Icon size={22} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4-Step How It Works */}
      <section className="flow-seo-dark" data-flow-dark>
        <div className="flow-wrap">
          <p className="flow-eyebrow">
            {ar ? "كيف تعمل الميزة في 4 خطوات" : "HOW IT WORKS IN 4 SIMPLE STEPS"}
          </p>
          <h2>
            {ar ? "من صوتك الطبيعي" : "From your voice"}
            <br />
            <em>{ar ? "إلى رسالة واتساب في ثوانٍ." : "to WhatsApp in seconds."}</em>
          </h2>
          <div className="flow-seo-grid flow-seo-grid-2" style={{ marginTop: 32 }}>
            {steps.map((step) => (
              <article
                key={step.title}
                className="flow-seo-card"
                style={{
                  background: "rgba(255, 249, 245, 0.06)",
                  borderColor: "rgba(255, 249, 245, 0.14)",
                  color: "#fff9f5",
                }}
              >
                <div
                  className="flow-seo-icon"
                  style={{
                    background: "rgba(243, 184, 210, 0.16)",
                    color: "#f3b8d2",
                  }}
                >
                  <Sparkles size={19} />
                </div>
                <h3>{step.title}</h3>
                <p style={{ color: "#d4ced2" }}>{step.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 40+ Supported Languages Coverage */}
      <section className="flow-wrap flow-seo-section">
        <div className="flow-section-top">
          <div>
            <p className="flow-eyebrow">
              {ar ? "تغطية لغوية عالمية · 40+ لغة إخراج" : "40+ SUPPORTED OUTPUT LANGUAGES"}
            </p>
            <h2>
              {ar ? "تحدث مع العالم كله" : "Speak with the whole world"}
              <br />
              <em>{ar ? "من تطبيق واحد." : "from one floating bubble."}</em>
            </h2>
          </div>
          <p>
            {ar
              ? "اختر 3 لغات مفضلة لتظهر فوراً بضغطة واحدة فوق واتساب، مع إمكانية التبديل لأي لغة من القائمة الكاملة في أي لحظة."
              : "Pin your 3 most-used languages right on the floating bubble and switch to any language in the full catalog in one tap."}
          </p>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 10,
            marginTop: 12,
          }}
        >
          {(ar ? SUPPORTED_LANGUAGES_AR : SUPPORTED_LANGUAGES_EN).map((lang) => (
            <span
              key={lang}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "8px 14px",
                borderRadius: 999,
                background: "#f5eee9",
                border: "1px solid rgba(24,24,27,0.1)",
                fontSize: "0.84rem",
                fontWeight: 500,
                color: "#18181b",
              }}
            >
              <Check size={13} style={{ color: "#92516d" }} />
              {lang}
            </span>
          ))}
        </div>

        <div className="flow-roadmap" style={{ marginTop: 34 }}>
          <h3 style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Lock size={18} />
            {ar ? "الخصوصية والأمان في صميم ميزة صوتك الشخصي" : "Privacy & Consent Built In From Day One"}
          </h3>
          <p>
            {ar
              ? "نؤمن بأن صوتك ملكك وحدك: التسجيلات تبقى محفوظة محلياً داخل التطبيق على جهازك، وبصمة التوليد مؤقتة وغير مخزّنة (store=False)، ولا تُستخدم لتدريب أي نموذج ذكاء اصطناعي عام، ولا يُرسل أي مقطع دون معاينتك وموافقتك. يمكنك حذف ملف صوتك بالكامل بضغطة واحدة من الإعدادات."
              : "Your voice belongs strictly to you: recordings remain privately on your device, voice generation uses a stateless non-stored key (store=False), nothing is ever used to train public AI models, and no message is ever sent automatically. Delete your voice profile permanently in 1 tap from Settings."}
          </p>
          <div className="flow-company-links" style={{ marginTop: 14 }}>
            <Link href={loc("/android")}>
              {ar ? "صفحة تطبيق أندرويد الكاملة ←" : "Full Android App Overview →"}
            </Link>
            <Link href={loc("/guides/send-translated-voice-notes-in-your-own-voice")}>
              {ar ? "دليل: كيف ترسل رسالة صوتية مترجمة بصوتك؟ ←" : "Guide: Send Translated Voice Notes in Your Own Voice →"}
            </Link>
            <Link href={loc("/features")}>
              {ar ? "جميع ميزات ويندوز وأندرويد ←" : "Explore All Windows & Android Features →"}
            </Link>
            <Link href={loc("/security")}>
              {ar ? "تفاصيل الأمان والخصوصية ←" : "Read Security & Privacy →"}
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="flow-seo-faq flow-wrap" aria-label={ar ? "أسئلة شائعة" : "FAQ"}>
        <div className="flow-seo-faq-head">
          <p className="flow-eyebrow">{ar ? "أسئلة شائعة" : "FREQUENTLY ASKED QUESTIONS"}</p>
          <h2>
            {ar
              ? "كل ما تحتاج معرفته عن الرد الصوتي بصوتك الشخصي"
              : "Questions about Personal Voice Replies"}
          </h2>
        </div>
        <div className="flow-seo-faq-grid">
          {faqs.map((item) => (
            <article key={item.q} className="flow-seo-faq-card">
              <h3>{item.q}</h3>
              <p>{item.a}</p>
            </article>
          ))}
        </div>
      </section>

      <Campaign ar={ar} />
    </main>
  );
}
