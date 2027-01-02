"use client";

import { useEffect, useState } from "react";
import {
  Check,
  CheckCheck,
  Code2,
  FileText,
  Globe,
  Mic,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Waveform } from "./primitives";

/**
 * Shared calm auto-cycle hook honoring prefers-reduced-motion, tab visibility,
 * and the global Flow footer motion pause control.
 */
function useCalmCycle(count: number, ms: number, paused: boolean) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setInterval> | undefined;
    const sync = () => {
      clearInterval(timer);
      const sitePaused =
        document.querySelector<HTMLElement>(".flow-site")?.dataset.motionPaused ===
        "true";
      if (!media.matches && !paused && !document.hidden && !sitePaused) {
        timer = setInterval(() => setStep((s) => (s + 1) % count), ms);
      }
    };
    sync();
    media.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("flow:motion", sync);
    return () => {
      clearInterval(timer);
      media.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("flow:motion", sync);
    };
  }, [count, ms, paused]);
  return [step, setStep] as const;
}

/**
 * 1. /students-lectures — Lecture & PDF to Study Notes + Timestamped Ask AI
 */
export function LecturePdfStage({ ar }: { ar: boolean }) {
  const [paused, setPaused] = useState(false);
  const [step, setStep] = useCalmCycle(4, 4200, paused);

  const lines = ar
    ? [
        {
          time: "14:18",
          speaker: "المحاضر · صوت النظام",
          text: "ركّزوا اليوم على الفرق بين Supervised و Unsupervised Learning — هذه النقطة أساسية في اختبار الميدتيرم.",
        },
        {
          time: "14:26",
          speaker: "المحاضر · صوت النظام",
          text: "راجعوا مثال الـ Gradient Descent في صفحة 42 من ملف الـ PDF؛ يوضّح خطوات تقليل الـ Loss Function.",
        },
        {
          time: "14:35",
          speaker: "ملاحظتك الصوتية",
          text: "ملحوظة: أراجع المقارنة بين Regression و Classification قبل يوم الخميس.",
        },
      ]
    : [
        {
          time: "14:18",
          speaker: "Professor · System audio",
          text: "Pay close attention to Supervised vs. Unsupervised Learning — this distinction is core for the midterm.",
        },
        {
          time: "14:26",
          speaker: "Professor · System audio",
          text: "Review the Gradient Descent diagram on page 42 of the PDF — it explains how the loss function converges.",
        },
        {
          time: "14:35",
          speaker: "Your voice note",
          text: "Note to self: compare Regression vs. Classification examples before Thursday.",
        },
      ];

  const beatLabels = ar
    ? ["التفريغ الحي", "ملخص المذاكرة", "اسأل Ask AI", "إجابة بالتوقيت"]
    : ["Live transcript", "Study summary", "Ask AI", "Cited answer"];

  return (
    <div
      className={`flow-stage flow-stage-split${paused ? " is-paused" : ""}`}
      role="region"
      aria-label={ar ? "عرض تمثيلي لتلخيص المحاضرات وملفات PDF" : "Illustrative lecture and PDF summary scenario"}
    >
      <div className="flow-stage-main">
        <div className="flow-stage-head">
          <div className="flow-stage-title">
            <span className="flow-stage-dot" aria-hidden="true" />
            <span>{ar ? "محاضرة تعلّم الآلة · CS-304" : "Machine Learning Lecture · CS-304"}</span>
          </div>
          <span className="flow-stage-chip">
            <FileText size={13} />
            <span>{ar ? "Chapter_03.pdf · 84 صفحة" : "Chapter_03.pdf · 84 pages"}</span>
          </span>
        </div>

        <div className="flow-stage-feed">
          {lines.map((line, i) => (
            <div
              key={line.time}
              className={`flow-stage-line${i <= Math.min(step, 2) ? " is-visible" : ""}`}
            >
              <div className="flow-stage-line-meta">
                <span>{line.speaker}</span>
                <time dir="ltr">{line.time}</time>
              </div>
              <p>{line.text}</p>
            </div>
          ))}
        </div>

        <div className="flow-stage-footer">
          <Waveform />
          <div className="flow-stage-steps" role="tablist" aria-label={ar ? "خطوات العرض" : "Demo steps"}>
            {beatLabels.map((label, i) => (
              <button
                key={label}
                type="button"
                role="tab"
                aria-selected={step === i}
                className={step === i ? "is-active" : ""}
                onClick={() => {
                  setPaused(true);
                  setStep(i);
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="flow-stage-ctrl"
            aria-label={paused ? (ar ? "تشغيل" : "Play") : (ar ? "إيقاف مؤقت" : "Pause")}
            onClick={() => setPaused(!paused)}
          >
            {paused ? <Play size={14} /> : <Pause size={14} />}
          </button>
        </div>
      </div>

      <div className="flow-stage-side">
        <p className="flow-eyebrow">{ar ? "ملاحظات المذاكرة + ASK AI" : "STUDY NOTES + ASK AI"}</p>
        <h3>{ar ? "ملخص جاهز للاختبار." : "Exam-ready clarity."}</h3>

        <div className={`flow-stage-card${step >= 1 ? " is-visible" : ""}`}>
          <div className="flow-stage-card-head">
            <span>{ar ? "نقاط رئيسية" : "Key exam takeaway"}</span>
            <span className="flow-stage-badge-mint">{ar ? "مهم للاختبار" : "Midterm"}</span>
          </div>
          <p>
            <Check size={14} />
            <span>
              {ar
                ? "الفرق بين Supervised و Unsupervised + خطوات Gradient Descent."
                : "Supervised vs. Unsupervised distinction + Gradient Descent convergence."}
            </span>
          </p>
        </div>

        <div className={`flow-stage-card flow-stage-ask${step >= 2 ? " is-visible" : ""}`}>
          <div className="flow-stage-card-head">
            <span className="flow-stage-inline-icon">
              <Sparkles size={13} />
              <span>Ask AI</span>
            </span>
          </div>
          <p className="flow-stage-question">
            {ar
              ? "«إيش النقاط اللي ركّز عليها الدكتور لاختبار الميدتيرم؟»"
              : "“What did the professor highlight for the midterm?”"}
          </p>
          <div className={`flow-stage-answer${step >= 3 ? " is-visible" : ""}`}>
            <p>
              {ar
                ? "ركّز على مقارنة Supervised / Unsupervised ومثال تقليل الـ Loss Function عبر Gradient Descent."
                : "Highlighted Supervised vs. Unsupervised comparison and minimizing the loss function via Gradient Descent."}
            </p>
            <div className="flow-stage-citations" dir="ltr">
              <span>[14:18]</span>
              <span>[PDF p.42]</span>
            </div>
          </div>
        </div>

        <small className="flow-stage-disclaimer">
          {ar ? "عرض توضيحي تفاعلي · اضغط على أي خطوة للتبديل." : "Interactive illustrative scenario · click any step."}
        </small>
      </div>
    </div>
  );
}

/**
 * 2. /android — Realistic Mobile WhatsApp + 40-Language Floating Voice Pill
 */
export function WhatsAppTranslateStage({ ar }: { ar: boolean }) {
  const [langIdx, setLangIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [step, setStep] = useCalmCycle(3, 3800, paused);

  const langs = [
    {
      code: "EN",
      label: "English",
      contact: ar ? "أليكس · شريك لندن" : "Alex · London Partner",
      incoming: ar
        ? "Hi Hassan, can we confirm today's shipment and invoice?"
        : "Hi Hassan, can we confirm today's shipment and invoice?",
      spokenAr: "يا هلا، وصلت الشحنة اليوم وبنراجع الفاتورة ونحول المبلغ قبل العصر.",
      spokenEn: "Ya hala, the shipment arrived today—we'll review the invoice and wire payment this afternoon.",
      translated:
        "Hi Alex! The shipment arrived today—we're reviewing the invoice and will send the transfer this afternoon.",
    },
    {
      code: "TR",
      label: "Türkçe",
      contact: ar ? "محمد · مورّد إسطنبول" : "Mehmet · Istanbul Supplier",
      incoming: "Merhaba Hassan, bugünkü kargo ve fatura durumunu teyit edebilir misiniz?",
      spokenAr: "لو سمحت عايز أؤكد إن البضاعة وصلت وبنراجع الفاتورة ونحوّل اليوم.",
      spokenEn: "Please confirm—the goods arrived, we are reviewing the invoice and wiring today.",
      translated:
        "Merhaba Mehmet, ürünler bugün ulaştı; faturayı kontrol edip ödemeyi bugün gönderiyoruz.",
    },
    {
      code: "FR",
      label: "Français",
      contact: ar ? "كلير · عميلة باريس" : "Claire · Paris Client",
      incoming: "Bonjour Hassan, pouvez-vous confirmer la réception du dossier ?",
      spokenAr: "أهلاً كلير، وصلت الملفات كلها وبنرد عليك بالملاحظات قبل نهاية اليوم.",
      spokenEn: "Hi Claire, we received all files and will send feedback before end of day.",
      translated:
        "Bonjour Claire, nous avons bien reçu tous les fichiers et nous vous répondrons avant la fin de la journée.",
    },
  ];

  const current = langs[langIdx];

  return (
    <div
      className={`flow-stage flow-stage-split${paused ? " is-paused" : ""}`}
      role="region"
      aria-label={ar ? "عرض تمثيلي للترجمة الصوتية في واتساب بـ 40 لغة" : "Illustrative Android WhatsApp 40-language translation demo"}
    >
      <div className="flow-stage-main">
        <div className="flow-stage-head">
          <div className="flow-stage-title">
            <Globe size={15} />
            <span>{ar ? "لغاتك الثلاث السريعة (من 40 لغة)" : "Your 3 pinned languages (from 40)"}</span>
          </div>
          <span className="flow-stage-chip">{ar ? "+37 لغة في الإعدادات" : "+37 more in Settings"}</span>
        </div>

        <div className="flow-stage-pills" role="tablist" aria-label={ar ? "اختر لغة الترجمة" : "Select target language"}>
          {langs.map((item, i) => (
            <button
              key={item.code}
              type="button"
              role="tab"
              aria-selected={langIdx === i}
              className={langIdx === i ? "is-active" : ""}
              onClick={() => {
                setLangIdx(i);
                setStep(0);
              }}
            >
              <span dir="ltr">{item.label}</span>
            </button>
          ))}
        </div>

        <div className="flow-stage-spoken-box">
          <div className="flow-stage-capsule-dark">
            <span className="flow-stage-mic-pill">
              <Mic size={14} />
              <span>{ar ? "تحدثت بالعربية" : "Spoken in Arabic"}</span>
            </span>
            <Waveform />
            <span className="flow-stage-route-tag" dir="ltr">
              AR → {current.code}
            </span>
          </div>
          <p className="flow-stage-spoken-quote">
            «{ar ? current.spokenAr : current.spokenEn}»
          </p>
        </div>

        <div className="flow-stage-footer">
          <span className="flow-stage-hint">
            {step === 0
              ? ar
                ? "1. تستمع الكبسولة لأي لهجة عربية…"
                : "1. Listening to natural speech…"
              : step === 1
                ? ar
                  ? `2. صياغة وترجمة طبيعية إلى ${current.label}…`
                  : `2. Translating naturally to ${current.label}…`
                : ar
                  ? "3. جاهزة ومُرسَلة مباشرة داخل واتساب"
                  : "3. Delivered cleanly inside WhatsApp"}
          </span>
          <button
            type="button"
            className="flow-stage-ctrl"
            aria-label={paused ? (ar ? "تشغيل" : "Play") : (ar ? "إيقاف مؤقت" : "Pause")}
            onClick={() => setPaused(!paused)}
          >
            {paused ? <Play size={14} /> : <Pause size={14} />}
          </button>
        </div>
      </div>

      <div className="flow-stage-side flow-stage-phone-side">
        <div className="flow-stage-chat-frame">
          <div className="flow-stage-chat-bar">
            <strong>{current.contact}</strong>
            <span>WhatsApp</span>
          </div>

          <div className="flow-stage-chat-body">
            <div className="flow-stage-bubble is-in" dir="ltr">
              <p>{current.incoming}</p>
            </div>

            <div
              className={`flow-stage-bubble is-out${step >= 2 ? " is-visible" : ""}`}
              dir="ltr"
            >
              <p>{current.translated}</p>
              <span className="flow-stage-ticks">
                <span>11:42</span>
                <CheckCheck size={14} />
              </span>
            </div>

            <div className="flow-stage-chat-input" dir="ltr">
              <span>
                {step === 0
                  ? ar
                    ? "جارٍ الاستماع…"
                    : "Listening…"
                  : step === 1
                    ? `${current.translated.slice(0, 44)}…`
                    : ar
                      ? "تم الإرسال بلمسة واحدة"
                      : "Sent in one tap"}
              </span>
              <span className="flow-stage-input-mic">
                <Mic size={13} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * 3. /voice-to-text — Desktop Word/Outlook Live Cleanup + Mid-Sentence Self-Correction
 */
export function VoiceToTextStage({ ar }: { ar: boolean }) {
  const [dialectIdx, setDialectIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [step, setStep] = useCalmCycle(3, 4000, paused);

  const dialects = ar
    ? [
        {
          label: "سعودية",
          app: "Microsoft Word",
          beforePrefix: "طيب ",
          filler: "يعني",
          beforeMid: " خلونا نرسل العرض للعميل الساعة ",
          wrong: "أربعة",
          correctionCue: " لا قصدي ثلاثة العصر",
          clean: "يرجى إرسال العرض النهائي للعميل اليوم الساعة الثالثة عصرًا.",
        },
        {
          label: "مصرية",
          app: "Outlook",
          beforePrefix: "بص ",
          filler: "آآ",
          beforeMid: " إحنا محتاجين نخلص الـ deployment ",
          wrong: "بكرة",
          correctionCue: " لا النهاردة قبل الـ demo",
          clean: "نحتاج إلى إنهاء عملية الـ deployment اليوم قبل العرض التوضيحي (demo).",
        },
        {
          label: "شامية",
          app: "Microsoft Word",
          beforePrefix: "مرحبا ",
          filler: "يعني",
          beforeMid: " بدي تراجع التقرير ",
          wrong: "الأسبوع الجاي",
          correctionCue: " قصدي قبل الخميس",
          clean: "مرحبًا، يرجى مراجعة التقرير قبل يوم الخميس لاعتماده وإرساله.",
        },
        {
          label: "يمنية",
          app: "WhatsApp Web",
          beforePrefix: "أشتي ",
          filler: "إمم",
          beforeMid: " أرسل للفريق إن الاجتماع صار ",
          wrong: "صباحًا",
          correctionCue: " لا الساعة اثنتين الظهر",
          clean: "أود إبلاغ الفريق بأن موعد الاجتماع أصبح الساعة الثانية ظهرًا.",
        },
      ]
    : [
        {
          label: "Saudi + EN",
          app: "Microsoft Word",
          beforePrefix: "Okay ",
          filler: "um",
          beforeMid: " let's send the final proposal at ",
          wrong: "4 PM",
          correctionCue: " actually make it 3 PM",
          clean: "Please send the final client proposal today at 3:00 PM.",
        },
        {
          label: "Egyptian + Tech",
          app: "Outlook",
          beforePrefix: "So ",
          filler: "uh",
          beforeMid: " we need to finish the deployment ",
          wrong: "tomorrow",
          correctionCue: " no, today before the demo",
          clean: "We need to finish the deployment today ahead of the client demo.",
        },
        {
          label: "Levantine",
          app: "Microsoft Word",
          beforePrefix: "Hi team ",
          filler: "like",
          beforeMid: " could you review the report ",
          wrong: "next week",
          correctionCue: " I mean before Thursday",
          clean: "Hi team, please review the report before Thursday so we can share it.",
        },
        {
          label: "Yemeni + MSA",
          app: "WhatsApp Web",
          beforePrefix: "Let's ",
          filler: "um",
          beforeMid: " tell the team the call moved to ",
          wrong: "morning",
          correctionCue: " actually 2 PM",
          clean: "Quick update: our team call has been moved to 2:00 PM today.",
        },
      ];

  const d = dialects[dialectIdx];

  return (
    <div
      className={`flow-stage flow-stage-split${paused ? " is-paused" : ""}`}
      role="region"
      aria-label={ar ? "عرض تمثيلي للكتابة بالصوت والتصحيح الذاتي باللهجات" : "Illustrative voice-to-text self-correction scenario"}
    >
      <div className="flow-stage-main">
        <div className="flow-stage-head">
          <div className="flow-stage-keycaps" dir="ltr">
            <kbd className={step === 0 ? "is-pressed" : ""}>Ctrl</kbd>
            <span>+</span>
            <kbd className={step === 0 ? "is-pressed" : ""}>Win</kbd>
            <small>{ar ? "التقاط فوري" : "Instant capture"}</small>
          </div>
          <span className="flow-stage-chip">{d.app}</span>
        </div>

        <div className="flow-stage-pills" role="tablist" aria-label={ar ? "اختر اللهجة" : "Select dialect"}>
          {dialects.map((item, i) => (
            <button
              key={item.label}
              type="button"
              role="tab"
              aria-selected={dialectIdx === i}
              className={dialectIdx === i ? "is-active" : ""}
              onClick={() => {
                setDialectIdx(i);
                setStep(1);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flow-stage-raw-speech">
          <span className="flow-stage-label">{ar ? "ما قلته بصوتك" : "Raw spoken words"}</span>
          <p>
            {d.beforePrefix}
            <span className={step >= 1 ? "is-struck" : ""}>{d.filler}</span>
            {d.beforeMid}
            <span className={step >= 1 ? "is-struck" : ""}>{d.wrong}</span>
            <span className={step >= 1 ? "is-corrected" : ""}>{d.correctionCue}</span>
          </p>
          <div className={`flow-stage-cleanup-tag${step >= 1 ? " is-visible" : ""}`}>
            <Check size={13} />
            <span>
              {ar ? "إزالة التردد · تصحيح ذاتي · علامات ترقيم" : "Fillers removed · Self-correction · Punctuation"}
            </span>
          </div>
        </div>

        <div className="flow-stage-footer">
          <Waveform />
          <button
            type="button"
            className="flow-stage-ctrl"
            aria-label={paused ? (ar ? "تشغيل" : "Play") : (ar ? "إيقاف مؤقت" : "Pause")}
            onClick={() => setPaused(!paused)}
          >
            {paused ? <Play size={14} /> : <Pause size={14} />}
          </button>
        </div>
      </div>

      <div className="flow-stage-side">
        <p className="flow-eyebrow">{ar ? `النص النهائي داخل ${d.app}` : `POLISHED IN ${d.app.toUpperCase()}`}</p>
        <h3>{ar ? "جاهز للإرسال فورًا." : "Ready to send."}</h3>

        <div className={`flow-stage-doc${step >= 2 ? " is-visible" : ""}`}>
          <div className="flow-stage-doc-bar" dir="ltr">
            <span />
            <span />
            <span />
            <small>{d.app}</small>
          </div>
          <p className="flow-stage-doc-text">
            {d.clean}
            <span className="flow-stage-caret" aria-hidden="true" />
          </p>
        </div>

        <small className="flow-stage-disclaimer">
          {ar
            ? "سجل الإملاء اختياري، ومشفر على جهازك · اختر لهجة لتجربة التحوّل."
            : "Optional dictation history, encrypted on your PC · pick any dialect above."}
        </small>
      </div>
    </div>
  );
}

/**
 * 4. /meeting-minutes — Bot-Free Zoom/Teams Call -> Structured Official Meeting Minutes
 */
export function MeetingMinutesStage({ ar }: { ar: boolean }) {
  const [paused, setPaused] = useState(false);
  const [step] = useCalmCycle(4, 4200, paused);

  const lines = ar
    ? [
        {
          speaker: "أحمد · الميكروفون",
          text: "نتفق إذن على إطلاق الحملة في الرياض يوم الأحد القادم، ونعتمد باقة الفرق بتجربة 7 أيام.",
        },
        {
          speaker: "سارة · صوت النظام",
          text: "ممتاز، سأرسل ملخص الاجتماع إلى Notion وقناة Slack اليوم، وخالد يراجع العقد قبل الخميس 3 عصرًا.",
        },
      ]
    : [
        {
          speaker: "Ahmed · Microphone",
          text: "Agreed—let's launch the Riyadh partner campaign this Sunday with the 7-day Team trial.",
        },
        {
          speaker: "Sara · System audio",
          text: "Great, I'll export the minutes to Notion and Slack today, and Khalid will finalize the contract by Thursday 3 PM.",
        },
      ];

  const exportsList = ["Notion", "Slack", "Jira", "Claude MCP"];

  return (
    <div
      className={`flow-stage flow-stage-split${paused ? " is-paused" : ""}`}
      role="region"
      aria-label={ar ? "عرض تمثيلي لتحويل مكالمة Zoom إلى محضر اجتماع رسمي بدون بوت" : "Illustrative bot-free meeting minutes scenario"}
    >
      <div className="flow-stage-main">
        <div className="flow-stage-head">
          <div className="flow-stage-title">
            <span className="flow-stage-dot" aria-hidden="true" />
            <span dir="ltr">Zoom · 00:28:14</span>
          </div>
          <span className="flow-stage-badge-mint">
            <ShieldCheck size={13} />
            <span>{ar ? "بدون بوت في المكالمة (0 Bots)" : "Bot-Free (0 Bots Joined)"}</span>
          </span>
        </div>

        <div className="flow-stage-feed">
          {lines.map((line, i) => (
            <div
              key={line.speaker}
              className={`flow-stage-line${i <= step ? " is-visible" : ""}`}
            >
              <div className="flow-stage-line-meta">
                <span>{line.speaker}</span>
              </div>
              <p>{line.text}</p>
            </div>
          ))}
        </div>

        <div className="flow-stage-footer">
          <Waveform />
          <div className="flow-stage-exports" dir="ltr">
            {exportsList.map((tool, i) => (
              <span key={tool} className={step >= 3 && i <= 3 ? "is-lit" : ""}>
                {step >= 3 ? <Check size={11} /> : null}
                {tool}
              </span>
            ))}
          </div>
          <button
            type="button"
            className="flow-stage-ctrl"
            aria-label={paused ? (ar ? "تشغيل" : "Play") : (ar ? "إيقاف مؤقت" : "Pause")}
            onClick={() => setPaused(!paused)}
          >
            {paused ? <Play size={14} /> : <Pause size={14} />}
          </button>
        </div>
      </div>

      <div className="flow-stage-side">
        <p className="flow-eyebrow">{ar ? "محضر الاجتماع الرسمي" : "OFFICIAL MEETING MINUTES"}</p>
        <h3>{ar ? "قرارات ومهام واضحة." : "Decisions & owners."}</h3>

        <div className={`flow-stage-card${step >= 1 ? " is-visible" : ""}`}>
          <div className="flow-stage-card-head">
            <span>{ar ? "القرار المعتمد" : "Decision"}</span>
          </div>
          <p>
            <Check size={14} />
            <span>
              {ar
                ? "إطلاق حملة الرياض يوم الأحد مع تجربة Team مجانية 7 أيام."
                : "Launch Riyadh campaign Sunday with 7-day Team trial."}
            </span>
          </p>
        </div>

        <div className={`flow-stage-card${step >= 2 ? " is-visible" : ""}`}>
          <div className="flow-stage-card-head">
            <span>{ar ? "المهام والمسؤولون" : "Action items"}</span>
          </div>
          <p>
            <Check size={14} />
            <span>
              {ar
                ? "خالد: مراجعة العقد قبل الخميس 3 م · سارة: التصدير إلى Notion وSlack."
                : "Khalid: contract review by Thu 3 PM · Sara: export to Notion & Slack."}
            </span>
          </p>
        </div>

        <small className="flow-stage-disclaimer">
          {ar ? "تسمية مصادر الصوت محليًا بموافقة المشاركين · عرض توضيحي." : "Local OS audio capture with participant consent · illustrative demo."}
        </small>
      </div>
    </div>
  );
}

/**
 * 5. /vibe-coding-mcp — Interactive Toggle: Cursor Vibe Coding (@file) & Claude Knowledge MCP
 */
export function VibeCodingMcpStage({ ar }: { ar: boolean }) {
  const [mode, setMode] = useState<"vibe" | "mcp">("vibe");
  const [paused, setPaused] = useState(false);
  const [step, setStep] = useCalmCycle(3, 4000, paused);

  return (
    <div
      className={`flow-stage flow-stage-split${paused ? " is-paused" : ""}`}
      role="region"
      aria-label={ar ? "عرض تمثيلي لـ Vibe Coding وموصّل Knowledge MCP" : "Illustrative Vibe Coding and Knowledge MCP demo"}
    >
      <div className="flow-stage-main">
        <div className="flow-stage-head">
          <div className="flow-stage-pills" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "vibe"}
              className={mode === "vibe" ? "is-active" : ""}
              onClick={() => {
                setMode("vibe");
                setStep(0);
              }}
            >
              <Code2 size={13} />
              <span>Vibe Coding · Cursor</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "mcp"}
              className={mode === "mcp" ? "is-active" : ""}
              onClick={() => {
                setMode("mcp");
                setStep(0);
              }}
            >
              <Sparkles size={13} />
              <span>Knowledge MCP · Claude</span>
            </button>
          </div>
        </div>

        {mode === "vibe" ? (
          <div className="flow-stage-raw-speech">
            <span className="flow-stage-label">
              {ar ? "ما تقوله بصوتك أثناء البرمجة" : "Spoken developer prompt"}
            </span>
            <p>
              {ar
                ? "«عدّل ملف نوت تيكر بيج وأضف زر تصدير مباشر إلى نوشن مع الحفاظ على التوقيت الزمني في أسك أي آي»"
                : "“Update notetaker page to add a one-click Notion export button while keeping Ask AI timestamp citations grounded.”"}
            </p>
            <div className={`flow-stage-cleanup-tag${step >= 1 ? " is-visible" : ""}`} dir="ltr">
              <Check size={13} />
              <span>@notetaker_page.dart · AskAI · NotionExport</span>
            </div>
          </div>
        ) : (
          <div className="flow-stage-raw-speech">
            <span className="flow-stage-label">
              {ar ? "سؤالك داخل Claude أو ChatGPT" : "Prompt inside Claude or ChatGPT"}
            </span>
            <p>
              {ar
                ? "«من اجتماعاتنا هذا الأسبوع في HIRZEXA Flow، ما القرارات المفتوحة لفريق الهندسة؟»"
                : "“Using HIRZEXA Flow, list every open engineering decision from this week's meetings.”"}
            </p>
            <div className={`flow-stage-cleanup-tag${step >= 1 ? " is-visible" : ""}`} dir="ltr">
              <ShieldCheck size={13} />
              <span>HIRZEXA MCP · OAuth 2.1 Read-Only</span>
            </div>
          </div>
        )}

        <div className="flow-stage-footer">
          <Waveform />
          <button
            type="button"
            className="flow-stage-ctrl"
            aria-label={paused ? (ar ? "تشغيل" : "Play") : (ar ? "إيقاف مؤقت" : "Pause")}
            onClick={() => setPaused(!paused)}
          >
            {paused ? <Play size={14} /> : <Pause size={14} />}
          </button>
        </div>
      </div>

      <div className="flow-stage-side">
        <p className="flow-eyebrow">
          {mode === "vibe"
            ? ar
              ? "مُدرَج داخل CURSOR"
              : "INSERTED IN CURSOR"
            : ar
              ? "إجابة موثّقة داخل CLAUDE"
              : "GROUNDED ANSWER IN CLAUDE"}
        </p>
        <h3>
          {mode === "vibe"
            ? ar
              ? "أمر دقيق بملفات المشروع."
              : "Context-aware code prompt."
            : ar
              ? "ذاكرة اجتماعاتك في متناولك."
              : "Your meetings, queryable."}
        </h3>

        {mode === "vibe" ? (
          <div className={`flow-stage-code${step >= 2 ? " is-visible" : ""}`} dir="ltr">
            <span className="flow-stage-file-tag">@notetaker_page.dart</span>
            <p>
              Add a 1-click <code>exportToNotion()</code> action in the summary toolbar and preserve clickable timestamp badges in <code>AskAiPanel</code>.
            </p>
          </div>
        ) : (
          <div className={`flow-stage-card${step >= 2 ? " is-visible" : ""}`}>
            <div className="flow-stage-card-head">
              <span>{ar ? "نتائج HIRZEXA Knowledge MCP" : "HIRZEXA Knowledge MCP Result"}</span>
              <span className="flow-stage-badge-mint">Read-Only</span>
            </div>
            <p>
              <Check size={14} />
              <span>
                {ar
                  ? "1) إطلاق التحديث الجديد على ويندوز وأندرويد [09:30] · 2) نشر موصّل Claude الرسمي [14:15]."
                  : "1) Ship the next release across Windows & Android [09:30] · 2) Publish official Claude connector [14:15]."}
              </span>
            </p>
          </div>
        )}

        <small className="flow-stage-disclaimer">
          {ar
            ? "لا نحفظ نص الإملاء في قاعدة بياناتنا ولا يصل إلى MCP؛ سجل الإملاء اختياري، ومشفر على جهازك · عرض توضيحي."
            : "Dictation text is not stored in our database and never enters MCP; optional dictation history stays encrypted on your PC · illustrative demo."}
        </small>
      </div>
    </div>
  );
}
