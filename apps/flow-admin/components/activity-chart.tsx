"use client";

import { useState } from "react";
import type { FlowUsageDailyPoint } from "@/lib/integration/types";
import { usePortal } from "./context";
import { formatDurationMinutes, formatNumber } from "./format";

export function ActivityChart({
  series,
  mode = "all",
  compact = false,
}: {
  series: FlowUsageDailyPoint[];
  mode?: "all" | "dictation" | "meetings";
  compact?: boolean;
}) {
  const { t, locale } = usePortal();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const points = series.slice(-30);
  const values = points.map((p) => {
    if (mode === "meetings") return p.meetingMinutes;
    if (mode === "dictation") return p.words;
    return p.words;
  });
  const maxVal = Math.max(1, ...values);
  const maxMeetMin = Math.max(1, ...points.map((p) => p.meetingMinutes));
  const hasAnyActivity = points.some(
    (p) => p.words > 0 || p.sessions > 0 || p.meetings > 0 || p.meetingMinutes > 0,
  );

  if (!points.length || !hasAnyActivity) {
    return (
      <div className="activity-chart-wrap">
        <div
          style={{
            padding: compact ? "28px 16px" : "44px 16px",
            textAlign: "center",
            borderRadius: 8,
            background: "var(--subtle)",
            border: "1px dashed var(--line)",
            color: "var(--muted)",
            fontSize: "0.82rem",
          }}
        >
          {t(
            "No team dictation or meeting activity recorded in this period yet.",
            "لم يُسجّل نشاط إملاء أو اجتماعات للفريق في هذه الفترة بعد.",
          )}
        </div>
      </div>
    );
  }

  const width = 640;
  const height = compact ? 140 : 184;
  const padTop = 10;
  const padBottom = 24;
  const plotH = height - padTop - padBottom;
  const step = width / points.length;
  const barWidth = Math.max(4, Math.min(18, step * 0.56));

  const formatAxisDate = (isoDate: string) => {
    try {
      const d = new Date(`${isoDate}T00:00:00Z`);
      return new Intl.DateTimeFormat(locale, {
        month: "short",
        day: "numeric",
      }).format(d);
    } catch {
      return isoDate.slice(5);
    }
  };

  const activePoint =
    hoveredIdx !== null && points[hoveredIdx] ? points[hoveredIdx] : null;
  const labelInterval = Math.max(1, Math.ceil(points.length / 6));

  return (
    <div className="activity-chart-wrap">
      <div className="chart-legend">
        <div className="chart-legend-items">
          {mode !== "meetings" ? (
            <span className="chart-legend-dot">
              {t("Dictated words", "الكلمات المُملاة")}
            </span>
          ) : null}
          {mode !== "dictation" ? (
            <span className="chart-legend-dot is-meetings">
              {t("Meeting minutes", "دقائق الاجتماعات")}
            </span>
          ) : null}
        </div>
        <div style={{ fontVariantNumeric: "tabular-nums" }}>
          {activePoint ? (
            <>
              <strong>{formatAxisDate(activePoint.dateUtc)}</strong>
              {" · "}
              {formatNumber(activePoint.words, locale)} {t("words", "كلمة")}
              {" · "}
              {formatNumber(activePoint.meetings, locale)}{" "}
              {t("meetings", "اجتماع")} (
              {formatDurationMinutes(activePoint.meetingMinutes, locale, t)})
            </>
          ) : (
            t("Hover any bar for daily totals", "مرّر على أي عمود لعرض تفاصيل اليوم")
          )}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className={`activity-svg${compact ? " is-compact" : ""}`}
        role="img"
        aria-label={t("Daily team activity chart", "مخطط نشاط الفريق اليومي")}
        onMouseLeave={() => setHoveredIdx(null)}
      >
        {[0, 0.5, 1].map((ratio) => {
          const y = padTop + plotH * (1 - ratio);
          return (
            <line
              key={ratio}
              x1={0}
              x2={width}
              y1={y}
              y2={y}
              className="activity-grid-line"
            />
          );
        })}

        {points.map((point, idx) => {
          const xCenter = idx * step + step / 2;
          const showWords = mode !== "meetings";
          const showMeetings = mode !== "dictation";

          const wordsH = showWords
            ? point.words > 0
              ? Math.max(3, (point.words / maxVal) * plotH)
              : 0
            : 0;
          const meetH = showMeetings
            ? point.meetingMinutes > 0
              ? Math.max(
                  3,
                  (point.meetingMinutes / (mode === "meetings" ? maxVal : maxMeetMin)) *
                    (mode === "meetings" ? plotH : plotH * 0.72),
                )
              : 0
            : 0;

          const wordsX =
            showWords && showMeetings
              ? xCenter - barWidth * 0.55
              : xCenter - barWidth / 2;
          const meetX =
            showWords && showMeetings
              ? xCenter + barWidth * 0.05
              : xCenter - barWidth / 2;
          const wSingle = showWords && showMeetings ? Math.max(3, barWidth * 0.52) : barWidth;

          return (
            <g
              key={point.dateUtc}
              className="activity-bar-group"
              onMouseEnter={() => setHoveredIdx(idx)}
            >
              <rect
                x={idx * step}
                y={padTop}
                width={step}
                height={plotH}
                fill="transparent"
              />
              {wordsH > 0 ? (
                <rect
                  x={wordsX}
                  y={padTop + plotH - wordsH}
                  width={wSingle}
                  height={wordsH}
                  rx={2.5}
                  className="activity-bar-words"
                >
                  <title>
                    {`${point.dateUtc}: ${formatNumber(point.words, locale)} ${t("words", "كلمة")} · ${formatNumber(point.sessions, locale)} ${t("sessions", "جلسة")}`}
                  </title>
                </rect>
              ) : null}
              {meetH > 0 ? (
                <rect
                  x={meetX}
                  y={padTop + plotH - meetH}
                  width={wSingle}
                  height={meetH}
                  rx={2.5}
                  className="activity-bar-meetings"
                >
                  <title>
                    {`${point.dateUtc}: ${formatNumber(point.meetings, locale)} ${t("meetings", "اجتماع")} (${formatDurationMinutes(point.meetingMinutes, locale, t)})`}
                  </title>
                </rect>
              ) : null}
              {idx % labelInterval === 0 || idx === points.length - 1 ? (
                <text
                  x={xCenter}
                  y={height - 5}
                  textAnchor="middle"
                  className="activity-axis-text"
                >
                  {formatAxisDate(point.dateUtc)}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
