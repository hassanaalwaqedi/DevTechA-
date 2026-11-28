"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { Check, Pause, Play, Mic, Mail, MessageSquare, FileText, Code2 } from "lucide-react";
import { Photo, VoiceCapsule, Waveform } from "./primitives";

const scenarios = [
  { en: ["Okay, so, let's move the meeting to tomorrow at ten and let everyone know.", "Please reschedule the meeting to tomorrow at 10 a.m. and notify the team."], ar: ["طيب خلونا يعني نأجل الاجتماع لبكرة الساعة عشرة ونبلغ الفريق.", "يرجى تأجيل الاجتماع إلى الغد الساعة العاشرة وإبلاغ الفريق."], dialect: ["Saudi", "سعودية"] },
  { en: ["So we need to send the proposal to the client today before we leave.", "Please send the proposal to the client before the end of today."], ar: ["بص إحنا محتاجين نبعت العرض للعميل النهارده قبل ما نمشي.", "نحتاج إلى إرسال العرض للعميل اليوم قبل نهاية الدوام."], dialect: ["Egyptian", "مصرية"] },
  { en: ["I want to tell the client that, um, the project is ready to review.", "The project is ready for your review."], ar: ["أشتي أرسل للعميل وأقله إن المشروع جاهز للمراجعة.", "أود إبلاغ العميل بأن المشروع جاهز للمراجعة."], dialect: ["Yemeni", "يمنية"] },
  { en: ["Could you, like, check the report before we send it to the client?", "Please review the report before we send it to the client."], ar: ["بدي منك تراجع التقرير قبل ما نبعتو للعميل.", "يرجى مراجعة التقرير قبل إرساله إلى العميل."], dialect: ["Levantine", "شامية"] },
];

function useMotionCycle(count: number, ms: number, paused: boolean) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setInterval> | undefined;
    const sync = () => { clearInterval(timer); if (!media.matches && !paused && !document.hidden && document.querySelector<HTMLElement>(".flow-site")?.dataset.motionPaused !== "true") timer = setInterval(() => setIndex(i => (i + 1) % count), ms); };
    sync(); media.addEventListener("change", sync); document.addEventListener("visibilitychange", sync); window.addEventListener("flow:motion", sync);
    return () => { clearInterval(timer); media.removeEventListener("change", sync); document.removeEventListener("visibilitychange", sync); window.removeEventListener("flow:motion", sync); };
  }, [count, ms, paused]);
  return [index, setIndex] as const;
}

export function TextRibbon({ ar, compact = false }: { ar: boolean; compact?: boolean }) {
  const id = useId().replaceAll(":", "");
  const [paused, setPaused] = useState(false);
  const [index, setIndex] = useMotionCycle(scenarios.length, 9000, paused);
  const text = scenarios[index][ar ? "ar" : "en"];
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => { if (paused || media.matches || document.querySelector<HTMLElement>(".flow-site")?.dataset.motionPaused === "true") svg.current?.pauseAnimations(); else svg.current?.unpauseAnimations(); };
    update(); media.addEventListener("change", update); return () => media.removeEventListener("change", update);
  }, [paused]);
  return <div className={`flow-ribbon${compact ? " is-compact" : ""}${paused ? " is-paused" : ""}`}>
    <svg ref={svg} viewBox="0 0 1440 430" aria-hidden="true" className="flow-ribbon-svg">
      <defs><path id={`${id}-raw`} d={ar ? "M 750 255 C 950 390 1170 370 1210 215 C 1250 30 860 15 950 190 C 1040 365 1490 150 1680 200" : "M -240 200 C -50 150 400 365 490 190 C 580 15 190 30 230 215 C 270 370 490 390 690 255"} /><path id={`${id}-clean`} d={ar ? "M -200 380 C 130 450 440 40 750 255" : "M 690 255 C 1000 40 1310 450 1640 380"} /></defs>
      <use href={`#${id}-raw`} fill="none" stroke="currentColor" strokeOpacity=".06" strokeWidth="1" />
      <use href={`#${id}-clean`} fill="none" stroke="#18181B" strokeWidth="62" />
      {[0, 1, 2, 3].map(copy => <text key={`raw-${copy}`} fill="#8c8582" fontSize={ar ? "26" : "27"} direction={ar ? "rtl" : "ltr"} textAnchor="start" dy="-12"><textPath href={`#${id}-raw`} startOffset={(ar ? copy + 1 : copy - 1) * 1050} textLength={ar ? undefined : 980} lengthAdjust="spacing">{text[0]}<animate attributeName="startOffset" from={(ar ? copy + 1 : copy - 1) * 1050} to={(ar ? copy : copy) * 1050} dur="30s" repeatCount="indefinite" /></textPath></text>)}
      {[0, 1, 2, 3].map(copy => <text key={`clean-${copy}`} fill="#FFF9F5" fontSize={ar ? "24" : "25"} direction={ar ? "rtl" : "ltr"} textAnchor="start" dy="8"><textPath href={`#${id}-clean`} startOffset={(ar ? copy + 1 : copy - 1) * 980} textLength={ar ? undefined : 910} lengthAdjust="spacing">{text[1]}<animate attributeName="startOffset" from={(ar ? copy + 1 : copy - 1) * 980} to={copy * 980} dur="28s" repeatCount="indefinite" /></textPath></text>)}
    </svg>
    <div className="flow-ribbon-processor"><span className="flow-correction"><Check size={13} />{ar ? ["إزالة التكرار", "إضافة علامات الترقيم", "تحسين الوضوح", "تحسين الصياغة"][index] : ["Filler words removed", "Punctuation added", "Clarity improved", "Tone refined"][index]}</span><VoiceCapsule ar={ar} /></div>
    <div className="flow-ribbon-controls"><span>{ar ? "مثال توضيحي · صياغة رسمية" : "Illustrative demo · professional style"}</span><button aria-label={paused ? (ar ? "تشغيل الحركة" : "Play animation") : (ar ? "إيقاف الحركة" : "Pause animation")} onClick={() => setPaused(!paused)}>{paused ? <Play size={14} /> : <Pause size={14} />}</button><button onClick={() => setIndex(i => (i + 1) % scenarios.length)}>{ar ? "مثال آخر" : "Next example"}</button></div>
    <p className="flow-sr-only">{text[0]} {text[1]}</p>
  </div>;
}

export function Storytelling({ ar }: { ar: boolean }) {
  const [active, setActive] = useState(0);
  const root = useRef<HTMLElement>(null);
  const stages = ar ? [
    ["تحدث بطبيعتك", "مساحة لأفكارك، كما تأتي.", "توقف لحظة، فكّر بصوت عالٍ، وأكمل فكرتك. اختر الحفاظ على لهجتك أو صياغة أكثر رسمية."],
    ["حرّر وأنت تتحدث", "الفكرة منك. والوضوح من فلو.", "اعرض فكرتك كما هي، ثم حسّن صياغتها وعلامات الترقيم لتناسب رسالتك."],
    ["في قلب عملك", "نفس التطبيقات. طريقة جديدة.", "أملِ في الحقول المتوافقة على ويندوز. وإذا تغير الحقل، يمكنك نسخ النص بنفسك بأمان."],
    ["تحدث بلغتك", "لهجتك جزء من شخصيتك.", "من السعودية إلى مصر واليمن والشام، مع دعم المزج بين العربية والإنجليزية. قد تختلف الدقة حسب الصوت واللهجة."],
  ] : [
    ["Speak naturally", "Room for a wandering thought.", "Pause, think out loud, find your words. Keep your dialect, or choose a more formal style when the moment calls for it."],
    ["Edit as you speak", "Your ideas. A little clearer.", "Get the thought out first. Then refine the wording, punctuation, and tone for the message you want to send."],
    ["Use it where you work", "Same apps. A new rhythm.", "Dictate into compatible Windows text fields. If focus changes, recover your words with an explicit copy action."],
    ["Speak your language", "Sound like yourself.", "Saudi, Egyptian, Yemeni, Levantine, and Arabic-English conversations. Recognition quality varies with dialect and audio conditions."],
  ];
  const assets = ["02-natural", "03-editing", "04-engineer", "05-language"];
  useEffect(() => {
    const observer = new IntersectionObserver(entries => { for (const entry of entries) if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.stage)); }, { rootMargin: "-35% 0px -35% 0px" });
    root.current?.querySelectorAll("[data-stage]").forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return <section ref={root} className="flow-story flow-wrap" aria-label={ar ? "كيف يعمل فلو" : "How Flow works"}>
    <div className="flow-story-sticky"><div className="flow-story-nav">{stages.map(([label], i) => <button key={label} className={active === i ? "active" : ""} aria-current={active === i ? "step" : undefined} onClick={() => document.getElementById(`flow-stage-${i}`)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "center" })}>{label}</button>)}</div><div className="flow-story-visual"><svg className="flow-story-curve" viewBox="0 0 600 700" aria-hidden="true"><path d="M -200 600 C 650 850 800 -100 200 50 C -100 120 -100 500 700 300" fill="none" stroke="#EED7DE" strokeWidth="52" /></svg>{assets.map((asset, i) => <div className={`flow-story-image${active === i ? " active" : ""}`} key={asset} aria-hidden={active !== i}><Photo src={`dictation/${asset}`} alt={ar ? `صورة توضيحية مولدة: ${stages[i][0]}` : `Generated professional scene: ${stages[i][0]}`} /></div>)}<div className="flow-story-overlay" key={active}><div className="flow-demo-heading"><span>{ar ? ["أفكارك", "رسالة جديدة", "مساحة عملك", "عربي + English"][active] : ["A thought in progress", "New message", "Your workspace", "Arabic + English"][active]}</span><Mic size={16} /></div><p dir={active === 3 ? "rtl" : undefined}>{active === 3 ? "خلونا نراجع الـ roadmap قبل الاجتماع." : scenarios[active][ar ? "ar" : "en"][active === 0 ? 0 : 1]}</p>{active === 2 ? <div className="flow-app-icons"><Mail /><MessageSquare /><FileText /><Code2 /></div> : <VoiceCapsule ar={ar} />}</div></div></div>
    <div className="flow-story-steps">{stages.map(([label, title, copy], i) => <article id={`flow-stage-${i}`} data-stage={i} key={label}><p className="flow-eyebrow">{label}</p><h2>{title}</h2><p>{copy}</p><span className="flow-small">{ar ? "عرض توضيحي للتجربة" : "Illustrative product demonstration"}</span></article>)}</div>
  </section>;
}

const professions = [
  ["06-executive", "Executives", "القيادات", "Make room for the decisions that matter.", "مساحة أكبر للقرارات المهمة."],
  ["07-engineer", "Engineers", "المهندسون", "Document an idea without losing the thread.", "وثّق أفكارك دون أن تفقد تركيزك."],
  ["08-marketing", "Marketers", "المسوّقون", "Catch the next good idea while it is fresh.", "التقط الفكرة الجديدة في لحظتها."],
  ["09-businesswoman", "Business leaders", "رائدات الأعمال", "Give every message a little more clarity.", "امنحي كل رسالة مزيدًا من الوضوح."],
  ["10-founder", "Entrepreneurs", "روّاد الأعمال", "Move from a thought to a proposal.", "من الفكرة إلى عرض واضح."],
  ["11-support", "Support teams", "فرق الدعم", "Respond with care, in your own words.", "ردود باهتمام، وبأسلوبك."],
  ["12-remote", "Remote teams", "فرق العمل عن بُعد", "Stay connected across a busy day.", "ابقَ على تواصل خلال يومك."],
  ["13-student", "Students", "الطلاب", "Give your study notes a voice.", "امنح ملاحظاتك الدراسية صوتًا."],
];

export function Professionals({ ar }: { ar: boolean }) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const media = window.matchMedia("(min-width: 1000px) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    const update = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => {
      if (!root.current || !track.current) return;
      if (!media.matches) { track.current.style.transform = ""; return; }
      const rect = root.current.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, -rect.top / (rect.height - innerHeight)));
      const distance = track.current.scrollWidth - track.current.clientWidth;
      track.current.style.transform = `translateX(${(ar ? 1 : -1) * progress * distance}px)`;
    }); };
    update(); window.addEventListener("scroll", update, { passive: true }); window.addEventListener("resize", update); media.addEventListener("change", update);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", update); window.removeEventListener("resize", update); media.removeEventListener("change", update); };
  }, [ar]);
  return <section ref={root} id="professionals" className="flow-professionals" data-flow-dark><div className="flow-professionals-sticky"><div className="flow-wrap flow-section-top"><div><p className="flow-eyebrow">{ar ? "لكل من لديه فكرة" : "FOR PEOPLE WITH SOMETHING TO SAY"}</p><h2>{ar ? "عملك مختلف." : "Different days."}<br /><em>{ar ? "وصوتك يصنع الفرق." : "One natural way to work."}</em></h2></div><p>{ar ? "للرسائل الصغيرة والأفكار الكبيرة، ولكل ما بينهما." : "For the small messages, the big ideas, and everything in between."}</p></div><div className="flow-professionals-viewport"><div ref={track} className="flow-portraits">{professions.map(([asset, en, arabic, copyEn, copyAr]) => <article className="flow-portrait" key={asset}><Photo src={`professionals/${asset}`} alt={ar ? `شخصية مولدة توضيحية: ${arabic}` : `Generated illustrative portrait: ${en}`} /><div><h3>{ar ? arabic : en}</h3><p>{ar ? copyAr : copyEn}</p></div></article>)}</div></div></div></section>;
}

export function FAQ({ ar }: { ar: boolean }) {
  const [active, setActive] = useState(0);
  const entries = ar ? [
    ["ما هيرزيكسا فلو؟", "منصة إنتاجية بالصوت تجمع الإملاء الذكي وصياغة النصوص وتدوين الاجتماعات. يجري تطوير الإصدار العام، ويمكنك التواصل معنا بشأن الإتاحة."],
    ["ما اللهجات العربية المدعومة؟", "تتضمن إعدادات التعرف السعودية والخليجية والمصرية والشامية واليمنية والعراقية والمغاربية، والفصحى والمزج مع الإنجليزية. تختلف الدقة بحسب اللهجة وجودة التسجيل."],
    ["مع أي تطبيقات يعمل؟", "يدعم الإملاء حقول النص المتوافقة في ويندوز، مع مسار نسخ احتياطي عند تغيّر التركيز. لا يُدخل نصًا في حقول كلمات المرور ولا يُرسل الرسائل تلقائيًا."],
    ["ما الأنظمة المتاحة؟", "تم التحقق محليًا من تجربة ويندوز. يوجد تكامل أندرويد قيد التطوير، ولا تتوفر مثبتات عامة حاليًا. لم يُعلن إصدار ماك أو آيفون."],
    ["كيف يعمل تدوين الاجتماعات؟", "يلتقط إصدار ويندوز الصوت من الميكروفون وصوت الجهاز ويحوّله إلى نص وملخص وقرارات ومهام. الحصول على موافقة المشاركين مسؤولية المستخدم. مزامنة تقاويم جوجل ومايكروسوفت قادمة."],
    ["كيف تُحمى معلوماتي؟", "حفظ سجل الإملاء اختياري، ومشفّر محليًا في ويندوز. قد تتطلب المعالجة مزودًا سحابيًا بحسب الإعدادات. للاجتماعات سياسة حفظ منفصلة؛ راجع صفحة الأمان والخصوصية."],
    ["كيف تعمل الاشتراكات؟", "لم تُنشر الأسعار أو حدود الخطط بعد، ولا توجد عملية دفع مفعّلة على الموقع. تُعرض الشروط النهائية قبل أي اشتراك مدفوع."],
  ] : [
    ["What is HIRZEXA Flow?", "A voice productivity platform bringing together intelligent dictation, writing refinement, and meeting notes. The public release is in preparation; contact us about availability."],
    ["Which Arabic dialects does it understand?", "Recognition profiles include Saudi/Gulf, Egyptian, Levantine, Yemeni, Iraqi, Maghrebi, Modern Standard Arabic, and Arabic-English speech. Accuracy depends on dialect and recording conditions."],
    ["Which applications does it work with?", "Dictation supports compatible Windows text fields, with a copy fallback when focus changes. It blocks sensitive password fields and never automatically sends a message."],
    ["Which operating systems are available?", "The Windows experience has been verified locally. Android integration is in development. Public installers are not yet available; Mac and iPhone releases have not been announced."],
    ["How does AI Notetaker work?", "The Windows implementation captures microphone and system audio, then produces transcripts, summaries, decisions, and tasks. You are responsible for participant consent. Read-only Google Calendar sync is implemented in development builds."],
    ["How is my information protected?", "Dictation history is optional and encrypted locally on Windows. Processing may use a cloud provider depending on configuration. Meetings have separate storage behavior; see Security and Privacy for details."],
    ["How do subscriptions work?", "Pricing and plan limits have not been published, and checkout is not enabled. Final subscription terms will be available before any paid enrollment."],
  ];
  return <section className="flow-faq flow-wrap"><div><p className="flow-eyebrow">{ar ? "لنوضّح التفاصيل" : "A LITTLE MORE CLARITY"}</p><h2>{ar ? "سؤالك،" : "Good questions."}<br /><em>{ar ? "وجوابه." : "Clear answers."}</em></h2></div><div className="flow-faq-list">{entries.map(([question, answer], i) => <div className="flow-faq-item" key={question}><h3><button id={`faq-q-${i}`} aria-expanded={active === i} aria-controls={`faq-a-${i}`} onClick={() => setActive(active === i ? -1 : i)}>{question}<span aria-hidden="true">{active === i ? "−" : "+"}</span></button></h3><div id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`} hidden={active !== i}><p>{answer}</p></div></div>)}</div></section>;
}

export function MeetingDemo({ ar }: { ar: boolean }) {
  const [paused, setPaused] = useState(false);
  const [step, setStep] = useMotionCycle(4, 4500, paused);
  const lines = ar ? ["نحتاج إلى إطلاق النسخة التجريبية الأسبوع القادم.", "سأتولى مراجعة الاختبارات قبل يوم الخميس.", "اتفقنا على إرسال النتائج للفريق يوم الأحد."] : ["We need to launch the beta next week.", "I will review the tests before Thursday.", "Agreed. Let’s send the results to the team on Sunday."];
  return <div className={`flow-meeting-demo${paused ? " is-paused" : ""}`}><div className="flow-meeting-transcript"><div className="flow-demo-heading"><span>{ar ? "اجتماع تخطيط المنتج" : "Product planning meeting"}</span><span>{ar ? "عرض توضيحي" : "Illustrative demo"}</span></div><div className="flow-transcript-window"><div style={{ transform: `translateY(-${step > 2 ? 32 : 0}px)` }}>{lines.map((line, i) => <div className={`flow-transcript-line${i <= step ? " visible" : ""}`} key={line}><span className={`flow-speaker speaker-${i}`}>{ar ? ["الميكروفون", "صوت الجهاز", "الميكروفون"][i] : ["Microphone", "System audio", "Microphone"][i]}</span><p>{line}</p></div>)}</div></div><div className="flow-meeting-bottom"><Waveform /><button onClick={() => setPaused(!paused)} aria-label={ar ? "تشغيل أو إيقاف العرض" : "Play or pause demonstration"}>{paused ? <Play size={16} /> : <Pause size={16} />}</button><button onClick={() => setStep((step + 1) % 4)}>{ar ? "التالي" : "Next"}</button></div></div><div className="flow-meeting-summary"><p className="flow-eyebrow">{ar ? "من الحوار إلى الوضوح" : "FROM CONVERSATION TO CLARITY"}</p><h2>{ar ? "كل ما يهم." : "What matters, captured."}</h2><div className={step >= 1 ? "visible" : ""}><span>{ar ? "القرار" : "Decision"}</span><p>{ar ? "إطلاق النسخة التجريبية الأسبوع القادم." : "Launch the beta next week."}</p></div><div className={step >= 2 ? "visible" : ""}><span>{ar ? "المهمة" : "Action item"}</span><p><Check size={16} />{ar ? "مراجعة الاختبارات قبل الخميس." : "Review the tests before Thursday."}</p></div><small>{ar ? "تسميات مصادر الصوت؛ ليست تعرفًا على هوية المتحدث." : "Audio-source labels, not speaker identity recognition."}</small></div></div>;
}

export function ProductScreenshot({ ar, notetaker = false }: { ar: boolean; notetaker?: boolean }) {
  const [expanded, setExpanded] = useState(false);
  return <div className="flow-real-product"><button onClick={() => setExpanded(!expanded)} aria-expanded={expanded}>{ar ? (expanded ? "إخفاء لقطة التطبيق" : "شاهد التطبيق الحقيقي") : (expanded ? "Hide application screenshot" : "See the real application")}</button>{expanded ? <figure><Image src={`/images/flow/product/${notetaker ? "notetaker" : "dictation"}.webp`} alt={ar ? "لقطة حقيقية من إصدار ويندوز قيد التطوير ببيانات اختبار محلية" : "Actual Windows development build with local test data"} width={1582} height={903} sizes="(max-width: 900px) 100vw, 1000px" /><figcaption>{ar ? "إصدار تطوير ويندوز · بيانات اختبار محلية، وليست إحصاءات عملاء. واجهة التطبيق المعروضة بالإنجليزية." : "Windows development build · local test data, not customer statistics. Application shown in English."}</figcaption></figure> : null}</div>;
}
