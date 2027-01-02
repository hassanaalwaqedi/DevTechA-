"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { ARABIC_HERO_CONFIG, type ArabicHeroSceneConfig } from "@/lib/arabic-hero-config";

const LOOP_DURATION_S = 11.0;
const INITIAL_FINISHED_TIME_S = 8.5;
const WORD_FADE_S = 0.28;
const STRIKE_DUR_S = 0.28;
const LINE_REVEAL_S = 0.5;
const FADEOUT_START_S = 10.5;

const WAVE_BAR_COUNT = 17;
// Base peak amplitudes creating a symmetrical voice waveform profile
const WAVE_WEIGHTS = [
  0.26, 0.38, 0.52, 0.68, 0.84, 0.72, 0.94, 0.8, 1.0,
  0.8, 0.94, 0.72, 0.84, 0.68, 0.52, 0.38, 0.26,
] as const;

type StatusKey = "idle" | "speaking" | "release" | "ready";

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function easeOutCubic(v: number): number {
  const c = clamp01(v);
  return 1 - (1 - c) * (1 - c) * (1 - c);
}

function easeInOutCubic(v: number): number {
  const c = clamp01(v);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function playSoftKeyClick(ctx: AudioContext) {
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.032);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.045);
  } catch {
    // Silent fallback if Web Audio is unavailable.
  }
}

function playSoftResultTone(ctx: AudioContext) {
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(523.25, now);
    osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.14);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  } catch {
    // Silent fallback if Web Audio is unavailable.
  }
}

function renderResultLineContent(line: string) {
  // Keep Latin word "report" isolated in LTR order inside RTL Arabic result line.
  const parts = line.split(/(report)/g);
  if (parts.length === 1) return line;
  return parts.map((part, idx) =>
    part === "report" ? (
      <bdi key={idx} dir="ltr">
        {part}
      </bdi>
    ) : (
      <span key={idx}>{part}</span>
    )
  );
}

export function ArabicHeroScene({
  config = ARABIC_HERO_CONFIG,
}: {
  config?: ArabicHeroSceneConfig;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const spokenWrapRef = useRef<HTMLParagraphElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const strikeOverlayRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const strikeLineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const resultWrapRef = useRef<HTMLDivElement>(null);
  const resultLineRefs = useRef<(HTMLParagraphElement | null)[]>([]);
  const emptyCursorRef = useRef<HTMLSpanElement>(null);
  const capsuleBgRef = useRef<HTMLDivElement>(null);
  const waveBarRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const keyCtrlRef = useRef<HTMLSpanElement>(null);
  const keyWinRef = useRef<HTMLSpanElement>(null);
  const keyCtrlRoseRef = useRef<HTMLSpanElement>(null);
  const keyWinRoseRef = useRef<HTMLSpanElement>(null);
  const statusRefs = useRef<Record<StatusKey, HTMLSpanElement | null>>({
    idle: null,
    speaking: null,
    release: null,
    ready: null,
  });

  const [userPaused, setUserPaused] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);

  const timeRef = useRef<number>(INITIAL_FINISHED_TIME_S);
  const userPausedRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const globalPausedRef = useRef(false);
  const inViewRef = useRef(true);
  const tabHiddenRef = useRef(false);

  // Audio playback state refs (never allocated until user clicks sound button)
  const audioModeRef = useRef(false);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioStartPerfRef = useRef<number>(0);
  const resultTonePlayedRef = useRef(false);

  const applyFrame = useCallback(
    (t: number, isAudioMode: boolean) => {
      const cues = isAudioMode
        ? {
            keysPressAt: config.audioCues.keysPressAt,
            keysReleaseAt: config.audioCues.keysReleaseAt,
            strikeAt: config.audioCues.strikeAt,
            resultLinesAt: config.audioCues.resultLinesAt,
            fadeOutStart: config.audioCues.endAt - 0.45,
            loopEnd: config.audioCues.endAt,
          }
        : {
            keysPressAt: 1.0,
            keysReleaseAt: 5.7,
            strikeAt: 5.9,
            resultLinesAt: [6.5, 6.8, 7.2] as const,
            fadeOutStart: FADEOUT_START_S,
            loopEnd: LOOP_DURATION_S,
          };

      const fadeProgress =
        t >= cues.fadeOutStart
          ? clamp01((t - cues.fadeOutStart) / Math.max(0.1, cues.loopEnd - cues.fadeOutStart))
          : 0;
      const contentOpacity = 1 - easeInOutCubic(fadeProgress);

      // 1. Spoken container fade-out at loop end
      if (spokenWrapRef.current) {
        spokenWrapRef.current.style.opacity = String(contentOpacity);
      }

      // 2. Spoken words (fade + rise 8px over 0.28s) & rose strikethrough at strikeAt
      const strikeP = easeOutCubic((t - cues.strikeAt) / STRIKE_DUR_S);
      for (let i = 0; i < config.spokenWords.length; i++) {
        const w = config.spokenWords[i];
        const startAt = isAudioMode ? w.audioAt : w.silentAt;
        const p = easeOutCubic((t - startAt) / WORD_FADE_S);
        const el = wordRefs.current[i];
        if (el) {
          el.style.opacity = String(p);
          el.style.transform = `translate3d(0, ${(1 - p) * 8}px, 0)`;
        }
        if (w.struck) {
          const roseEl = strikeOverlayRefs.current[i];
          if (roseEl) roseEl.style.opacity = String(strikeP);
          const lineEl = strikeLineRefs.current[i];
          if (lineEl) {
            lineEl.style.opacity = String(strikeP > 0.01 ? 1 : 0);
            lineEl.style.transform = `scaleX(${strikeP})`;
          }
        }
      }

      // 3. Result lines (RTL clip-path reveal over 0.5s each) & blinking empty cursor
      if (resultWrapRef.current) {
        resultWrapRef.current.style.opacity = String(contentOpacity);
      }
      const firstLineAt = cues.resultLinesAt[0];
      for (let i = 0; i < config.resultLines.length; i++) {
        const lineEl = resultLineRefs.current[i];
        if (!lineEl) continue;
        const lineStart = cues.resultLinesAt[i];
        const p = easeOutCubic((t - lineStart) / LINE_REVEAL_S);
        const leftInset = ((1 - p) * 100).toFixed(2);
        lineEl.style.clipPath = `inset(0 0 0 ${leftInset}%)`;
        lineEl.style.opacity = String(p > 0.01 ? 1 : 0);
      }

      // Empty document blinking rose cursor visible before result lines start
      if (emptyCursorRef.current) {
        if (t < firstLineAt) {
          const blink = Math.floor(t * 2) % 2 === 0 ? 1 : 0.15;
          emptyCursorRef.current.style.opacity = String(blink);
        } else {
          emptyCursorRef.current.style.opacity = "0";
        }
      }

      // 4. Keys pressed (translateY(4px) + rose overlay) between keysPressAt and keysReleaseAt
      const keysDown = t >= cues.keysPressAt && t < cues.keysReleaseAt;
      const keyPressIn = easeOutCubic((t - cues.keysPressAt) / 0.18);
      const keyReleaseOut = easeOutCubic((t - cues.keysReleaseAt) / 0.18);
      const pressAmount =
        t < cues.keysPressAt
          ? 0
          : t < cues.keysReleaseAt
            ? keyPressIn
            : 1 - keyReleaseOut;
      const keyTransform = `translate3d(0, ${(pressAmount * 4).toFixed(2)}px, 0)`;
      if (keyCtrlRef.current) keyCtrlRef.current.style.transform = keyTransform;
      if (keyWinRef.current) keyWinRef.current.style.transform = keyTransform;
      if (keyCtrlRoseRef.current) keyCtrlRoseRef.current.style.opacity = String(pressAmount);
      if (keyWinRoseRef.current) keyWinRoseRef.current.style.opacity = String(pressAmount);

      // 5. Capsule widen (76px -> 196px via GPU clip-path inset 60px -> 0px) from keysPressAt to firstLineAt
      const capOpen =
        t < cues.keysPressAt
          ? 0
          : t < firstLineAt
            ? easeOutCubic((t - cues.keysPressAt) / 0.34)
            : 1 - easeInOutCubic((t - firstLineAt) / 0.34);
      const sideInset = ((1 - capOpen) * 60).toFixed(2);
      if (capsuleBgRef.current) {
        capsuleBgRef.current.style.clipPath = `inset(0 ${sideInset}px 0 ${sideInset}px round 999px)`;
      }

      // 6. Voice wave bars (GPU scaleY + opacity only)
      const waveActive = keysDown && t >= cues.keysPressAt + 0.1;
      for (let i = 0; i < WAVE_BAR_COUNT; i++) {
        const bar = waveBarRefs.current[i];
        if (!bar) continue;
        const distFromCenter = Math.abs(i - (WAVE_BAR_COUNT - 1) / 2);
        const outerFade = distFromCenter > 4 ? capOpen : 1;
        if (waveActive) {
          const osc1 = Math.sin(t * 10.5 + i * 0.85);
          const osc2 = Math.cos(t * 6.7 - i * 1.15);
          const level = 0.22 + WAVE_WEIGHTS[i] * (0.45 + 0.33 * (0.5 + 0.28 * osc1 + 0.22 * osc2));
          bar.style.transform = `scaleY(${level.toFixed(3)})`;
          bar.style.opacity = String((0.92 * outerFade).toFixed(3));
        } else {
          bar.style.transform = "scaleY(0.11)";
          bar.style.opacity = String((0.55 * outerFade).toFixed(3));
        }
      }

      // 7. Status cross-fade (no layout shift)
      const activeStatus: StatusKey =
        t < cues.keysPressAt
          ? "idle"
          : t < cues.keysReleaseAt
            ? "speaking"
            : t < firstLineAt
              ? "release"
              : "ready";
      (["idle", "speaking", "release", "ready"] as const).forEach((key) => {
        const el = statusRefs.current[key];
        if (!el) return;
        const isCurrent = key === activeStatus;
        el.style.opacity = isCurrent ? String(key === "ready" ? contentOpacity : 1) : "0";
      });
    },
    [config]
  );

  const stopAudioPlayback = useCallback(() => {
    audioModeRef.current = false;
    resultTonePlayedRef.current = false;
    if (audioElRef.current) {
      try {
        audioElRef.current.pause();
        audioElRef.current.currentTime = 0;
      } catch {
        // Ignore cleanup errors.
      }
    }
    setAudioPlaying(false);
  }, []);

  const handleToggleAudio = useCallback(() => {
    if (!config.audioUrl) return;
    if (audioModeRef.current) {
      stopAudioPlayback();
      return;
    }

    try {
      const AudioCtor =
        window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtor && !audioCtxRef.current) {
        audioCtxRef.current = new AudioCtor();
      }
      if (audioCtxRef.current?.state === "suspended") {
        void audioCtxRef.current.resume();
      }
      if (audioCtxRef.current) {
        playSoftKeyClick(audioCtxRef.current);
      }

      // Lazy-create audio element only after user click
      if (!audioElRef.current) {
        const audio = new Audio();
        audio.preload = "none";
        audio.src = config.audioUrl;
        audioElRef.current = audio;
      }
      const audio = audioElRef.current;
      audio.currentTime = 0;

      // Ensure playback resumes if user had paused the silent loop
      userPausedRef.current = false;
      setUserPaused(false);

      audioModeRef.current = true;
      resultTonePlayedRef.current = false;
      audioStartPerfRef.current = performance.now();
      timeRef.current = 0;
      applyFrame(0, true);
      setAudioPlaying(true);

      const onError = () => {
        stopAudioPlayback();
      };
      audio.addEventListener("error", onError, { once: true });

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          stopAudioPlayback();
        });
      }
    } catch {
      stopAudioPlayback();
    }
  }, [applyFrame, config.audioUrl, stopAudioPlayback]);

  const handleTogglePause = useCallback(() => {
    if (audioModeRef.current) {
      stopAudioPlayback();
    }
    setUserPaused((prev) => {
      const next = !prev;
      userPausedRef.current = next;
      return next;
    });
  }, [stopAudioPlayback]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPrefs = () => {
      reducedMotionRef.current = media.matches;
      globalPausedRef.current =
        document.querySelector<HTMLElement>(".flow-site")?.dataset.motionPaused === "true";
      if (reducedMotionRef.current) {
        timeRef.current = INITIAL_FINISHED_TIME_S;
        applyFrame(INITIAL_FINISHED_TIME_S, false);
      }
    };
    const onVisibility = () => {
      tabHiddenRef.current = document.hidden;
      if (document.hidden && audioModeRef.current) {
        stopAudioPlayback();
      }
    };

    syncPrefs();
    onVisibility();
    applyFrame(INITIAL_FINISHED_TIME_S, false);

    let observer: IntersectionObserver | null = null;
    if (rootRef.current && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) {
            inViewRef.current = entry.isIntersecting;
            if (!entry.isIntersecting && audioModeRef.current) {
              stopAudioPlayback();
            }
          }
        },
        { threshold: 0.05 }
      );
      observer.observe(rootRef.current);
    }

    media.addEventListener("change", syncPrefs);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("flow:motion", syncPrefs);

    let rafId = 0;
    let lastTs: number | null = null;

    const tick = (ts: number) => {
      if (lastTs === null) lastTs = ts;
      const dt = Math.min(0.1, Math.max(0, (ts - lastTs) / 1000));
      lastTs = ts;

      const blocked =
        tabHiddenRef.current ||
        !inViewRef.current ||
        globalPausedRef.current ||
        (!audioModeRef.current && (userPausedRef.current || reducedMotionRef.current));

      if (!blocked) {
        if (audioModeRef.current) {
          const audio = audioElRef.current;
          const elapsed =
            audio && !audio.ended && !audio.paused && audio.currentTime > 0
              ? audio.currentTime
              : (ts - audioStartPerfRef.current) / 1000;

          if (!resultTonePlayedRef.current && elapsed >= config.audioCues.resultLinesAt[0]) {
            resultTonePlayedRef.current = true;
            if (audioCtxRef.current) {
              playSoftResultTone(audioCtxRef.current);
            }
          }

          if (elapsed >= config.audioCues.endAt) {
            stopAudioPlayback();
            timeRef.current = 0;
            applyFrame(0, false);
          } else {
            applyFrame(elapsed, true);
          }
        } else {
          timeRef.current = (timeRef.current + dt) % LOOP_DURATION_S;
          applyFrame(timeRef.current, false);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
      media.removeEventListener("change", syncPrefs);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("flow:motion", syncPrefs);
      stopAudioPlayback();
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, [applyFrame, config.audioCues.endAt, config.audioCues.resultLinesAt, stopAudioPlayback]);

  return (
    <div ref={rootRef} className="flow-ar-scene" dir="rtl">
      <p className="flow-sr-only">{config.accessibleDescription}</p>

      <div className="flow-ar-scene-top">
        <span className="flow-ar-scene-label" aria-hidden="true">
          {config.spokenLabel}
        </span>

        <div className="flow-ar-scene-controls">
          {config.audioUrl ? (
            <button
              type="button"
              className="flow-ar-scene-btn flow-ar-scene-sound"
              onClick={handleToggleAudio}
              aria-pressed={audioPlaying}
            >
              {audioPlaying ? (
                <VolumeX size={16} aria-hidden="true" />
              ) : (
                <Volume2 size={16} aria-hidden="true" />
              )}
              <span>{audioPlaying ? "إيقاف الصوت" : "اسمعها بالصوت"}</span>
            </button>
          ) : null}

          <button
            type="button"
            className="flow-ar-scene-btn flow-ar-scene-pause"
            onClick={handleTogglePause}
            aria-pressed={userPaused}
            aria-label={userPaused ? "تشغيل الحركة" : "إيقاف الحركة"}
          >
            {userPaused ? (
              <Play size={15} aria-hidden="true" />
            ) : (
              <Pause size={15} aria-hidden="true" />
            )}
            <span className="flow-ar-scene-btn-text">{userPaused ? "تشغيل" : "إيقاف"}</span>
          </button>
        </div>
      </div>

      {/* Animated stage hidden from screen readers; fixed summary above describes the flow */}
      <div className="flow-ar-scene-stage" aria-hidden="true">
        <p ref={spokenWrapRef} className="flow-ar-spoken">
          {config.spokenWords.map((w, i) => (
            <span
              key={`${w.text}-${i}`}
              ref={(el) => {
                wordRefs.current[i] = el;
              }}
              className={`flow-ar-word${w.struck ? " is-struck-token" : ""}`}
            >
              {w.ltr ? <bdi dir="ltr">{w.text}</bdi> : w.text}
              {w.struck ? (
                <>
                  <span
                    ref={(el) => {
                      strikeOverlayRefs.current[i] = el;
                    }}
                    className="flow-ar-word-rose"
                  >
                    {w.text}
                  </span>
                  <span
                    ref={(el) => {
                      strikeLineRefs.current[i] = el;
                    }}
                    className="flow-ar-word-strike"
                  />
                </>
              ) : null}
            </span>
          ))}
        </p>

        <div className="flow-ar-doc-shell">
          <div className="flow-ar-doc">
            <div className="flow-ar-doc-bar">
              <span className="flow-ar-doc-title">
                {config.documentTitlePrefix} <bdi dir="ltr">{config.documentTitleApp}</bdi>
              </span>
              <span className="flow-ar-doc-controls" dir="ltr">
                <i className="is-close" />
                <i className="is-max" />
                <i className="is-min" />
              </span>
            </div>

            <div className="flow-ar-doc-body">
              <span ref={emptyCursorRef} className="flow-ar-doc-cursor" style={{ opacity: 0 }} />
              <div ref={resultWrapRef} className="flow-ar-result-lines">
                {config.resultLines.map((line, idx) => (
                  <p
                    key={line}
                    ref={(el) => {
                      resultLineRefs.current[idx] = el;
                    }}
                    className="flow-ar-result-line"
                  >
                    {renderResultLineContent(line)}
                  </p>
                ))}
              </div>
            </div>
          </div>

          <div className="flow-ar-capsule-wrap">
            <div ref={capsuleBgRef} className="flow-ar-capsule-pill">
              <div className="flow-ar-capsule-wave" dir="ltr">
                {WAVE_WEIGHTS.map((_, i) => (
                  <span
                    key={i}
                    ref={(el) => {
                      waveBarRefs.current[i] = el;
                    }}
                    className="flow-ar-wave-bar"
                    style={{
                      opacity: Math.abs(i - (WAVE_BAR_COUNT - 1) / 2) > 4 ? 0 : 0.55,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flow-ar-scene-footer">
          <div className="flow-ar-keys" dir="ltr">
            <span ref={keyCtrlRef} className="flow-ar-key">
              <span className="flow-ar-key-base">Ctrl</span>
              <span ref={keyCtrlRoseRef} className="flow-ar-key-rose" style={{ opacity: 0 }}>
                Ctrl
              </span>
            </span>
            <span ref={keyWinRef} className="flow-ar-key">
              <span className="flow-ar-key-base">Win</span>
              <span ref={keyWinRoseRef} className="flow-ar-key-rose" style={{ opacity: 0 }}>
                Win
              </span>
            </span>
          </div>

          <div className="flow-ar-status-stack">
            <span
              ref={(el) => {
                statusRefs.current.idle = el;
              }}
              className="flow-ar-status-item"
              style={{ opacity: 0 }}
            >
              اضغط مع الاستمرار وتكلم
            </span>
            <span
              ref={(el) => {
                statusRefs.current.speaking = el;
              }}
              className="flow-ar-status-item"
              style={{ opacity: 0 }}
            >
              تكلم بلهجتك
            </span>
            <span
              ref={(el) => {
                statusRefs.current.release = el;
              }}
              className="flow-ar-status-item"
              style={{ opacity: 0 }}
            >
              ارفع يدك
            </span>
            <span
              ref={(el) => {
                statusRefs.current.ready = el;
              }}
              className="flow-ar-status-item"
              style={{ opacity: 1 }}
            >
              النص جاهز
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
