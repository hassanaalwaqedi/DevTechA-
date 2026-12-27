"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Sparkles, Volume2, VolumeX } from "lucide-react";
import { SITE_URL } from "@/lib/site";

export interface FilmChapter {
  time: number;
  label: string;
  arLabel: string;
  tag: string;
  arTag: string;
  detail: string;
  arDetail: string;
}

interface FilmDefinition {
  id: "quick" | "full";
  src: string;
  poster: string;
  durationSeconds: number;
  isoDuration: string;
  badge: string;
  arBadge: string;
  title: string;
  arTitle: string;
  description: string;
  arDescription: string;
  chapters: FilmChapter[];
}

const FLOW_FILMS: Record<"quick" | "full", FilmDefinition> = {
  quick: {
    id: "quick",
    src: "/videos/flow/flow-45s.mp4",
    poster: "/videos/flow/flow-45s-poster.webp",
    durationSeconds: 45,
    isoDuration: "PT45S",
    badge: "45s Overview",
    arBadge: "ملخص سريع · 45 ثانية",
    title: "HIRZEXA Flow — 45-Second Product Overview (Windows & Android)",
    arTitle: "هيرزيكسا فلو — استعراض شامل في 45 ثانية (ويندوز وأندرويد)",
    description:
      "Watch HIRZEXA Flow turn voice into finished work across Windows dictation, in-place AI Transforms, bot-free meeting notes, and Android WhatsApp voice translation in your own voice across 40+ languages.",
    arDescription:
      "شاهد كيف يحوّل هيرزيكسا فلو صوتك إلى عمل منجز: الإملاء الفوري على ويندوز، إعادة الصياغة بالذكاء الاصطناعي، تدوين الاجتماعات بدون بوت، والرد الصوتي المترجم بصوتك الشخصي داخل واتساب بأكثر من 40 لغة.",
    chapters: [
      {
        time: 5.0,
        tag: "Windows · Dictation",
        arTag: "ويندوز · الإملاء",
        label: "Speak. It’s typed.",
        arLabel: "تحدّث، ليُكتب فورًا",
        detail: "Hold Ctrl + Win anywhere; filler words are cleaned automatically.",
        arDetail: "اضغط Ctrl + Win في أي تطبيق، مع تنظيف تلقائي للكلمات الزائدة.",
      },
      {
        time: 11.2,
        tag: "Windows · AI Transforms",
        arTag: "ويندوز · التحويل الذكي",
        label: "Rewrite in place",
        arLabel: "أعد الصياغة في مكانك",
        detail: "Rewrite, polish, summarize, or translate without switching windows.",
        arDetail: "صياغة، تنقيح، تلخيص، أو ترجمة لأي نص دون مغادرة نافذتك.",
      },
      {
        time: 17.6,
        tag: "Windows · AI Notetaker",
        arTag: "ويندوز · تدوين الاجتماعات",
        label: "Meeting notes, no bot",
        arLabel: "ملاحظات اجتماعات بدون بوت",
        detail: "Zoom, Google Meet & Teams summaries, action items, and Ask AI.",
        arDetail: "ملخصات ومهام وAsk AI لاجتماعات Zoom وMeet وTeams دون بوت.",
      },
      {
        time: 25.6,
        tag: "Android · Floating Bubble",
        arTag: "أندرويد · الفقاعة العائمة",
        label: "Listen. Translate. Reply.",
        arLabel: "استمع، ترجم، وردّ داخل واتساب",
        detail: "Hears WhatsApp voice notes, translates them, and suggests a reply.",
        arDetail: "يستمع للرسائل الصوتية في واتساب ويترجمها ويقترح ردًا مناسبًا.",
      },
      {
        time: 32.0,
        tag: "Android · Personal Voice",
        arTag: "أندرويد · صوتك الشخصي",
        label: "Sound like you, in 40+ languages",
        arLabel: "ردّ صوتي بصوتك الشخصي بأكثر من 40 لغة",
        detail: "Speak naturally and send a translated WhatsApp voice note in your own tone.",
        arDetail: "تكلّم بلغتك وأرسل ردًا صوتيًا مترجمًا بنبرة صوتك الحقيقية في واتساب.",
      },
    ],
  },
  full: {
    id: "full",
    src: "/videos/flow/flow-product-film.mp4",
    poster: "/videos/flow/flow-product-film-poster.webp",
    durationSeconds: 86,
    isoDuration: "PT1M26S",
    badge: "Full Film · 1:25",
    arBadge: "الفيلم الكامل · 1:25",
    title: "HIRZEXA Flow — Complete Product Walkthrough (Dictation, Notetaker, Vibe Coding, MCP & Android)",
    arTitle: "هيرزيكسا فلو — الشرح الكامل لتجربة الاستخدام (الإملاء، الاجتماعات، المطورين، MCP وأندرويد)",
    description:
      "End-to-end walkthrough of HIRZEXA Flow on Windows and Android: hold-to-talk dictation, AI Transforms, bot-free meeting notes, Vibe Coding in Cursor & VS Code, read-only Knowledge MCP connectors, and Android WhatsApp Voice Reply in your own voice.",
    arDescription:
      "جولة كاملة داخل هيرزيكسا فلو على ويندوز وأندرويد: الإملاء الفوري، إعادة الصياغة الذكية، تدوين الاجتماعات بدون بوت، البرمجة بالصوت في Cursor وVS Code، ربط Knowledge MCP مع ChatGPT وClaude، والرد الصوتي بصوتك الشخصي في واتساب.",
    chapters: [
      {
        time: 6.2,
        tag: "Windows · Dictation",
        arTag: "ويندوز · الإملاء",
        label: "Speak. It’s typed.",
        arLabel: "تحدّث، ليُكتب فورًا",
        detail: "Instant voice typing wherever your cursor is with automatic cleanup.",
        arDetail: "إملاء فوري حيثما كان المؤشر مع تنقيح تلقائي للكلام.",
      },
      {
        time: 16.8,
        tag: "Windows · AI Transforms",
        arTag: "ويندوز · التحويل الذكي",
        label: "Rewrite in place",
        arLabel: "أعد الصياغة دون تبديل النوافذ",
        detail: "Select any text to rewrite, polish, summarize, or translate instantly.",
        arDetail: "حدّد أي نص لإعادة صياغته أو تلخيصه أو ترجمته في ثوانٍ.",
      },
      {
        time: 26.2,
        tag: "Windows · AI Notetaker",
        arTag: "ويندوز · تدوين الاجتماعات",
        label: "Meeting notes, no bot",
        arLabel: "تدوين اجتماعات بدون بوت",
        detail: "Structured summaries, action items, and timestamped Ask AI answers.",
        arDetail: "ملخصات وقرارات ومهام وإجابات Ask AI مرتبطة بالتوقيت.",
      },
      {
        time: 37.0,
        tag: "Windows · For Developers",
        arTag: "ويندوز · للمطورين",
        label: "Code by voice (Vibe Coding)",
        arLabel: "برمج بصوتك في Cursor وVS Code",
        detail: "Dictate directly into Cursor, VS Code, Windsurf & JetBrains with @file tags.",
        arDetail: "تحدث بالمطالبات الهندسية مع رموز @file داخل بيئات التطوير.",
      },
      {
        time: 49.0,
        tag: "Connectors & MCP",
        arTag: "التكاملات و MCP",
        label: "Your knowledge, connected",
        arLabel: "ذاكرة اجتماعاتك متصلة بـ ChatGPT وClaude",
        detail: "Read-only Knowledge MCP plus Notion, Slack, Calendar, Jira & GitHub.",
        arDetail: "ربط للقراءة فقط عبر MCP مع ChatGPT وClaude وCursor و8 تكاملات عمل.",
      },
      {
        time: 59.6,
        tag: "Android · WhatsApp & Voice Reply",
        arTag: "أندرويد · واتساب وصوتك الشخصي",
        label: "Listen, translate & reply in your voice",
        arLabel: "استمع، ترجم، وردّ بصوتك الشخصي (40+ لغة)",
        detail: "Floating bubble hears voice notes and sends translated replies in your own tone.",
        arDetail: "الفقاعة العائمة تترجم الرسائل الصوتية وترسل ردودًا بصوتك الحقيقي داخل واتساب.",
      },
    ],
  },
};

interface SpotlightConfig {
  src: string;
  poster: string;
  durationSeconds: number;
  isoDuration: string;
  eyebrow: string;
  arEyebrow: string;
  title: string;
  arTitle: string;
  accent: string;
  arAccent: string;
  copy: string;
  arCopy: string;
  schemaTitle: string;
  arSchemaTitle: string;
  bullets: string[];
  arBullets: string[];
}

const SPOTLIGHT_CLIPS: Record<"android" | "notetaker" | "dev", SpotlightConfig> = {
  android: {
    src: "/videos/flow/flow-android-voice-reply.mp4",
    poster: "/videos/flow/flow-android-poster.webp",
    durationSeconds: 17,
    isoDuration: "PT17S",
    eyebrow: "LIVE WHATSAPP DEMO · 17 SECONDS",
    arEyebrow: "عرض حقيقي داخل واتساب · 17 ثانية",
    title: "Sound like yourself,",
    arTitle: "تكلّم بلهجتك، واسمع صوتك",
    accent: "in 40+ languages.",
    arAccent: "يتحدث بأكثر من 40 لغة.",
    copy: "Watch the Android floating bubble listen to incoming WhatsApp voice notes, translate them in place, and send a translated voice reply in your own personal voice — without leaving the chat.",
    arCopy: "شاهد الفقاعة العائمة على أندرويد وهي تستمع للرسائل الصوتية الواردة في واتساب وتترجمها وتقترح ردًا، ثم تُرسل ردًا صوتيًا مترجمًا بنبرة صوتك الحقيقية إلى أكثر من 40 لغة دون مغادرة المحادثة.",
    schemaTitle: "HIRZEXA Flow Android — WhatsApp Floating Bubble & Personal Voice Reply in 40+ Languages",
    arSchemaTitle: "هيرزيكسا فلو لأندرويد — الفقاعة العائمة والرد الصوتي بصوتك الشخصي داخل واتساب",
    bullets: [
      "Hears & translates incoming WhatsApp voice notes",
      "Replies in your own cloned voice across 40+ languages",
      "Preview & switch languages in 1 tap before sharing",
    ],
    arBullets: [
      "تستمع للرسائل الصوتية الواردة في واتساب وتترجمها فورًا",
      "رد صوتي مترجم بصوتك الشخصي وبنبرتك الحقيقية لأكثر من 40 لغة",
      "معاينة الصوت وتبديل اللغة بضغطة واحدة قبل الإرسال",
    ],
  },
  notetaker: {
    src: "/videos/flow/flow-notetaker-nobot.mp4",
    poster: "/videos/flow/flow-notetaker-poster.webp",
    durationSeconds: 11,
    isoDuration: "PT11S",
    eyebrow: "BOT-FREE MEETING DEMO · 11 SECONDS",
    arEyebrow: "عرض تدوين الاجتماعات بدون بوت · 11 ثانية",
    title: "Meeting notes,",
    arTitle: "ملخصات وقرارات ومهام،",
    accent: "with zero bots.",
    arAccent: "بدون أي بوت في المكالمة.",
    copy: "See how HIRZEXA Flow captures Zoom, Google Meet, and Microsoft Teams calls natively on Windows (with consent) and generates summaries, action items, and timestamped Ask AI answers.",
    arCopy: "شاهد كيف يلتقط هيرزيكسا فلو اجتماعات Zoom وGoogle Meet وMicrosoft Teams محليًا على ويندوز (بموافقة المشاركين) ويُخرج لك الملخص والمهام وإجابات Ask AI بالتوقيت الزمني.",
    schemaTitle: "HIRZEXA Flow — Bot-Free AI Meeting Notetaker Demo (Zoom, Google Meet & Teams)",
    arSchemaTitle: "هيرزيكسا فلو — عرض تدوين وتلخيص الاجتماعات بدون بوت",
    bullets: [
      "Zero bots joining Zoom, Google Meet, or Teams",
      "Structured summary & assignable action items",
      "Ask AI with exact [MM:SS] timestamp citations",
    ],
    arBullets: [
      "بدون إدخال أي بوت محرج إلى Zoom أو Google Meet أو Teams",
      "ملخص منظم وقائمة مهام وقرارات جاهزة للمشاركة",
      "ميزة Ask AI بإجابات موثّقة بالتوقيت الزمني الدقيق",
    ],
  },
  dev: {
    src: "/videos/flow/flow-dev-mcp.mp4",
    poster: "/videos/flow/flow-dev-mcp-poster.webp",
    durationSeconds: 22,
    isoDuration: "PT22S",
    eyebrow: "DEVELOPER & MCP DEMO · 22 SECONDS",
    arEyebrow: "عرض المطورين و KNOWLEDGE MCP · 22 ثانية",
    title: "Code by voice.",
    arTitle: "برمج بصوتك، واربط",
    accent: "Connect your knowledge.",
    arAccent: "ذاكرة اجتماعاتك بأدواتك.",
    copy: "Watch Vibe Coding dictate @file prompts cleanly into Cursor, VS Code, Windsurf, and JetBrains — alongside read-only Knowledge MCP connecting meeting notes to ChatGPT, Claude, Notion, Jira & GitHub.",
    arCopy: "شاهد ميزة البرمجة بالصوت مع رموز @file داخل Cursor وVS Code وWindsurf وJetBrains، مع ربط ذاكرة اجتماعاتك بأمان عبر Knowledge MCP مع ChatGPT وClaude وNotion وJira وGitHub.",
    schemaTitle: "HIRZEXA Flow — Vibe Coding in Cursor & VS Code + Read-Only Knowledge MCP Demo",
    arSchemaTitle: "هيرزيكسا فلو — عرض البرمجة بالصوت وربط Knowledge MCP مع ChatGPT وClaude",
    bullets: [
      "Live @file mentions & code symbols in Cursor, VS Code & JetBrains",
      "Read-only OAuth 2.1 Knowledge MCP for ChatGPT, Claude & Cursor",
      "1-click export to Notion, Slack, Calendar, Jira & GitHub",
    ],
    arBullets: [
      "تعرّف فوري على ملفات @file ورموز الكود في Cursor وVS Code وJetBrains",
      "خادم Knowledge MCP للقراءة فقط مع ChatGPT وClaude وCursor",
      "تصدير بضغطة زر إلى Notion وSlack وCalendar وJira وGitHub",
    ],
  },
};

function formatTime(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

function VideoSchema({
  name,
  description,
  contentPath,
  thumbnailPath,
  isoDuration,
  ar,
}: {
  name: string;
  description: string;
  contentPath: string;
  thumbnailPath: string;
  isoDuration: string;
  ar: boolean;
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name,
    description,
    thumbnailUrl: `${SITE_URL}${thumbnailPath}`,
    contentUrl: `${SITE_URL}${contentPath}`,
    uploadDate: "2026-12-27T00:00:00Z",
    duration: isoDuration,
    inLanguage: ar ? "ar" : "en",
    publisher: {
      "@type": "Organization",
      name: "HIRZEXA",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/brand/v2/social-card.png`,
      },
    },
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

/**
 * Editorial Wispr-style product film showcase with synced clickable chapters,
 * calm scroll-aware muted autoplay, and 1-tap audio + full-walkthrough toggle.
 */
export function FlowFilmShowcase({
  ar,
  defaultFilm = "quick",
  eyebrow,
  headingTop,
  headingAccent,
  summary,
}: {
  ar: boolean;
  defaultFilm?: "quick" | "full";
  eyebrow?: string;
  headingTop?: string;
  headingAccent?: string;
  summary?: string;
}) {
  const regionId = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [filmId, setFilmId] = useState<"quick" | "full">(defaultFilm);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(FLOW_FILMS[defaultFilm].durationSeconds);
  const [userPaused, setUserPaused] = useState(false);
  const [shouldLoad, setShouldLoad] = useState(false);

  const film = FLOW_FILMS[filmId];

  // Determine currently active chapter index based on playback timestamp
  let activeChapterIdx = 0;
  for (let i = 0; i < film.chapters.length; i++) {
    if (currentTime >= film.chapters[i].time - 0.35) {
      activeChapterIdx = i;
    }
  }

  // Calm scroll-aware autoplay (muted only, respects reduced-motion & global pause)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShouldLoad(true);
            const v = videoRef.current;
            const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            const sitePaused =
              document.querySelector<HTMLElement>(".flow-site")?.dataset.motionPaused === "true";
            if (v && !reduced && !sitePaused && !userPaused && v.paused) {
              v.muted = muted;
              v.play().catch(() => {});
            }
          } else {
            const v = videoRef.current;
            if (v && !v.paused) {
              v.pause();
            }
          }
        }
      },
      { threshold: 0.32 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [muted, userPaused, filmId]);

  // Honor global footer motion pause event
  useEffect(() => {
    const onMotion = () => {
      const sitePaused =
        document.querySelector<HTMLElement>(".flow-site")?.dataset.motionPaused === "true";
      if (sitePaused && videoRef.current && !videoRef.current.paused) {
        videoRef.current.pause();
      }
    };
    window.addEventListener("flow:motion", onMotion);
    return () => window.removeEventListener("flow:motion", onMotion);
  }, []);

  const switchFilm = (next: "quick" | "full") => {
    if (next === filmId) return;
    setFilmId(next);
    setCurrentTime(0);
    setDuration(FLOW_FILMS[next].durationSeconds);
    setUserPaused(false);
    setShouldLoad(true);
    requestAnimationFrame(() => {
      const v = videoRef.current;
      if (!v) return;
      v.load();
      v.muted = muted;
      v.play().catch(() => {});
    });
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    setShouldLoad(true);
    if (v.paused) {
      setUserPaused(false);
      v.play().catch(() => {});
    } else {
      setUserPaused(true);
      v.pause();
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    const nextMuted = !muted;
    setMuted(nextMuted);
    v.muted = nextMuted;
    if (!nextMuted && v.paused) {
      setUserPaused(false);
      v.play().catch(() => {});
    }
  };

  const jumpToChapter = (time: number) => {
    const v = videoRef.current;
    if (!v) return;
    setShouldLoad(true);
    setUserPaused(false);
    const applySeek = () => {
      v.currentTime = time;
      v.play().catch(() => {});
    };
    if (v.readyState >= 1) {
      applySeek();
    } else {
      v.addEventListener("loadedmetadata", applySeek, { once: true });
      v.load();
    }
  };

  const restartFilm = () => {
    const v = videoRef.current;
    if (!v) return;
    setUserPaused(false);
    v.currentTime = 0;
    v.play().catch(() => {});
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <section
      ref={sectionRef}
      id={regionId}
      className="flow-wrap flow-film-section"
      aria-label={ar ? "استعراض فيديو هيرزيكسا فلو" : "HIRZEXA Flow product film"}
    >
      <VideoSchema
        name={ar ? film.arTitle : film.title}
        description={ar ? film.arDescription : film.description}
        contentPath={film.src}
        thumbnailPath={film.poster}
        isoDuration={film.isoDuration}
        ar={ar}
      />

      <div className="flow-film-shell">
        {/* Left/Start Editorial Column: Story + Switcher + Live Synced Chapters */}
        <div className="flow-film-copy">
          <p className="flow-eyebrow">
            {eyebrow ??
              (ar
                ? "شاهد هيرزيكسا فلو في الواقع · ويندوز وأندرويد"
                : "SEE HIRZEXA FLOW IN ACTION · WINDOWS & ANDROID")}
          </p>
          <h2>
            {headingTop ?? (ar ? "دقيقة واحدة تغني" : "See how it works")}
            <br />
            <em>{headingAccent ?? (ar ? "عن ألف كلمة." : "in under a minute.")}</em>
          </h2>
          <p className="flow-film-summary">
            {summary ??
              (ar
                ? "شاهد الإملاء الفوري على ويندوز، تدوين الاجتماعات بدون بوت، والرد الصوتي المترجم بصوتك الشخصي داخل واتساب بأكثر من 40 لغة — اضغط أي فصل للانتقال مباشرة."
                : "Watch instant Windows dictation, bot-free meeting notes, Vibe Coding, Knowledge MCP, and Android WhatsApp replies in your own voice — click any chapter to jump right in.")}
          </p>

          {/* Calm Segmented Switcher: 45s Overview vs Full 1:25 Walkthrough */}
          <div
            className="flow-film-tabs"
            role="tablist"
            aria-label={ar ? "اختر مدة العرض" : "Choose video length"}
          >
            {(["quick", "full"] as const).map((id) => {
              const item = FLOW_FILMS[id];
              const isSelected = filmId === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={isSelected ? "is-active" : undefined}
                  onClick={() => switchFilm(id)}
                >
                  <Sparkles size={13} aria-hidden="true" />
                  <span>{ar ? item.arBadge : item.badge}</span>
                </button>
              );
            })}
          </div>

          {/* Interactive Synced Chapter Timeline */}
          <ol className="flow-film-chapters">
            {film.chapters.map((ch, idx) => {
              const isActive = idx === activeChapterIdx;
              return (
                <li key={`${film.id}-${ch.time}`}>
                  <button
                    type="button"
                    className={`flow-film-chapter${isActive ? " is-active" : ""}`}
                    aria-current={isActive ? "step" : undefined}
                    onClick={() => jumpToChapter(ch.time)}
                  >
                    <span className="flow-film-ch-time">{formatTime(ch.time)}</span>
                    <span className="flow-film-ch-body">
                      <span className="flow-film-ch-tag">{ar ? ch.arTag : ch.tag}</span>
                      <strong>{ar ? ch.arLabel : ch.label}</strong>
                      <small>{ar ? ch.arDetail : ch.detail}</small>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Visual Column: 4:5 Portrait Studio Player */}
        <div className="flow-film-stage">
          <div className="flow-film-frame">
            <video
              ref={videoRef}
              key={film.src}
              className="flow-film-video"
              src={shouldLoad ? film.src : undefined}
              poster={film.poster}
              preload="metadata"
              playsInline
              muted={muted}
              loop
              onClick={togglePlay}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onLoadedMetadata={(e) => {
                const dur = e.currentTarget.duration;
                if (Number.isFinite(dur) && dur > 0) setDuration(dur);
              }}
              onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            />

            {/* Unmute nudge pill when playing muted so users discover the voiceover & voice reply */}
            {muted && (
              <button
                type="button"
                className="flow-film-sound-nudge"
                onClick={toggleMute}
                aria-label={ar ? "تشغيل الصوت" : "Turn sound on"}
              >
                <Volume2 size={15} />
                <span>{ar ? "شغّل الصوت" : "Listen with sound"}</span>
              </button>
            )}

            {/* Center Play overlay when paused */}
            {!playing && (
              <button
                type="button"
                className="flow-film-center-play"
                onClick={togglePlay}
                aria-label={ar ? "تشغيل الفيديو" : "Play video"}
              >
                <Play size={26} fill="currentColor" />
              </button>
            )}

            {/* Clean minimalist bottom controls */}
            <div className="flow-film-controls" dir="ltr">
              <button
                type="button"
                className="flow-film-ctrl-btn"
                onClick={togglePlay}
                aria-label={playing ? (ar ? "إيقاف مؤقت" : "Pause") : ar ? "تشغيل" : "Play"}
              >
                {playing ? <Pause size={15} /> : <Play size={15} fill="currentColor" />}
              </button>

              <div
                className="flow-film-progress"
                role="slider"
                tabIndex={0}
                aria-label={ar ? "شريط تقدم الفيديو" : "Video progress"}
                aria-valuemin={0}
                aria-valuemax={Math.round(duration)}
                aria-valuenow={Math.round(currentTime)}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                  jumpToChapter(ratio * duration);
                }}
              >
                <span style={{ width: `${progressPct}%` }} />
              </div>

              <span className="flow-film-timer">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>

              <button
                type="button"
                className="flow-film-ctrl-btn"
                onClick={toggleMute}
                aria-label={muted ? (ar ? "إلغاء الكتم" : "Unmute") : ar ? "كتم الصوت" : "Mute"}
              >
                {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>

              <button
                type="button"
                className="flow-film-ctrl-btn"
                onClick={restartFilm}
                aria-label={ar ? "إعادة من البداية" : "Restart video"}
              >
                <RotateCcw size={14} />
              </button>
            </div>
          </div>
          <p className="flow-film-caption">
            {ar
              ? "فيديو تعريفي رسمي · يمكنك التبديل بين الملخص السريع (45 ث) والفيلم الكامل (1:25)."
              : "Official product film · Switch between the 45s overview and full 1:25 walkthrough anytime."}
          </p>
        </div>
      </div>
    </section>
  );
}

/**
 * Focused, ultra-lightweight chapter clip spotlight for dedicated solution pages
 * (/android, /notetaker, /meeting-minutes, /vibe-coding-mcp), with 1-tap toggle
 * to play the full 1:25 product film right in place.
 */
export function FlowSpotlightClip({
  ar,
  variant,
}: {
  ar: boolean;
  variant: "android" | "notetaker" | "dev";
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const clip = SPOTLIGHT_CLIPS[variant];
  const fullFilm = FLOW_FILMS.full;

  const [showFullFilm, setShowFullFilm] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(clip.durationSeconds);
  const [userPaused, setUserPaused] = useState(false);
  const [shouldLoad, setShouldLoad] = useState(false);

  const activeSrc = showFullFilm ? fullFilm.src : clip.src;
  const activePoster = showFullFilm ? fullFilm.poster : clip.poster;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShouldLoad(true);
            const v = videoRef.current;
            const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            const sitePaused =
              document.querySelector<HTMLElement>(".flow-site")?.dataset.motionPaused === "true";
            if (v && !reduced && !sitePaused && !userPaused && v.paused) {
              v.muted = muted;
              v.play().catch(() => {});
            }
          } else {
            const v = videoRef.current;
            if (v && !v.paused) v.pause();
          }
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [muted, userPaused, activeSrc]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    setShouldLoad(true);
    if (v.paused) {
      setUserPaused(false);
      v.play().catch(() => {});
    } else {
      setUserPaused(true);
      v.pause();
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    const nextMuted = !muted;
    setMuted(nextMuted);
    v.muted = nextMuted;
    if (!nextMuted && v.paused) {
      setUserPaused(false);
      v.play().catch(() => {});
    }
  };

  const toggleMode = (nextFull: boolean) => {
    if (nextFull === showFullFilm) return;
    setShowFullFilm(nextFull);
    setCurrentTime(0);
    setDuration(nextFull ? fullFilm.durationSeconds : clip.durationSeconds);
    setUserPaused(false);
    setShouldLoad(true);
    requestAnimationFrame(() => {
      const v = videoRef.current;
      if (!v) return;
      v.load();
      v.muted = muted;
      v.play().catch(() => {});
    });
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <section
      ref={sectionRef}
      className="flow-wrap flow-film-section is-spotlight"
      aria-label={ar ? clip.arSchemaTitle : clip.schemaTitle}
    >
      <VideoSchema
        name={ar ? clip.arSchemaTitle : clip.schemaTitle}
        description={ar ? clip.arCopy : clip.copy}
        contentPath={clip.src}
        thumbnailPath={clip.poster}
        isoDuration={clip.isoDuration}
        ar={ar}
      />

      <div className="flow-film-shell is-compact">
        <div className="flow-film-copy">
          <p className="flow-eyebrow">{ar ? clip.arEyebrow : clip.eyebrow}</p>
          <h2>
            {ar ? clip.arTitle : clip.title}
            <br />
            <em>{ar ? clip.arAccent : clip.accent}</em>
          </h2>
          <p className="flow-film-summary">{ar ? clip.arCopy : clip.copy}</p>

          <ul className="flow-film-bullets">
            {(ar ? clip.arBullets : clip.bullets).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <div className="flow-film-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={!showFullFilm}
              className={!showFullFilm ? "is-active" : undefined}
              onClick={() => toggleMode(false)}
            >
              <Sparkles size={13} aria-hidden="true" />
              <span>
                {ar
                  ? `لقطة مركّزة · ${clip.durationSeconds} ث`
                  : `Focused clip · ${clip.durationSeconds}s`}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={showFullFilm}
              className={showFullFilm ? "is-active" : undefined}
              onClick={() => toggleMode(true)}
            >
              <span>{ar ? "الفيلم الكامل · 1:25" : "Full walkthrough · 1:25"}</span>
            </button>
          </div>
        </div>

        <div className="flow-film-stage">
          <div className="flow-film-frame">
            <video
              ref={videoRef}
              key={activeSrc}
              className="flow-film-video"
              src={shouldLoad ? activeSrc : undefined}
              poster={activePoster}
              preload="metadata"
              playsInline
              muted={muted}
              loop
              onClick={togglePlay}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onLoadedMetadata={(e) => {
                const dur = e.currentTarget.duration;
                if (Number.isFinite(dur) && dur > 0) setDuration(dur);
              }}
              onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            />

            {muted && (
              <button
                type="button"
                className="flow-film-sound-nudge"
                onClick={toggleMute}
                aria-label={ar ? "تشغيل الصوت" : "Turn sound on"}
              >
                <Volume2 size={15} />
                <span>{ar ? "شغّل الصوت" : "Listen with sound"}</span>
              </button>
            )}

            {!playing && (
              <button
                type="button"
                className="flow-film-center-play"
                onClick={togglePlay}
                aria-label={ar ? "تشغيل الفيديو" : "Play video"}
              >
                <Play size={26} fill="currentColor" />
              </button>
            )}

            <div className="flow-film-controls" dir="ltr">
              <button
                type="button"
                className="flow-film-ctrl-btn"
                onClick={togglePlay}
                aria-label={playing ? (ar ? "إيقاف مؤقت" : "Pause") : ar ? "تشغيل" : "Play"}
              >
                {playing ? <Pause size={15} /> : <Play size={15} fill="currentColor" />}
              </button>
              <div
                className="flow-film-progress"
                role="slider"
                tabIndex={0}
                aria-label={ar ? "شريط تقدم الفيديو" : "Video progress"}
                aria-valuemin={0}
                aria-valuemax={Math.round(duration)}
                aria-valuenow={Math.round(currentTime)}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                  if (videoRef.current) {
                    videoRef.current.currentTime = ratio * duration;
                    videoRef.current.play().catch(() => {});
                  }
                }}
              >
                <span style={{ width: `${progressPct}%` }} />
              </div>
              <span className="flow-film-timer">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
              <button
                type="button"
                className="flow-film-ctrl-btn"
                onClick={toggleMute}
                aria-label={muted ? (ar ? "إلغاء الكتم" : "Unmute") : ar ? "كتم الصوت" : "Mute"}
              >
                {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
