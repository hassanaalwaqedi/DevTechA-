"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Pause, Play, Send } from "lucide-react";
import { HIRZEXA_BRAND } from "@/lib/brand";
import {
  ARABIC_NOTETAKER_HERO_CONFIG,
  type ArabicNotetakerHeroConfig,
} from "@/lib/arabic-notetaker-hero-config";

const CAPSULE_FULL_W = 244;
const CAPSULE_IDLE_W = 76;
const CAPSULE_LISTEN_W = 226;
const CAPSULE_SHARE_W = 168;
const CAPSULE_PICKER_W = 244;
const CAPSULE_SENT_W = 148;

const LINE_REVEAL_S = 0.55;
const SPOKEN_FADE_S = 0.34;
const HIGHLIGHT_FADE_S = 0.32;

const WAVE_BAR_COUNT = 15;
const WAVE_WEIGHTS = [
  0.28, 0.42, 0.62, 0.84, 0.72, 0.96, 0.82, 1.0,
  0.82, 0.96, 0.72, 0.84, 0.62, 0.42, 0.28,
] as const;

type StatusKey = "consent" | "listening" | "ended" | "ready" | "share" | "delivered";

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

function lerp(a: number, b: number, p: number): number {
  return a + (b - a) * clamp01(p);
}

function setOp(el: HTMLElement | null | undefined, v: number) {
  if (!el) return;
  const s = v <= 0.001 ? "0" : v >= 0.999 ? "1" : v.toFixed(3);
  if (el.style.opacity !== s) el.style.opacity = s;
}

function setTx(el: HTMLElement | null | undefined, s: string) {
  if (el && el.style.transform !== s) el.style.transform = s;
}

function setClip(el: HTMLElement | null | undefined, s: string) {
  if (el && el.style.clipPath !== s) el.style.clipPath = s;
}

function renderWithLtrToken(text: string, token?: string) {
  if (!token || !text.includes(token)) return text;
  const parts = text.split(new RegExp(`(${token})`, "g"));
  return parts.map((part, idx) =>
    part === token ? (
      <bdi key={idx} dir="ltr">
        {part}
      </bdi>
    ) : (
      <span key={idx}>{part}</span>
    )
  );
}

function formatTimer(baseMinutes: number, baseSeconds: number, elapsedWholeSeconds: number): string {
  const total = baseMinutes * 60 + baseSeconds + Math.max(0, elapsedWholeSeconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function ArabicNotetakerScene({
  config = ARABIC_NOTETAKER_HERO_CONFIG,
}: {
  config?: ArabicNotetakerHeroConfig;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  // Top label crossfade
  const labelMeetingRef = useRef<HTMLSpanElement>(null);
  const labelSlackRef = useRef<HTMLSpanElement>(null);

  // Conversation lines + key-phrase highlights
  const convWrapRef = useRef<HTMLDivElement>(null);
  const spokenRowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const highlightBgRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const highlightRoseRefs = useRef<(HTMLSpanElement | null)[]>([]);

  // Slack card + reply
  const slackWrapRef = useRef<HTMLDivElement>(null);
  const slackCardRef = useRef<HTMLDivElement>(null);
  const slackReplyRef = useRef<HTMLDivElement>(null);

  // Notes window rows
  const notesWrapRef = useRef<HTMLDivElement>(null);
  const noteRowRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Overlapping capsule layers
  const capsulePillRef = useRef<HTMLDivElement>(null);
  const waveLayerRef = useRef<HTMLDivElement>(null);
  const waveBarsWrapRef = useRef<HTMLDivElement>(null);
  const waveBarRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const timerRef = useRef<HTMLSpanElement>(null);
  const shareBtnLayerRef = useRef<HTMLDivElement>(null);
  const pickerLayerRef = useRef<HTMLDivElement>(null);
  const slackActiveBgRef = useRef<HTMLSpanElement>(null);
  const sentLayerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<HTMLDivElement>(null);

  // Footer status stack
  const statusRefs = useRef<Record<StatusKey, HTMLSpanElement | null>>({
    consent: null,
    listening: null,
    ended: null,
    ready: null,
    share: null,
    delivered: null,
  });

  const [userPaused, setUserPaused] = useState(false);

  const timeRef = useRef<number>(config.initialTimeS);
  const userPausedRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const globalPausedRef = useRef(false);
  const inViewRef = useRef(true);
  const tabHiddenRef = useRef(false);
  const lastTimerSecRef = useRef<number>(-1);

  const applyFrame = useCallback(
    (t: number) => {
      const c = config.cues;
      const loopDur = config.loopDurationS;

      // Global end-of-loop fade (20.0 -> 20.6s)
      const endFadeP =
        t >= c.fadeOutAt
          ? easeInOutCubic((t - c.fadeOutAt) / Math.max(0.1, loopDur - c.fadeOutAt))
          : 0;
      const contentOpacity = 1 - endFadeP;

      // 1. Top label crossfade (switches to Slack channel at 14.1s)
      const slackLabelP =
        t >= c.conversationFadeAt
          ? easeOutCubic((t - c.conversationFadeAt) / 0.3) * contentOpacity
          : 0;
      const meetingLabelP =
        t < c.conversationFadeAt
          ? 1
          : 1 - easeOutCubic((t - c.conversationFadeAt) / 0.25);

      setOp(labelMeetingRef.current, t >= c.fadeOutAt ? endFadeP : meetingLabelP);
      setOp(labelSlackRef.current, slackLabelP);

      // 2. Spoken conversation lines (appear at 0.9, 2.5, 4.1s; highlight at 6.2s; fade out at 14.1s)
      const convFadeOut =
        t >= c.conversationFadeAt
          ? 1 - easeInOutCubic((t - c.conversationFadeAt) / 0.3)
          : 1;
      setOp(convWrapRef.current, convFadeOut * contentOpacity);

      const highlightP =
        t >= c.highlightAt ? easeOutCubic((t - c.highlightAt) / HIGHLIGHT_FADE_S) : 0;

      for (let i = 0; i < config.spokenLines.length; i++) {
        const line = config.spokenLines[i];
        const rowEl = spokenRowRefs.current[i];
        const appearP = easeOutCubic((t - line.appearAt) / SPOKEN_FADE_S);
        setOp(rowEl, appearP);
        setTx(rowEl, appearP >= 0.999 ? "translate3d(0, 0px, 0)" : `translate3d(0, ${((1 - appearP) * 8).toFixed(2)}px, 0)`);
        setOp(highlightBgRefs.current[i], highlightP);
        setOp(highlightRoseRefs.current[i], highlightP);
      }

      // 3. Slack message card (14.4s rise) + reply (16.4s pop)
      const cardP = t >= c.slackCardAt ? easeOutCubic((t - c.slackCardAt) / 0.42) : 0;
      const replyP = t >= c.replyAt ? easeOutCubic((t - c.replyAt) / 0.34) : 0;
      setOp(slackWrapRef.current, contentOpacity);
      setOp(slackCardRef.current, cardP);
      setTx(slackCardRef.current, cardP >= 0.999 ? "translate3d(0, 0px, 0)" : `translate3d(0, ${((1 - cardP) * 14).toFixed(2)}px, 0)`);
      setOp(slackReplyRef.current, replyP);
      const rScale = lerp(0.92, 1, replyP);
      setTx(
        slackReplyRef.current,
        replyP >= 0.999
          ? "translate3d(0, 0px, 0) scale(1)"
          : `translate3d(0, ${((1 - replyP) * 6).toFixed(2)}px, 0) scale(${rScale.toFixed(3)})`
      );

      // 4. White notes window rows (RTL clip-path reveal over 0.55s at 6.8, 7.3, 7.8s)
      setOp(notesWrapRef.current, contentOpacity);
      for (let i = 0; i < config.noteRows.length; i++) {
        const row = config.noteRows[i];
        const el = noteRowRefs.current[i];
        if (!el) continue;
        const p = easeOutCubic((t - row.revealAt) / LINE_REVEAL_S);
        const clipVal = p >= 0.999 ? "inset(0 0 0 0%)" : `inset(0 0 0 ${((1 - p) * 100).toFixed(2)}%)`;
        setClip(el, clipVal);
        setOp(el, p > 0.01 ? 1 : 0);
      }

      // 5. Capsule width via GPU clip-path + click press scale
      let targetW = CAPSULE_IDLE_W;
      if (t < c.listenStart) {
        targetW = CAPSULE_IDLE_W;
      } else if (t < c.listenEnd) {
        targetW = lerp(
          CAPSULE_IDLE_W,
          CAPSULE_LISTEN_W,
          easeOutCubic((t - c.listenStart) / 0.34)
        );
      } else if (t < c.shareButtonAt) {
        targetW = lerp(
          CAPSULE_LISTEN_W,
          CAPSULE_IDLE_W,
          easeInOutCubic((t - c.listenEnd) / 0.34)
        );
      } else if (t < c.pickerAt) {
        targetW = lerp(
          CAPSULE_IDLE_W,
          CAPSULE_SHARE_W,
          easeOutCubic((t - c.shareButtonAt) / 0.32)
        );
      } else if (t < c.sentAt) {
        targetW = lerp(
          CAPSULE_SHARE_W,
          CAPSULE_PICKER_W,
          easeOutCubic((t - c.pickerAt) / 0.28)
        );
      } else if (t < c.fadeOutAt) {
        targetW = lerp(
          CAPSULE_PICKER_W,
          CAPSULE_SENT_W,
          easeInOutCubic((t - c.sentAt) / 0.3)
        );
      } else {
        targetW = lerp(CAPSULE_SENT_W, CAPSULE_IDLE_W, endFadeP);
      }

      // Click scale at 11.9s (scale 0.94) and subtle tap at 13.2s
      let capScale = 1;
      if (t >= c.shareClickAt - 0.04 && t <= c.shareClickAt + 0.18) {
        const d = Math.abs(t - (c.shareClickAt + 0.05)) / 0.11;
        capScale = lerp(0.94, 1, clamp01(d));
      } else if (t >= c.slackSelectAt - 0.03 && t <= c.slackSelectAt + 0.16) {
        const d = Math.abs(t - (c.slackSelectAt + 0.05)) / 0.1;
        capScale = lerp(0.97, 1, clamp01(d));
      }

      const sideInset = Math.max(0, (CAPSULE_FULL_W - targetW) / 2);
      setClip(
        capsulePillRef.current,
        `inset(0 ${sideInset.toFixed(2)}px 0 ${sideInset.toFixed(2)}px round 999px)`
      );
      setTx(capsulePillRef.current, capScale === 1 ? "scale(1)" : `scale(${capScale.toFixed(3)})`);

      // 6. Capsule inner states (GPU opacity only)
      const waveLayerOp =
        t < c.shareButtonAt
          ? 1
          : t >= c.fadeOutAt
            ? endFadeP
            : 1 - easeOutCubic((t - c.shareButtonAt) / 0.16);
      const timerOp =
        t >= c.listenStart + 0.16 && t < c.listenEnd
          ? easeOutCubic((t - (c.listenStart + 0.16)) / 0.22) *
            (1 - easeInOutCubic((t - (c.listenEnd - 0.18)) / 0.18))
          : 0;
      const shareBtnOp =
        t >= c.shareButtonAt + 0.08 && t < c.pickerAt
          ? easeOutCubic((t - (c.shareButtonAt + 0.08)) / 0.22) *
            (1 - easeOutCubic((t - (c.pickerAt - 0.1)) / 0.12))
          : 0;
      const pickerOp =
        t >= c.pickerAt + 0.08 && t < c.sentAt
          ? easeOutCubic((t - (c.pickerAt + 0.08)) / 0.22) *
            (1 - easeOutCubic((t - (c.sentAt - 0.1)) / 0.12))
          : 0;
      const sentOp =
        t >= c.sentAt + 0.08
          ? easeOutCubic((t - (c.sentAt + 0.08)) / 0.24) * contentOpacity
          : 0;

      setOp(waveLayerRef.current, waveLayerOp);
      if (timerRef.current) {
        setOp(timerRef.current, timerOp);
        if (timerOp > 0.001) {
          const secOffset = Math.max(0, Math.floor(t - c.listenStart));
          if (secOffset !== lastTimerSecRef.current) {
            lastTimerSecRef.current = secOffset;
            timerRef.current.textContent = formatTimer(
              config.timerStartMinutes,
              config.timerStartSeconds,
              secOffset
            );
          }
        }
      }
      setOp(shareBtnLayerRef.current, shareBtnOp);
      setOp(pickerLayerRef.current, pickerOp);
      setOp(
        slackActiveBgRef.current,
        t >= c.slackSelectAt ? easeOutCubic((t - c.slackSelectAt) / 0.2) : 0
      );
      setOp(sentLayerRef.current, sentOp);

      // 7. Voice wave bars (GPU scaleY + opacity only)
      const isListening = t >= c.listenStart + 0.1 && t < c.listenEnd;
      const wideP =
        t < c.listenStart
          ? 0
          : t < c.listenEnd
            ? easeOutCubic((t - c.listenStart) / 0.32)
            : 1 - easeInOutCubic((t - c.listenEnd) / 0.32);

      setTx(
        waveBarsWrapRef.current,
        wideP <= 0.001 ? "translate3d(0px, 0, 0)" : `translate3d(${(-wideP * 26).toFixed(2)}px, 0, 0)`
      );

      for (let i = 0; i < WAVE_BAR_COUNT; i++) {
        const bar = waveBarRefs.current[i];
        if (!bar) continue;
        const distFromCenter = Math.abs(i - (WAVE_BAR_COUNT - 1) / 2);
        const visibleMask = distFromCenter > 3.5 ? wideP : 1;
        if (isListening) {
          const osc1 = Math.sin(t * 10.2 + i * 0.88);
          const osc2 = Math.cos(t * 6.5 - i * 1.18);
          const level =
            0.22 + WAVE_WEIGHTS[i] * (0.44 + 0.34 * (0.5 + 0.28 * osc1 + 0.22 * osc2));
          setTx(bar, `scaleY(${level.toFixed(3)})`);
          setOp(bar, 0.94 * visibleMask);
        } else {
          setTx(bar, "scaleY(0.11)");
          setOp(bar, 0.55 * visibleMask);
        }
      }

      // 8. Pointer animation (enters 10.9s -> clicks Share 11.9s -> moves to Slack 13.2s -> fades 13.8s)
      // Coordinates are anchored in the 244x46 capsule frame (dir="ltr") so it never shifts at 360px..1920px.
      // Slack is the rightmost pill (x ≈ 162..238); pointer tip rests at (204, 37) below the word "Slack".
      if (pointerRef.current) {
        let pOp = 0;
        let px = 78;
        let py = 62;
        let pScale = 1;

        if (t >= c.pointerEnterAt && t < c.sentAt + 0.32) {
          if (t < c.shareClickAt - 0.15) {
            const p = easeInOutCubic((t - c.pointerEnterAt) / (c.shareClickAt - 0.15 - c.pointerEnterAt));
            pOp = easeOutCubic((t - c.pointerEnterAt) / 0.24);
            px = lerp(78, 108, p);
            py = lerp(62, 35, p);
          } else if (t < c.pickerAt + 0.08) {
            pOp = 1;
            px = 108;
            py = 35;
            if (t >= c.shareClickAt - 0.04 && t <= c.shareClickAt + 0.18) {
              const d = Math.abs(t - (c.shareClickAt + 0.05)) / 0.11;
              pScale = lerp(0.88, 1, clamp01(d));
            }
          } else if (t < c.slackSelectAt - 0.12) {
            const moveDur = Math.max(0.15, c.slackSelectAt - 0.12 - (c.pickerAt + 0.08));
            const p = easeInOutCubic((t - (c.pickerAt + 0.08)) / moveDur);
            pOp = 1;
            px = lerp(108, 206, p);
            py = lerp(35, 37, p);
          } else if (t < c.sentAt) {
            pOp = 1;
            px = 206;
            py = 37;
            if (t >= c.slackSelectAt - 0.03 && t <= c.slackSelectAt + 0.16) {
              const d = Math.abs(t - (c.slackSelectAt + 0.05)) / 0.1;
              pScale = lerp(0.88, 1, clamp01(d));
            }
          } else {
            pOp = 1 - easeOutCubic((t - c.sentAt) / 0.28);
            px = 206;
            py = 37;
          }
        }

        setOp(pointerRef.current, pOp);
        if (pOp > 0.001) {
          setTx(
            pointerRef.current,
            `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) scale(${pScale.toFixed(3)})`
          );
        }
      }

      // 9. Footer status text crossfade (no layout shift)
      const firstNoteAt = config.noteRows[0]?.revealAt ?? 6.8;
      const activeStatus: StatusKey =
        t < c.listenStart
          ? "consent"
          : t < c.listenEnd
            ? "listening"
            : t < firstNoteAt
              ? "ended"
              : t < c.shareButtonAt
                ? "ready"
                : t < c.slackCardAt
                  ? "share"
                  : "delivered";

      (["consent", "listening", "ended", "ready", "share", "delivered"] as const).forEach(
        (key) => {
          const el = statusRefs.current[key];
          if (!el) return;
          if (key === activeStatus) {
            setOp(el, key === "delivered" ? contentOpacity : 1);
          } else if (key === "consent" && t >= c.fadeOutAt) {
            setOp(el, endFadeP);
          } else {
            setOp(el, 0);
          }
        }
      );
    },
    [config]
  );

  const handleTogglePause = useCallback(() => {
    setUserPaused((prev) => {
      const next = !prev;
      userPausedRef.current = next;
      return next;
    });
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPrefs = () => {
      reducedMotionRef.current = media.matches;
      globalPausedRef.current =
        document.querySelector<HTMLElement>(".flow-site")?.dataset.motionPaused === "true";
      if (reducedMotionRef.current) {
        timeRef.current = config.initialTimeS;
        applyFrame(config.initialTimeS);
      }
    };
    const onVisibility = () => {
      tabHiddenRef.current = document.hidden;
    };

    syncPrefs();
    onVisibility();
    applyFrame(config.initialTimeS);

    let observer: IntersectionObserver | null = null;
    if (rootRef.current && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) inViewRef.current = entry.isIntersecting;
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
        userPausedRef.current ||
        reducedMotionRef.current;

      if (!blocked) {
        timeRef.current = (timeRef.current + dt) % config.loopDurationS;
        applyFrame(timeRef.current);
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
    };
  }, [applyFrame, config.initialTimeS, config.loopDurationS]);

  return (
    <div ref={rootRef} className="flow-ar-scene flow-ar-note-scene" dir="rtl">
      <p className="flow-sr-only">{config.accessibleDescription}</p>

      <div className="flow-ar-scene-top">
        <span className="flow-ar-note-top-label-stack" aria-hidden="true">
          <span
            ref={labelMeetingRef}
            className="flow-ar-scene-label flow-ar-note-top-label"
            style={{ opacity: 1 }}
          >
            {config.topLabelMeeting}
          </span>
          <span
            ref={labelSlackRef}
            className="flow-ar-scene-label flow-ar-note-top-label"
            style={{ opacity: 0 }}
          >
            {renderWithLtrToken(config.topLabelSlack, "Slack")}
          </span>
        </span>

        <div className="flow-ar-scene-controls">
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
        {/* Top reserved slot: both conversation lines AND Slack message card occupy grid-area 1/1 so nothing jumps */}
        <div className="flow-ar-note-top-slot">
          <div ref={convWrapRef} className="flow-ar-note-conv">
            {config.spokenLines.map((line, i) => (
              <div
                key={line.id}
                ref={(el) => {
                  spokenRowRefs.current[i] = el;
                }}
                className="flow-ar-note-spoken-row"
              >
                <span className={`flow-ar-note-speaker${line.isSelf ? " is-self" : ""}`}>
                  {line.speaker}
                </span>
                <p className="flow-ar-note-utterance">
                  <span>{line.prefix} </span>
                  <span className="flow-ar-note-phrase">
                    <span
                      ref={(el) => {
                        highlightBgRefs.current[i] = el;
                      }}
                      className="flow-ar-note-phrase-bg"
                    />
                    <span className="flow-ar-note-phrase-base">
                      {renderWithLtrToken(line.highlight, line.ltrToken)}
                    </span>
                    <span
                      ref={(el) => {
                        highlightRoseRefs.current[i] = el;
                      }}
                      className="flow-ar-note-phrase-rose"
                    >
                      {renderWithLtrToken(line.highlight, line.ltrToken)}
                    </span>
                  </span>
                </p>
              </div>
            ))}
          </div>

          <div ref={slackWrapRef} className="flow-ar-note-slack-layer">
            <div ref={slackCardRef} className="flow-ar-note-slack-card" style={{ opacity: 0 }}>
              <div className="flow-ar-note-slack-icon">
                <Image
                  src={HIRZEXA_BRAND.mark}
                  alt=""
                  width={30}
                  height={30}
                  unoptimized
                />
              </div>
              <div className="flow-ar-note-slack-body">
                <p className="flow-ar-note-slack-title">{config.slackCard.title}</p>
                <p className="flow-ar-note-slack-line">
                  <span className="is-key">{config.slackCard.decisionLabel}</span>{" "}
                  {config.slackCard.decisionText}
                </p>
                <p className="flow-ar-note-slack-line">
                  <span className="is-key">{config.slackCard.taskLabel}</span>{" "}
                  {renderWithLtrToken(config.slackCard.taskText, config.slackCard.taskLtrToken)}
                </p>
              </div>
            </div>

            <div className="flow-ar-note-reply-row">
              <div ref={slackReplyRef} className="flow-ar-note-reply-pill" style={{ opacity: 0 }}>
                {config.slackCard.replyText}
              </div>
            </div>
          </div>
        </div>

        {/* Middle white notes window + overlapping black capsule */}
        <div className="flow-ar-doc-shell flow-ar-note-doc-shell">
          <div className="flow-ar-doc">
            <div className="flow-ar-doc-bar">
              <span className="flow-ar-doc-title flow-ar-note-doc-title">
                {config.notesWindowTitle}
              </span>
              <span className="flow-ar-note-doc-tag">{config.notesWindowTag}</span>
            </div>

            <div className="flow-ar-note-doc-body">
              <div ref={notesWrapRef} className="flow-ar-note-rows">
                {config.noteRows.map((row, idx) => (
                  <div
                    key={row.id}
                    ref={(el) => {
                      noteRowRefs.current[idx] = el;
                    }}
                    className="flow-ar-note-row"
                  >
                    <span className="flow-ar-note-row-label">{row.label}</span>
                    <p className="flow-ar-note-row-text">
                      {renderWithLtrToken(row.text, row.ltrToken)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Overlapping black capsule (fixed 244px box clipped via GPU clip-path) */}
          <div className="flow-ar-note-capsule-wrap" dir="ltr">
            <div ref={capsulePillRef} className="flow-ar-note-capsule-pill">
              {/* Layer 1: Waveform + live timer */}
              <div ref={waveLayerRef} className="flow-ar-note-cap-layer flow-ar-note-cap-wave">
                <div ref={waveBarsWrapRef} className="flow-ar-note-wave-bars">
                  {WAVE_WEIGHTS.map((_, i) => (
                    <span
                      key={i}
                      ref={(el) => {
                        waveBarRefs.current[i] = el;
                      }}
                      className="flow-ar-wave-bar"
                      style={{
                        opacity: Math.abs(i - (WAVE_BAR_COUNT - 1) / 2) > 3.5 ? 0 : 0.55,
                      }}
                    />
                  ))}
                </div>
                <span
                  ref={timerRef}
                  className="flow-ar-note-timer"
                  style={{ opacity: 0 }}
                >
                  {formatTimer(config.timerStartMinutes, config.timerStartSeconds, 0)}
                </span>
              </div>

              {/* Layer 2: Share summary button */}
              <div
                ref={shareBtnLayerRef}
                className="flow-ar-note-cap-layer flow-ar-note-cap-share"
                dir="rtl"
                style={{ opacity: 0 }}
              >
                <Send size={13} strokeWidth={2.2} aria-hidden="true" />
                <span>{config.shareButtonLabel}</span>
              </div>

              {/* Layer 3: Plain-text sharing options (Slack, Notion, Jira — NO company logos) */}
              <div
                ref={pickerLayerRef}
                className="flow-ar-note-cap-layer flow-ar-note-cap-picker"
                dir="rtl"
                style={{ opacity: 0 }}
              >
                {config.shareOptions.map((opt) => (
                  <span key={opt.id} className="flow-ar-note-cap-opt">
                    {opt.selected ? (
                      <span
                        ref={slackActiveBgRef}
                        className="flow-ar-note-cap-opt-active"
                        style={{ opacity: 0 }}
                      />
                    ) : null}
                    <span className="flow-ar-note-cap-opt-label" dir="ltr">
                      {opt.label}
                    </span>
                  </span>
                ))}
              </div>

              {/* Layer 4: Sent confirmation */}
              <div
                ref={sentLayerRef}
                className="flow-ar-note-cap-layer flow-ar-note-cap-sent"
                dir="rtl"
                style={{ opacity: 0 }}
              >
                <Check size={14} strokeWidth={2.4} aria-hidden="true" />
                <span>{config.sentLabel}</span>
              </div>
            </div>

            {/* Animated pointer cursor (GPU transform + opacity only) */}
            <div
              ref={pointerRef}
              className="flow-ar-note-pointer"
              style={{ opacity: 0 }}
            >
              <svg
                width="20"
                height="24"
                viewBox="0 0 20 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M2.5 2L17.2 12.6L10.4 13.7L13.5 20.5L10.7 21.8L7.6 15.1L2.5 19.3V2Z"
                  fill="#ffffff"
                  stroke="#18181b"
                  strokeWidth="1.75"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Bottom footer: 3 round initials + caption + crossfading status */}
        <div className="flow-ar-scene-footer flow-ar-note-footer">
          <div className="flow-ar-note-people">
            <div className="flow-ar-note-avatars">
              {config.participants.map((p) => (
                <span key={p.initial} className={`flow-ar-note-avatar is-${p.tone}`}>
                  {p.initial}
                </span>
              ))}
            </div>
            <span className="flow-ar-note-people-text">{config.participantsCaption}</span>
          </div>

          <div className="flow-ar-status-stack">
            <span
              ref={(el) => {
                statusRefs.current.consent = el;
              }}
              className="flow-ar-status-item"
              style={{ opacity: 0 }}
            >
              {config.statuses.consent}
            </span>
            <span
              ref={(el) => {
                statusRefs.current.listening = el;
              }}
              className="flow-ar-status-item"
              style={{ opacity: 0 }}
            >
              {renderWithLtrToken(config.statuses.listening, "Flow")}
            </span>
            <span
              ref={(el) => {
                statusRefs.current.ended = el;
              }}
              className="flow-ar-status-item"
              style={{ opacity: 0 }}
            >
              {config.statuses.ended}
            </span>
            <span
              ref={(el) => {
                statusRefs.current.ready = el;
              }}
              className="flow-ar-status-item"
              style={{ opacity: 1 }}
            >
              {config.statuses.ready}
            </span>
            <span
              ref={(el) => {
                statusRefs.current.share = el;
              }}
              className="flow-ar-status-item"
              style={{ opacity: 0 }}
            >
              {config.statuses.share}
            </span>
            <span
              ref={(el) => {
                statusRefs.current.delivered = el;
              }}
              className="flow-ar-status-item"
              style={{ opacity: 0 }}
            >
              {config.statuses.delivered}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
