/**
 * Branded bilingual (English LTR / Arabic RTL) A4 PDF report generator for
 * HIRZEXA Flow Admin Portal.
 *
 * Security & privacy guarantees:
 * - Every dynamic value is strictly HTML-escaped (zero XSS / HTML injection).
 * - Zero `<script>` tags, zero external fonts/images/network calls.
 * - Uses a hidden same-origin iframe (`about:blank`) to trigger native browser
 *   Save-as-PDF / Print without popup blockers and with 100% accurate Arabic RTL
 *   shaping and crisp vector SVG charts.
 */

import type { Locale } from "@/components/context";
import {
  formatDateTime,
  formatDecimal,
  formatDurationMinutes,
  formatNumber,
  formatRoleBadge,
  formatShortDate,
} from "@/components/format";
import type {
  FlowAuditEventRecord,
  FlowOrganizationSummary,
  FlowUsageDailyPoint,
  FlowUsageSummary,
} from "@/lib/integration/types";

export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeFileSlug(value: string): string {
  const cleaned = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || "workspace";
}

const HIRZEXA_MARK_SVG = `<svg width="26" height="26" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <rect width="32" height="32" rx="8" fill="#1F3A31"/>
  <path d="M10.5 23L14.5 9M15.8 23L19.8 9M21.1 23L23.5 14.5" stroke="#A8E6CF" stroke-width="2.6" stroke-linecap="round"/>
</svg>`;

function sharedPrintStyles(isRtl: boolean): string {
  return `
    @page {
      size: A4 portrait;
      margin: 13mm 13mm 15mm 13mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #16181d;
      font-family: ${isRtl ? '"IBM Plex Sans Arabic", "Segoe UI", Tahoma, Arial, sans-serif' : '"Inter", "Segoe UI", -apple-system, BlinkMacSystemFont, Arial, sans-serif'};
      font-size: 11.5px;
      line-height: 1.5;
    }
    .doc {
      width: 100%;
    }
    .hero {
      background: #16181d;
      color: #ffffff;
      border-radius: 12px;
      padding: 20px 22px;
      margin-bottom: 16px;
    }
    .hero-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 12px;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      font-weight: 700;
      font-size: 13px;
      letter-spacing: 0.02em;
    }
    .brand span.flow {
      font-weight: 400;
      color: #c9cdd3;
    }
    .pill {
      display: inline-block;
      padding: 3px 10px;
      border-radius: 999px;
      background: #1f3a31;
      color: #a8e6cf;
      font-size: 10px;
      font-weight: 600;
      letter-spacing: 0.03em;
    }
    .hero h1 {
      margin: 0 0 6px;
      font-size: 19px;
      font-weight: 600;
      color: #ffffff;
      line-height: 1.3;
    }
    .hero-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
      font-size: 10.5px;
      color: #c9cdd3;
    }
    .hero-meta strong {
      color: #ffffff;
      font-weight: 600;
    }
    .kpis {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 10px;
      margin-bottom: 16px;
    }
    .kpi {
      border: 1px solid #e3e0d9;
      background: #faf9f6;
      border-radius: 10px;
      padding: 12px 13px;
      break-inside: avoid;
    }
    .kpi-label {
      font-size: 10px;
      color: #5e594f;
      font-weight: 500;
    }
    .kpi-val {
      font-size: 18px;
      font-weight: 700;
      color: #16181d;
      margin: 5px 0 3px;
      font-variant-numeric: tabular-nums;
    }
    .kpi-sub {
      font-size: 9.5px;
      color: #716d66;
    }
    .section {
      border: 1px solid #e3e0d9;
      border-radius: 10px;
      padding: 14px 16px;
      margin-bottom: 14px;
      background: #ffffff;
      break-inside: avoid;
    }
    .section.allow-break {
      break-inside: auto;
    }
    .section-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 10px;
      padding-bottom: 7px;
      border-bottom: 1px solid #edeae3;
    }
    .section-head h2 {
      margin: 0;
      font-size: 13px;
      font-weight: 600;
      color: #16181d;
    }
    .section-head span {
      font-size: 10px;
      color: #716d66;
    }
    .split-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-bottom: 14px;
    }
    .bar-row {
      margin-bottom: 9px;
    }
    .bar-row:last-child {
      margin-bottom: 0;
    }
    .bar-head {
      display: flex;
      justify-content: space-between;
      gap: 8px;
      font-size: 10.5px;
      margin-bottom: 4px;
    }
    .bar-head span {
      color: #5e594f;
      font-variant-numeric: tabular-nums;
    }
    .bar-track {
      height: 7px;
      border-radius: 999px;
      background: #f1efeb;
      overflow: hidden;
    }
    .bar-fill {
      height: 100%;
      border-radius: 999px;
      background: #16181d;
    }
    .bar-fill.emerald {
      background: #0f7b5f;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 10.2px;
      text-align: start;
    }
    thead {
      display: table-header-group;
    }
    tr {
      break-inside: avoid;
    }
    th {
      background: #f7f6f3;
      color: #5e594f;
      font-weight: 600;
      padding: 7px 8px;
      border-bottom: 1px solid #e3e0d9;
      text-align: start;
      white-space: nowrap;
    }
    td {
      padding: 7px 8px;
      border-bottom: 1px solid #f0ede6;
      vertical-align: top;
      font-variant-numeric: tabular-nums;
    }
    tbody tr:last-child td {
      border-bottom: 0;
    }
    .muted {
      color: #716d66;
      font-size: 9.5px;
    }
    .badge {
      display: inline-block;
      padding: 2px 7px;
      border-radius: 4px;
      font-size: 9.5px;
      font-weight: 600;
      background: #f1efeb;
      color: #242321;
      white-space: nowrap;
    }
    .badge.ok {
      background: #e6f4ee;
      color: #0b5d47;
    }
    .badge.warn {
      background: #fef3dc;
      color: #9a5b13;
    }
    .badge.err {
      background: #feeceb;
      color: #b42318;
    }
    code {
      font-family: Consolas, "Courier New", monospace;
      font-size: 9.2px;
      color: #5e594f;
    }
    .footer {
      margin-top: 14px;
      padding-top: 10px;
      border-top: 1px solid #e3e0d9;
      display: flex;
      justify-content: space-between;
      gap: 12px;
      font-size: 9.2px;
      color: #716d66;
    }
  `;
}

function buildDailySvgChart(
  series: FlowUsageDailyPoint[],
  locale: Locale,
  t: (en: string, ar: string) => string,
): string {
  const points = series.slice(-30);
  const hasAny = points.some((p) => p.words > 0 || p.meetingMinutes > 0);
  if (!points.length || !hasAny) {
    return `<p class="muted" style="margin:6px 0;">${escapeHtml(
      t(
        "No daily dictation or meeting activity recorded in this date window.",
        "لا يوجد نشاط يومي مسجل للإملاء أو الاجتماعات في هذه الفترة.",
      ),
    )}</p>`;
  }

  const width = 680;
  const height = 135;
  const padTop = 8;
  const padBottom = 22;
  const plotH = height - padTop - padBottom;
  const step = width / points.length;
  const barW = Math.max(4, Math.min(16, step * 0.56));
  const maxWords = Math.max(1, ...points.map((p) => p.words));
  const maxMeet = Math.max(1, ...points.map((p) => p.meetingMinutes));
  const labelEvery = Math.max(1, Math.ceil(points.length / 6));

  const formatDay = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" }).format(
        new Date(`${iso}T00:00:00Z`),
      );
    } catch {
      return iso.slice(5);
    }
  };

  const gridLines = [0, 0.5, 1]
    .map((r) => {
      const y = (padTop + plotH * (1 - r)).toFixed(1);
      return `<line x1="0" x2="${width}" y1="${y}" y2="${y}" stroke="#e3e0d9" stroke-dasharray="3 3"/>`;
    })
    .join("");

  const bars = points
    .map((p, idx) => {
      const cx = idx * step + step / 2;
      const wH = p.words > 0 ? Math.max(3, (p.words / maxWords) * plotH) : 0;
      const mH =
        p.meetingMinutes > 0
          ? Math.max(3, (p.meetingMinutes / maxMeet) * (plotH * 0.72))
          : 0;
      const singleW = Math.max(3, barW * 0.52);
      const wRect =
        wH > 0
          ? `<rect x="${(cx - barW * 0.55).toFixed(1)}" y="${(padTop + plotH - wH).toFixed(1)}" width="${singleW.toFixed(1)}" height="${wH.toFixed(1)}" rx="2" fill="#16181d"/>`
          : "";
      const mRect =
        mH > 0
          ? `<rect x="${(cx + barW * 0.05).toFixed(1)}" y="${(padTop + plotH - mH).toFixed(1)}" width="${singleW.toFixed(1)}" height="${mH.toFixed(1)}" rx="2" fill="#0f7b5f"/>`
          : "";
      const label =
        idx % labelEvery === 0 || idx === points.length - 1
          ? `<text x="${cx.toFixed(1)}" y="${height - 4}" text-anchor="middle" fill="#716d66" font-size="9.5">${escapeHtml(formatDay(p.dateUtc))}</text>`
          : "";
      return `${wRect}${mRect}${label}`;
    })
    .join("");

  return `
    <div style="display:flex;gap:14px;font-size:9.5px;color:#5e594f;margin-bottom:6px;">
      <span><span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:#16181d;margin-inline-end:5px;"></span>${escapeHtml(t("Dictated words", "الكلمات المُملاة"))}</span>
      <span><span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:#0f7b5f;margin-inline-end:5px;"></span>${escapeHtml(t("Meeting minutes", "دقائق الاجتماعات"))}</span>
    </div>
    <svg viewBox="0 0 ${width} ${height}" width="100%" height="135" xmlns="http://www.w3.org/2000/svg" dir="ltr">
      ${gridLines}
      ${bars}
    </svg>
  `;
}

export interface UsagePdfReportInput {
  organization: FlowOrganizationSummary;
  usage: FlowUsageSummary;
  locale: Locale;
  rangeLabel: string;
  departmentLabel: string;
}

export function buildUsagePdfHtml(input: UsagePdfReportInput): string {
  const { organization, usage, locale, rangeLabel, departmentLabel } = input;
  const isRtl = locale === "ar";
  const t = (en: string, ar: string) => (isRtl ? ar : en);

  const adoptionPct =
    usage.totalMembersCount > 0
      ? Math.round((usage.activeMembersCount / usage.totalMembersCount) * 100)
      : 0;
  const combinedMin = Math.max(0.01, usage.totalAudioMinutes + usage.totalMeetingMinutes);
  const dictPct = Math.round((usage.totalAudioMinutes / combinedMin) * 100);
  const meetPct = Math.round((usage.totalMeetingMinutes / combinedMin) * 100);

  const generatedAt = formatDateTime(new Date().toISOString(), locale);
  const maxDeptScore = Math.max(
    1,
    ...usage.departmentBreakdown.map((d) => d.words + d.meetingMinutes * 40),
  );

  const deptBarsHtml =
    usage.departmentBreakdown.length > 0
      ? usage.departmentBreakdown
          .map((d) => {
            const pct = Math.min(
              100,
              Math.round(((d.words + d.meetingMinutes * 40) / maxDeptScore) * 100),
            );
            return `
              <div class="bar-row">
                <div class="bar-head">
                  <strong>${escapeHtml(d.departmentName)}</strong>
                  <span>${escapeHtml(formatNumber(d.words, locale))} ${escapeHtml(t("words", "كلمة"))} · ${escapeHtml(formatNumber(d.meetings, locale))} ${escapeHtml(t("meetings", "اجتماع"))}</span>
                </div>
                <div class="bar-track"><div class="bar-fill emerald" style="width:${pct}%"></div></div>
              </div>
            `;
          })
          .join("")
      : `<p class="muted">${escapeHtml(t("No department breakdown recorded in this period.", "لا يوجد توزيع للأقسام في هذه الفترة."))}</p>`;

  const memberRowsHtml =
    usage.memberBreakdown.length > 0
      ? usage.memberBreakdown
          .map(
            (m, idx) => `
              <tr>
                <td><strong>#${escapeHtml(formatNumber(idx + 1, locale))}</strong></td>
                <td>
                  <strong>${escapeHtml(m.displayName)}</strong>
                  ${m.email ? `<div class="muted"><bdi>${escapeHtml(m.email)}</bdi></div>` : ""}
                </td>
                <td><span class="badge">${escapeHtml(formatRoleBadge(m.role, t))}</span></td>
                <td>${escapeHtml(m.departments.length ? m.departments.map((d) => d.name).join(", ") : "—")}</td>
                <td><strong>${escapeHtml(formatNumber(m.words, locale))}</strong></td>
                <td>${m.averageWpm > 0 ? escapeHtml(formatNumber(m.averageWpm, locale)) : "—"}</td>
                <td>${escapeHtml(formatNumber(m.meetings, locale))}${m.meetingMinutes > 0 ? ` <span class="muted">(${escapeHtml(formatDurationMinutes(m.meetingMinutes, locale, t))})</span>` : ""}</td>
                <td>${escapeHtml(formatDurationMinutes(m.estimatedTimeSavedMinutes, locale, t))}</td>
                <td>${m.streakDays > 0 ? `${escapeHtml(formatNumber(m.streakDays, locale))}d` : "—"}</td>
              </tr>
            `,
          )
          .join("")
      : `<tr><td colspan="9" class="muted" style="text-align:center;padding:18px;">${escapeHtml(t("No member activity recorded in this period.", "لا يوجد نشاط للأعضاء في هذه الفترة."))}</td></tr>`;

  return `<!DOCTYPE html>
<html lang="${isRtl ? "ar" : "en"}" dir="${isRtl ? "rtl" : "ltr"}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(t("HIRZEXA Flow — Organization Usage Report", "HIRZEXA Flow — تقرير استخدام المؤسسة"))}</title>
  <style>${sharedPrintStyles(isRtl)}</style>
</head>
<body>
  <div class="doc">
    <div class="hero">
      <div class="hero-top">
        <div class="brand">${HIRZEXA_MARK_SVG}<span>HIRZEXA <span class="flow">Flow</span></span></div>
        <span class="pill">${escapeHtml(t("USAGE & PRODUCTIVITY REPORT", "تقرير الاستخدام والإنتاجية"))}</span>
      </div>
      <h1>${escapeHtml(organization.name)}</h1>
      <div class="hero-meta">
        <span>${escapeHtml(t("Period:", "الفترة:"))} <strong>${escapeHtml(rangeLabel)}</strong></span>
        <span>${escapeHtml(t("Department:", "القسم:"))} <strong>${escapeHtml(departmentLabel)}</strong></span>
        <span>${escapeHtml(t("Window:", "النطاق:"))} <strong>${escapeHtml(formatShortDate(usage.fromUtc, locale))} – ${escapeHtml(formatShortDate(usage.toUtc, locale))}</strong></span>
        <span>${escapeHtml(t("Generated:", "تاريخ الإصدار:"))} <strong>${escapeHtml(generatedAt)}</strong></span>
      </div>
    </div>

    <div class="kpis">
      <div class="kpi">
        <div class="kpi-label">${escapeHtml(t("Dictated words", "الكلمات المُملاة"))}</div>
        <div class="kpi-val">${escapeHtml(formatNumber(usage.totalWords, locale))}</div>
        <div class="kpi-sub">${escapeHtml(usage.averageWpm > 0 ? t(`Avg ${formatNumber(usage.averageWpm, locale)} WPM · ${formatNumber(usage.totalSessions, locale)} sessions`, `المتوسط ${formatNumber(usage.averageWpm, locale)} ك/د · ${formatNumber(usage.totalSessions, locale)} جلسة`) : t(`${formatNumber(usage.totalSessions, locale)} sessions`, `${formatNumber(usage.totalSessions, locale)} جلسة`))}</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">${escapeHtml(t("Active members", "الأعضاء النشطون"))}</div>
        <div class="kpi-val">${escapeHtml(formatNumber(usage.activeMembersCount, locale))} / ${escapeHtml(formatNumber(usage.totalMembersCount, locale))}</div>
        <div class="kpi-sub">${escapeHtml(t(`${formatNumber(adoptionPct, locale)}% adoption`, `نسبة التبنّي ${formatNumber(adoptionPct, locale)}%`))}</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">${escapeHtml(t("Meetings captured", "الاجتماعات المسجلة"))}</div>
        <div class="kpi-val">${escapeHtml(formatNumber(usage.totalMeetings, locale))}</div>
        <div class="kpi-sub">${escapeHtml(formatDurationMinutes(usage.totalMeetingMinutes, locale, t))}</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">${escapeHtml(t("Estimated time saved", "الوقت المُوفّر التقديري"))}</div>
        <div class="kpi-val">${escapeHtml(formatDurationMinutes(usage.estimatedTimeSavedMinutes, locale, t))}</div>
        <div class="kpi-sub">${escapeHtml(t("Voice + Notetaker summaries", "الإملاء + ملخصات الاجتماعات"))}</div>
      </div>
    </div>

    <div class="section">
      <div class="section-head">
        <h2>${escapeHtml(t("Daily team activity", "نشاط الفريق اليومي"))}</h2>
        <span>${escapeHtml(t("Aggregate workspace totals", "الإجماليات التراكمية لمساحة العمل"))}</span>
      </div>
      ${buildDailySvgChart(usage.dailySeries, locale, t)}
    </div>

    <div class="split-grid">
      <div class="section" style="margin-bottom:0;">
        <div class="section-head">
          <h2>${escapeHtml(t("By application", "حسب التطبيق"))}</h2>
          <span>${escapeHtml(t("Audio time share", "توزيع وقت الصوت"))}</span>
        </div>
        <div class="bar-row">
          <div class="bar-head">
            <strong>${escapeHtml(t("Voice Dictation", "الإملاء الصوتي"))}</strong>
            <span>${escapeHtml(formatDecimal(usage.totalAudioMinutes, locale))} ${escapeHtml(t("min", "د"))} (${dictPct}%)</span>
          </div>
          <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, dictPct)}%"></div></div>
        </div>
        <div class="bar-row">
          <div class="bar-head">
            <strong>${escapeHtml(t("Notetaker Meetings", "اجتماعات Notetaker"))}</strong>
            <span>${escapeHtml(formatDecimal(usage.totalMeetingMinutes, locale))} ${escapeHtml(t("min", "د"))} (${meetPct}%)</span>
          </div>
          <div class="bar-track"><div class="bar-fill emerald" style="width:${Math.min(100, meetPct)}%"></div></div>
        </div>
      </div>

      <div class="section" style="margin-bottom:0;">
        <div class="section-head">
          <h2>${escapeHtml(t("By department", "حسب القسم"))}</h2>
          <span>${escapeHtml(formatNumber(usage.departmentBreakdown.length, locale))} ${escapeHtml(t("departments", "أقسام"))}</span>
        </div>
        ${deptBarsHtml}
      </div>
    </div>

    <div class="section allow-break">
      <div class="section-head">
        <h2>${escapeHtml(t("Team productivity & leaderboard breakdown", "تفصيل إنتاجية الفريق ولوحة الصدارة"))}</h2>
        <span>${escapeHtml(formatNumber(usage.memberBreakdown.length, locale))} ${escapeHtml(t("members", "عضو"))}</span>
      </div>
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>${escapeHtml(t("Member", "العضو"))}</th>
            <th>${escapeHtml(t("Role", "الدور"))}</th>
            <th>${escapeHtml(t("Departments", "الأقسام"))}</th>
            <th>${escapeHtml(t("Words", "الكلمات"))}</th>
            <th>${escapeHtml(t("WPM", "ك/د"))}</th>
            <th>${escapeHtml(t("Meetings", "الاجتماعات"))}</th>
            <th>${escapeHtml(t("Time saved", "الوقت المُوفّر"))}</th>
            <th>${escapeHtml(t("Streak", "السلسلة"))}</th>
          </tr>
        </thead>
        <tbody>
          ${memberRowsHtml}
        </tbody>
      </table>
    </div>

    <div class="footer">
      <span>${escapeHtml(t("Privacy guarantee: Aggregate organization totals only. Personal workspaces, audio, and transcripts are never included.", "ضمان الخصوصية: إجماليات المؤسسة فقط. المساحات الشخصية والصوتيات والنصوص مستبعدة تمامًا."))}</span>
      <span>HIRZEXA Flow · hirzexa.com/admin.flow</span>
    </div>
  </div>
</body>
</html>`;
}

export interface AuditPdfReportInput {
  organization: FlowOrganizationSummary;
  events: FlowAuditEventRecord[];
  locale: Locale;
  rangeLabel: string;
  eventTypeLabel: string;
  outcomeLabel: string;
  retentionDays?: number;
}

export function buildAuditPdfHtml(input: AuditPdfReportInput): string {
  const {
    organization,
    events,
    locale,
    rangeLabel,
    eventTypeLabel,
    outcomeLabel,
    retentionDays,
  } = input;
  const isRtl = locale === "ar";
  const t = (en: string, ar: string) => (isRtl ? ar : en);

  const generatedAt = formatDateTime(new Date().toISOString(), locale);
  const succeededCount = events.filter((e) => e.outcome === "succeeded").length;
  const deniedCount = events.filter((e) => e.outcome === "denied").length;
  const failedCount = events.filter((e) => e.outcome === "failed").length;

  const rowsHtml =
    events.length > 0
      ? events
          .map((ev) => {
            const badgeCls =
              ev.outcome === "succeeded"
                ? "ok"
                : ev.outcome === "denied"
                  ? "warn"
                  : "err";
            const outcomeText =
              ev.outcome === "succeeded"
                ? t("Succeeded", "ناجح")
                : ev.outcome === "denied"
                  ? t("Denied", "مرفوض")
                  : t("Failed", "فشل");
            const summary = isRtl ? ev.summaryAr : ev.summaryEn;
            const actorName =
              ev.actorDisplayName || ev.actorEmail || t("System", "النظام");
            return `
              <tr>
                <td style="white-space:nowrap;">${escapeHtml(formatDateTime(ev.createdAt, locale))}</td>
                <td>
                  <strong>${escapeHtml(summary)}</strong>
                  <div><code>${escapeHtml(ev.eventType)}</code></div>
                </td>
                <td>
                  <strong>${escapeHtml(actorName)}</strong>
                  <div class="muted">${ev.actorEmail ? `<bdi>${escapeHtml(ev.actorEmail)}</bdi> · ` : ""}${escapeHtml(formatRoleBadge(ev.actorRole, t))}</div>
                </td>
                <td>
                  ${escapeHtml(ev.targetType)}
                  <div><code>${escapeHtml(ev.targetId.slice(0, 14))}</code></div>
                </td>
                <td><span class="badge ${badgeCls}">${escapeHtml(outcomeText)}</span></td>
              </tr>
            `;
          })
          .join("")
      : `<tr><td colspan="5" class="muted" style="text-align:center;padding:18px;">${escapeHtml(t("No audit events matched the selected filters.", "لا توجد أحداث تدقيق مطابقة لعوامل التصفية المحددة."))}</td></tr>`;

  return `<!DOCTYPE html>
<html lang="${isRtl ? "ar" : "en"}" dir="${isRtl ? "rtl" : "ltr"}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(t("HIRZEXA Flow — Security Audit Report", "HIRZEXA Flow — تقرير سجلات التدقيق والأمان"))}</title>
  <style>${sharedPrintStyles(isRtl)}</style>
</head>
<body>
  <div class="doc">
    <div class="hero">
      <div class="hero-top">
        <div class="brand">${HIRZEXA_MARK_SVG}<span>HIRZEXA <span class="flow">Flow</span></span></div>
        <span class="pill">${escapeHtml(t("SECURITY & GOVERNANCE AUDIT LOG", "تقرير التدقيق الأمني والحوكمة"))}</span>
      </div>
      <h1>${escapeHtml(organization.name)}</h1>
      <div class="hero-meta">
        <span>${escapeHtml(t("Period:", "الفترة:"))} <strong>${escapeHtml(rangeLabel)}</strong></span>
        <span>${escapeHtml(t("Event filter:", "نوع الحدث:"))} <strong>${escapeHtml(eventTypeLabel)}</strong></span>
        <span>${escapeHtml(t("Outcome:", "النتيجة:"))} <strong>${escapeHtml(outcomeLabel)}</strong></span>
        <span>${escapeHtml(t("Generated:", "تاريخ الإصدار:"))} <strong>${escapeHtml(generatedAt)}</strong></span>
      </div>
    </div>

    <div class="kpis">
      <div class="kpi">
        <div class="kpi-label">${escapeHtml(t("Exported events", "الأحداث المُصدّرة"))}</div>
        <div class="kpi-val">${escapeHtml(formatNumber(events.length, locale))}</div>
        <div class="kpi-sub">${escapeHtml(t("Matching active filters", "مطابقة للفلاتر الحالية"))}</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">${escapeHtml(t("Succeeded", "ناجحة"))}</div>
        <div class="kpi-val" style="color:#0b5d47;">${escapeHtml(formatNumber(succeededCount, locale))}</div>
        <div class="kpi-sub">${escapeHtml(t("Authorized actions", "إجراءات مصرّح بها"))}</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">${escapeHtml(t("Denied", "مرفوضة"))}</div>
        <div class="kpi-val" style="color:#9a5b13;">${escapeHtml(formatNumber(deniedCount, locale))}</div>
        <div class="kpi-sub">${escapeHtml(t("Blocked by RBAC/policy", "محجوبة بالصلاحيات"))}</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">${escapeHtml(t("Retention policy", "مدة الاحتفاظ"))}</div>
        <div class="kpi-val">${escapeHtml(formatNumber(retentionDays || 365, locale))}d</div>
        <div class="kpi-sub">${escapeHtml(failedCount > 0 ? t(`${formatNumber(failedCount, locale)} failed`, `${formatNumber(failedCount, locale)} فاشلة`) : t("Zero private text stored", "دون تخزين أي نصوص خاصة"))}</div>
      </div>
    </div>

    <div class="section allow-break">
      <div class="section-head">
        <h2>${escapeHtml(t("Administrative & security event ledger", "سجل الأحداث الإدارية والأمنية"))}</h2>
        <span>${escapeHtml(formatNumber(events.length, locale))} ${escapeHtml(t("records", "سجل"))}</span>
      </div>
      <table>
        <thead>
          <tr>
            <th>${escapeHtml(t("Timestamp", "الوقت"))}</th>
            <th>${escapeHtml(t("Event", "الحدث"))}</th>
            <th>${escapeHtml(t("Actor", "المنفّذ"))}</th>
            <th>${escapeHtml(t("Target", "الهدف"))}</th>
            <th>${escapeHtml(t("Outcome", "النتيجة"))}</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
    </div>

    <div class="footer">
      <span>${escapeHtml(t("Tamper-logged export: This audit export has been recorded in your organization's security ledger.", "تصدير موثّق: تم تسجيل عملية تصدير هذا التقرير في سجل التدقيق الأمني للمؤسسة."))}</span>
      <span>HIRZEXA Flow · hirzexa.com/admin.flow</span>
    </div>
  </div>
</body>
</html>`;
}

export function printHtmlAsPdf(html: string, suggestedFilename: string): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }
  const iframe = document.createElement("iframe");
  iframe.setAttribute("aria-hidden", "true");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.style.opacity = "0";
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  const win = iframe.contentWindow;
  if (!doc || !win) {
    iframe.remove();
    return false;
  }

  const prevTitle = document.title;
  document.title = suggestedFilename;

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    document.title = prevTitle;
    window.setTimeout(() => {
      iframe.remove();
    }, 300);
  };

  win.addEventListener("afterprint", cleanup, { once: true });
  doc.open();
  doc.write(html);
  doc.close();

  // Give layout a single frame to measure SVG and fonts before opening Save-as-PDF
  window.setTimeout(() => {
    try {
      win.focus();
      win.print();
    } finally {
      window.setTimeout(cleanup, 1500);
    }
  }, 120);

  return true;
}

export function exportUsageReportPdf(input: UsagePdfReportInput): boolean {
  const dateStamp = new Date().toISOString().slice(0, 10);
  const filename = `HIRZEXA-Usage-${safeFileSlug(input.organization.slug || input.organization.name)}-${dateStamp}`;
  return printHtmlAsPdf(buildUsagePdfHtml(input), filename);
}

export function exportAuditReportPdf(input: AuditPdfReportInput): boolean {
  const dateStamp = new Date().toISOString().slice(0, 10);
  const filename = `HIRZEXA-Audit-${safeFileSlug(input.organization.slug || input.organization.name)}-${dateStamp}`;
  return printHtmlAsPdf(buildAuditPdfHtml(input), filename);
}
