"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AudioLines,
  Clock3,
  Crown,
  Download,
  FileText,
  Flame,
  Info,
  RefreshCw,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import { exportUsageReportPdf } from "@/lib/export/pdf-report";
import {
  buildUsageExportUrl,
  fetchOrganizationDepartments,
  fetchOrganizationLeaderboard,
  fetchOrganizationUsage,
} from "@/lib/integration/bff-adapter";
import type {
  FlowDepartmentRecord,
  FlowLeaderboardEntry,
  FlowLeaderboardResponse,
  FlowUsageSummary,
} from "@/lib/integration/types";
import { ActivityChart } from "../activity-chart";
import { usePortal } from "../context";
import {
  computeDateRange,
  formatDateTime,
  formatDecimal,
  formatDurationMinutes,
  formatNumber,
  formatRoleBadge,
  getInitials,
} from "../format";
import {
  Badge,
  Button,
  DataState,
  EmptyTable,
  Metric,
  PageHeading,
  Panel,
  Select,
  Tabs,
} from "../ui";

type RangePreset = "7d" | "30d" | "90d" | "custom";
type AppFilter = "all" | "dictation" | "meetings";
type LeaderboardPeriod = "7d" | "30d" | "all";
type LeaderboardSort = "words" | "time_saved" | "meetings" | "streak";

export default function Usage() {
  const { t, locale, integration } = usePortal();
  const org = integration.activeOrganization;

  const [tab, setTab] = useState("overview");
  const [range, setRange] = useState<RangePreset>("30d");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [departmentId, setDepartmentId] = useState("all");
  const [appFilter, setAppFilter] = useState<AppFilter>("all");

  // Leaderboard specific controls
  const [lbPeriod, setLbPeriod] = useState<LeaderboardPeriod>("30d");
  const [lbSort, setLbSort] = useState<LeaderboardSort>("words");

  const [departments, setDepartments] = useState<FlowDepartmentRecord[]>([]);
  const [usage, setUsage] = useState<FlowUsageSummary | null>(null);
  const [usageLoading, setUsageLoading] = useState(false);
  const [usageError, setUsageError] = useState<string | null>(null);

  const [leaderboard, setLeaderboard] = useState<FlowLeaderboardResponse | null>(
    null,
  );
  const [lbLoading, setLbLoading] = useState(false);
  const [lbError, setLbError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const dateParams = useMemo(
    () => computeDateRange(range, customFrom, customTo),
    [range, customFrom, customTo],
  );

  // Load departments for filter dropdown
  useEffect(() => {
    if (!integration.connected || !org?.id) {
      setDepartments([]);
      return;
    }
    const controller = new AbortController();
    void fetchOrganizationDepartments(org.id, controller.signal).then((res) => {
      if (!controller.signal.aborted && res.ok) setDepartments(res.data.items);
    });
    return () => controller.abort();
  }, [integration.connected, org?.id]);

  // Load usage summary
  useEffect(() => {
    if (!integration.connected || !org?.id) {
      setUsage(null);
      setUsageError(null);
      return;
    }
    const controller = new AbortController();
    setUsageLoading(true);
    setUsageError(null);
    void fetchOrganizationUsage(
      org.id,
      {
        fromUtc: dateParams.fromUtc,
        toUtc: dateParams.toUtc,
        departmentId,
      },
      controller.signal,
    ).then((res) => {
      if (controller.signal.aborted) return;
      setUsageLoading(false);
      if (!res.ok) {
        setUsage(null);
        setUsageError(res.error.message);
        return;
      }
      setUsage(res.data);
    });
    return () => controller.abort();
  }, [
    integration.connected,
    org?.id,
    dateParams.fromUtc,
    dateParams.toUtc,
    departmentId,
    refreshTick,
  ]);

  // Load leaderboard
  useEffect(() => {
    if (!integration.connected || !org?.id) {
      setLeaderboard(null);
      setLbError(null);
      return;
    }
    const controller = new AbortController();
    setLbLoading(true);
    setLbError(null);
    void fetchOrganizationLeaderboard(
      org.id,
      {
        period: lbPeriod,
        sortBy: lbSort,
        departmentId,
      },
      controller.signal,
    ).then((res) => {
      if (controller.signal.aborted) return;
      setLbLoading(false);
      if (!res.ok) {
        setLeaderboard(null);
        setLbError(res.error.message);
        return;
      }
      setLeaderboard(res.data);
    });
    return () => controller.abort();
  }, [integration.connected, org?.id, lbPeriod, lbSort, departmentId, refreshTick]);

  const exportUrl =
    integration.connected && org?.id
      ? buildUsageExportUrl(org.id, {
          fromUtc: dateParams.fromUtc,
          toUtc: dateParams.toUtc,
          departmentId,
        })
      : null;

  const adoptionPct =
    usage && usage.totalMembersCount > 0
      ? Math.round((usage.activeMembersCount / usage.totalMembersCount) * 100)
      : 0;

  const totalCombinedMinutes = usage
    ? Math.max(0.01, usage.totalAudioMinutes + usage.totalMeetingMinutes)
    : 1;
  const dictPct = usage
    ? Math.round((usage.totalAudioMinutes / totalCombinedMinutes) * 100)
    : 0;
  const meetPct = usage
    ? Math.round((usage.totalMeetingMinutes / totalCombinedMinutes) * 100)
    : 0;

  const maxDeptScore = Math.max(
    1,
    ...(usage?.departmentBreakdown.map((d) => d.words + d.meetingMinutes * 40) || [1]),
  );

  function metricValueForEntry(entry: FlowLeaderboardEntry): number {
    switch (lbSort) {
      case "time_saved":
        return entry.estimatedTimeSavedMinutes;
      case "meetings":
        return entry.meetings;
      case "streak":
        return entry.streakDays;
      default:
        return entry.words;
    }
  }

  function formatEntryMetric(entry: FlowLeaderboardEntry): string {
    switch (lbSort) {
      case "time_saved":
        return formatDurationMinutes(entry.estimatedTimeSavedMinutes, locale, t);
      case "meetings":
        return t(
          `${formatNumber(entry.meetings, locale)} meetings`,
          `${formatNumber(entry.meetings, locale)} اجتماعات`,
        );
      case "streak":
        return t(
          `${formatNumber(entry.streakDays, locale)} days`,
          `${formatNumber(entry.streakDays, locale)} أيام`,
        );
      default:
        return t(
          `${formatNumber(entry.words, locale)} words`,
          `${formatNumber(entry.words, locale)} كلمة`,
        );
    }
  }

  const maxLbMetric = Math.max(
    1,
    ...(leaderboard?.entries.map((e) => metricValueForEntry(e)) || [1]),
  );

  const rangeOptions = [
    { value: "7d", label: t("Last 7 days", "آخر 7 أيام") },
    { value: "30d", label: t("Last 30 days", "آخر 30 يومًا") },
    { value: "90d", label: t("Last 90 days", "آخر 90 يومًا") },
    { value: "custom", label: t("Custom range", "فترة مخصصة") },
  ];

  function handleExportPdf() {
    if (!org || !usage) return;
    const rangeLabel =
      rangeOptions.find((o) => o.value === range)?.label || range;
    const deptLabel =
      departmentId === "all"
        ? t("All departments", "كل الأقسام")
        : departments.find((d) => d.id === departmentId)?.name ||
          t("Selected department", "قسم محدد");
    exportUsageReportPdf({
      organization: org,
      usage,
      locale,
      rangeLabel,
      departmentLabel: deptLabel,
    });
  }

  return (
    <>
      <PageHeading
        title={t("Usage & Leaderboard", "الاستخدام ولوحة الصدارة")}
        description={t(
          "Live team dictation, meeting analytics, and productivity leaderboard.",
          "تحليلات إملاء واجتماعات الفريق ولوحة صدارة الإنتاجية المباشرة.",
        )}
        actions={
          <>
            {integration.connected ? (
              <Button onClick={() => setRefreshTick((n) => n + 1)}>
                <RefreshCw size={15} />
                {t("Refresh", "تحديث")}
              </Button>
            ) : null}
            <Button
              primary
              disabled={!integration.connected || !usage || !org}
              onClick={handleExportPdf}
            >
              <FileText size={16} />
              {t("Export PDF", "تصدير PDF")}
            </Button>
            {exportUrl ? (
              <a href={exportUrl} download className="button">
                <Download size={15} />
                CSV
              </a>
            ) : (
              <Button disabled>
                <Download size={15} />
                CSV
              </Button>
            )}
          </>
        }
      />

      <Tabs
        value={tab}
        onChange={setTab}
        label={t("Usage views", "طرق عرض الاستخدام")}
        items={[
          { value: "overview", label: t("Overview", "نظرة عامة") },
          { value: "leaderboard", label: t("Team Leaderboard", "لوحة الصدارة") },
          { value: "members", label: t("Team Members", "أعضاء الفريق") },
        ]}
      />

      {tab !== "leaderboard" ? (
        <div className="filters">
          <Select
            label={t("Date range", "الفترة الزمنية")}
            value={range}
            onChange={(v) => setRange(v as RangePreset)}
            options={[
              { value: "7d", label: t("Last 7 days", "آخر 7 أيام") },
              { value: "30d", label: t("Last 30 days", "آخر 30 يومًا") },
              { value: "90d", label: t("Last 90 days", "آخر 90 يومًا") },
              { value: "custom", label: t("Custom range", "فترة مخصصة") },
            ]}
          />
          {range === "custom" ? (
            <div className="custom-dates">
              <label>
                <span>{t("From", "من")}</span>
                <input
                  type="date"
                  value={customFrom}
                  onChange={(e) => setCustomFrom(e.target.value)}
                />
              </label>
              <label>
                <span>{t("To", "إلى")}</span>
                <input
                  type="date"
                  value={customTo}
                  onChange={(e) => setCustomTo(e.target.value)}
                />
              </label>
            </div>
          ) : null}
          <Select
            label={t("Department", "القسم")}
            value={departmentId}
            onChange={setDepartmentId}
            disabled={!integration.connected}
            options={[
              { value: "all", label: t("All departments", "كل الأقسام") },
              ...departments.map((d) => ({ value: d.id, label: d.name })),
            ]}
          />
          {tab === "overview" ? (
            <Select
              label={t("Application", "التطبيق")}
              value={appFilter}
              onChange={(v) => setAppFilter(v as AppFilter)}
              options={[
                { value: "all", label: t("All applications", "كل التطبيقات") },
                { value: "dictation", label: t("Dictation", "الإملاء الصوتي") },
                { value: "meetings", label: t("Notetaker meetings", "ملاحظات الاجتماعات") },
              ]}
            />
          ) : null}
        </div>
      ) : (
        <div className="filters">
          <Select
            label={t("Period", "الفترة")}
            value={lbPeriod}
            onChange={(v) => setLbPeriod(v as LeaderboardPeriod)}
            options={[
              { value: "7d", label: t("Last 7 days", "آخر 7 أيام") },
              { value: "30d", label: t("Last 30 days", "آخر 30 يومًا") },
              { value: "all", label: t("All time", "كل الأوقات") },
            ]}
          />
          <Select
            label={t("Rank by", "الترتيب حسب")}
            value={lbSort}
            onChange={(v) => setLbSort(v as LeaderboardSort)}
            options={[
              { value: "words", label: t("Dictated words", "الكلمات المُملاة") },
              { value: "time_saved", label: t("Time saved", "الوقت المُوفّر") },
              { value: "meetings", label: t("Meetings captured", "الاجتماعات المسجلة") },
              { value: "streak", label: t("Active streak", "سلسلة النشاط") },
            ]}
          />
          <Select
            label={t("Department", "القسم")}
            value={departmentId}
            onChange={setDepartmentId}
            disabled={!integration.connected}
            options={[
              { value: "all", label: t("All departments", "كل الأقسام") },
              ...departments.map((d) => ({ value: d.id, label: d.name })),
            ]}
          />
        </div>
      )}

      <div
        role="tabpanel"
        id="portal-tab-panel"
        aria-label={
          tab === "overview"
            ? t("Overview", "نظرة عامة")
            : tab === "leaderboard"
              ? t("Team Leaderboard", "لوحة الصدارة")
              : t("Team Members", "أعضاء الفريق")
        }
      >
        {!integration.identity ? (
          <Panel>
            <DataState
              title={t("Sign in to view live usage", "سجّل الدخول لعرض الاستخدام المباشر")}
              description={t(
                "Aggregate dictation, meetings, and team leaderboard metrics appear after connecting your organization.",
                "تظهر إحصاءات الإملاء والاجتماعات ولوحة صدارة الفريق بعد ربط مؤسستك.",
              )}
            />
          </Panel>
        ) : integration.status === "error" ? (
          <Panel>
            <DataState
              state="error"
              description={integration.errorMessage || undefined}
              retry={integration.refreshWorkspace}
            />
          </Panel>
        ) : !integration.connected ? (
          <Panel>
            <DataState state="loading" />
          </Panel>
        ) : tab === "overview" ? (
          usageLoading ? (
            <Panel>
              <DataState state="loading" />
            </Panel>
          ) : usageError ? (
            <Panel>
              <DataState
                state="error"
                description={usageError}
                retry={() => setRefreshTick((n) => n + 1)}
              />
            </Panel>
          ) : (
            <>
              <div className="metrics four">
                <Metric
                  label={t("Dictated words", "الكلمات المُملاة")}
                  icon={AudioLines}
                  value={usage ? formatNumber(usage.totalWords, locale) : "0"}
                  hint={
                    usage && usage.averageWpm > 0
                      ? t(
                          `Avg ${formatNumber(usage.averageWpm, locale)} WPM · ${formatNumber(usage.totalSessions, locale)} sessions`,
                          `المتوسط ${formatNumber(usage.averageWpm, locale)} كلمة/د · ${formatNumber(usage.totalSessions, locale)} جلسة`,
                        )
                      : t("Across organization workspace", "عبر مساحة عمل المؤسسة")
                  }
                />
                <Metric
                  label={t("Active members", "الأعضاء النشطون")}
                  icon={Users}
                  value={
                    usage
                      ? `${formatNumber(usage.activeMembersCount, locale)} / ${formatNumber(usage.totalMembersCount, locale)}`
                      : "0"
                  }
                  hint={t(
                    `${formatNumber(adoptionPct, locale)}% workspace adoption`,
                    `نسبة التبنّي ${formatNumber(adoptionPct, locale)}%`,
                  )}
                />
                <Metric
                  label={t("Meetings captured", "الاجتماعات المسجلة")}
                  icon={Clock3}
                  value={usage ? formatNumber(usage.totalMeetings, locale) : "0"}
                  hint={
                    usage
                      ? formatDurationMinutes(usage.totalMeetingMinutes, locale, t)
                      : undefined
                  }
                />
                <Metric
                  label={t("Estimated time saved", "الوقت المُوفّر التقديري")}
                  icon={Sparkles}
                  value={
                    usage
                      ? formatDurationMinutes(
                          usage.estimatedTimeSavedMinutes,
                          locale,
                          t,
                        )
                      : "0 min"
                  }
                  hint={t(
                    "Voice dictation vs typing + meeting summaries",
                    "الإملاء الصوتي مقابل الكتابة + ملخصات الاجتماعات",
                  )}
                />
              </div>

              <Panel
                title={t("Activity over time", "النشاط بمرور الوقت")}
                description={t(
                  "Daily organization dictation words and meeting capture minutes.",
                  "الكلمات المُملاة يوميًا ودقائق تسجيل الاجتماعات في المؤسسة.",
                )}
              >
                <ActivityChart
                  series={usage?.dailySeries || []}
                  mode={appFilter}
                />
              </Panel>

              <div className="two-columns">
                <Panel
                  title={t("By application", "حسب التطبيق")}
                  description={t(
                    "Audio time split across Dictation and Notetaker.",
                    "توزيع وقت الصوت بين الإملاء والملاحظات الذكية.",
                  )}
                >
                  <div className="breakdown-list">
                    <div className="breakdown-row">
                      <div className="breakdown-head">
                        <strong>{t("Voice Dictation", "الإملاء الصوتي")}</strong>
                        <span>
                          {usage
                            ? `${formatDecimal(usage.totalAudioMinutes, locale)} ${t("min", "د")} · ${formatNumber(usage.totalWords, locale)} ${t("words", "كلمة")} (${dictPct}%)`
                            : "0"}
                        </span>
                      </div>
                      <div className="breakdown-track">
                        <div
                          className="breakdown-fill"
                          style={{ width: `${Math.min(100, dictPct)}%` }}
                        />
                      </div>
                    </div>

                    <div className="breakdown-row">
                      <div className="breakdown-head">
                        <strong>{t("Notetaker Meetings", "اجتماعات Notetaker")}</strong>
                        <span>
                          {usage
                            ? `${formatDecimal(usage.totalMeetingMinutes, locale)} ${t("min", "د")} · ${formatNumber(usage.totalMeetings, locale)} ${t("meetings", "اجتماعات")} (${meetPct}%)`
                            : "0"}
                        </span>
                      </div>
                      <div className="breakdown-track">
                        <div
                          className="breakdown-fill is-emerald"
                          style={{ width: `${Math.min(100, meetPct)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </Panel>

                <Panel
                  title={t("By department", "حسب القسم")}
                  description={t(
                    "Productivity breakdown across team departments.",
                    "توزيع الإنتاجية عبر أقسام الفريق.",
                  )}
                >
                  {usage && usage.departmentBreakdown.length > 0 ? (
                    <div className="breakdown-list">
                      {usage.departmentBreakdown.map((dept) => {
                        const score = dept.words + dept.meetingMinutes * 40;
                        const pct = Math.min(
                          100,
                          Math.round((score / maxDeptScore) * 100),
                        );
                        return (
                          <div
                            className="breakdown-row"
                            key={dept.departmentId || dept.departmentName}
                          >
                            <div className="breakdown-head">
                              <strong>{dept.departmentName}</strong>
                              <span>
                                {formatNumber(dept.words, locale)}{" "}
                                {t("words", "كلمة")} ·{" "}
                                {formatNumber(dept.meetings, locale)}{" "}
                                {t("meetings", "اجتماع")}
                              </span>
                            </div>
                            <div className="breakdown-track">
                              <div
                                className="breakdown-fill is-emerald"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <DataState
                      compact
                      state="empty"
                      title={t("No department usage yet", "لا يوجد استخدام للأقسام بعد")}
                      description={t(
                        "Create departments in Team and assign members to see department analytics.",
                        "أنشئ أقسامًا في صفحة الفريق ووزّع الأعضاء لعرض تحليلات الأقسام.",
                      )}
                    />
                  )}
                </Panel>
              </div>
            </>
          )
        ) : tab === "leaderboard" ? (
          lbLoading ? (
            <Panel>
              <DataState state="loading" />
            </Panel>
          ) : lbError ? (
            <Panel>
              <DataState
                state="error"
                description={lbError}
                retry={() => setRefreshTick((n) => n + 1)}
              />
            </Panel>
          ) : !leaderboard ? null : (
            <>
              <div className="lb-hero">
                <div>
                  <span className="lb-hero-eyebrow">
                    <Trophy size={13} />
                    {t("TEAM LEADERBOARD", "لوحة صدارة الفريق")}
                  </span>
                  <h2>{leaderboard.organizationName}</h2>
                  <p>
                    {leaderboard.myRank
                      ? t(
                          `You are ranked #${formatNumber(leaderboard.myRank, locale)} across ${formatNumber(leaderboard.totals.totalMembersCount, locale)} teammates.`,
                          `ترتيبك الحالي #${formatNumber(leaderboard.myRank, locale)} من بين ${formatNumber(leaderboard.totals.totalMembersCount, locale)} أعضاء في الفريق.`,
                        )
                      : t(
                          "Celebrate momentum across dictation, meetings, and daily streaks — without exposing private content.",
                          "احتفل بإنجاز فريقك في الإملاء والاجتماعات وسلاسل النشاط — دون كشف أي محتوى خاص.",
                        )}
                  </p>
                </div>
                <div className="lb-hero-stats">
                  <div className="lb-hero-stat">
                    <span>{t("Team words", "كلمات الفريق")}</span>
                    <strong>
                      {formatNumber(leaderboard.totals.totalWords, locale)}
                    </strong>
                  </div>
                  <div className="lb-hero-stat">
                    <span>{t("Meetings", "الاجتماعات")}</span>
                    <strong>
                      {formatNumber(leaderboard.totals.totalMeetings, locale)}
                    </strong>
                  </div>
                  <div className="lb-hero-stat">
                    <span>{t("Time saved", "الوقت المُوفّر")}</span>
                    <strong>
                      {formatDurationMinutes(
                        leaderboard.totals.estimatedTimeSavedMinutes,
                        locale,
                        t,
                      )}
                    </strong>
                  </div>
                </div>
              </div>

              {leaderboard.entries.length > 0 ? (
                <>
                  <div className="lb-podium">
                    {leaderboard.entries.slice(0, 3).map((entry) => (
                      <div
                        key={entry.userId}
                        className={`lb-podium-card${entry.rank === 1 ? " is-first" : ""}`}
                      >
                        <div className="lb-podium-top">
                          <span className="lb-rank-pill">
                            {entry.rank === 1 ? <Crown size={13} /> : null}#
                            {formatNumber(entry.rank, locale)}
                          </span>
                          {entry.isCurrentUser ? (
                            <Badge variant="success">{t("You", "أنت")}</Badge>
                          ) : (
                            <Badge>{formatRoleBadge(entry.role, t)}</Badge>
                          )}
                        </div>
                        <div className="lb-person">
                          <span className="lb-avatar">
                            {getInitials(entry.displayName)}
                          </span>
                          <div className="lb-person-meta">
                            <strong>{entry.displayName}</strong>
                            <small>
                              {entry.departments.length
                                ? entry.departments.map((d) => d.name).join(" · ")
                                : formatRoleBadge(entry.role, t)}
                            </small>
                          </div>
                        </div>
                        <div className="lb-podium-value">
                          {formatEntryMetric(entry)}
                        </div>
                        <div className="lb-podium-sub">
                          <span>
                            {formatNumber(entry.averageWpm, locale)}{" "}
                            {t("WPM", "ك/د")}
                          </span>
                          <span>
                            {formatNumber(entry.meetings, locale)}{" "}
                            {t("meetings", "اجتماع")}
                          </span>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
                            <Flame size={12} />
                            {formatNumber(entry.streakDays, locale)}d
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <Panel
                    title={t("Full rankings", "الترتيب الكامل")}
                    description={t(
                      "Ranked solely from aggregate workspace metrics.",
                      "مرتّب حصريًا بناءً على إحصاءات مساحة العمل الإجمالية.",
                    )}
                    className=""
                  >
                    <div
                      className="table-scroll"
                      tabIndex={0}
                      role="region"
                      aria-label={t("Team rankings", "ترتيب الفريق")}
                    >
                      <table>
                        <thead>
                          <tr>
                            <th scope="col">#</th>
                            <th scope="col">{t("Member", "العضو")}</th>
                            <th scope="col">{t("Score", "التقدّم")}</th>
                            <th scope="col">{t("Words", "الكلمات")}</th>
                            <th scope="col">{t("Avg WPM", "السرعة")}</th>
                            <th scope="col">{t("Meetings", "الاجتماعات")}</th>
                            <th scope="col">{t("Time saved", "الوقت المُوفّر")}</th>
                            <th scope="col">{t("Streak", "السلسلة")}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {leaderboard.entries.map((entry) => {
                            const scorePct = Math.max(
                              4,
                              Math.round(
                                (metricValueForEntry(entry) / maxLbMetric) * 100,
                              ),
                            );
                            return (
                              <tr
                                key={entry.userId}
                                className={entry.isCurrentUser ? "lb-you-row" : undefined}
                              >
                                <td style={{ fontWeight: 600 }}>
                                  #{formatNumber(entry.rank, locale)}
                                </td>
                                <td>
                                  <div className="lb-person">
                                    <span className="lb-avatar">
                                      {getInitials(entry.displayName)}
                                    </span>
                                    <div className="lb-person-meta">
                                      <strong>
                                        {entry.displayName}{" "}
                                        {entry.isCurrentUser ? (
                                          <Badge variant="success">
                                            {t("You", "أنت")}
                                          </Badge>
                                        ) : null}
                                      </strong>
                                      <small>
                                        {entry.departments.length
                                          ? entry.departments
                                              .map((d) => d.name)
                                              .join(", ")
                                          : formatRoleBadge(entry.role, t)}
                                      </small>
                                    </div>
                                  </div>
                                </td>
                                <td>
                                  <div className="lb-progress-cell">
                                    <div className="lb-bar-track">
                                      <div
                                        className="lb-bar-fill"
                                        style={{ width: `${scorePct}%` }}
                                      />
                                    </div>
                                    <span style={{ fontSize: "0.78rem", fontWeight: 500 }}>
                                      {formatEntryMetric(entry)}
                                    </span>
                                  </div>
                                </td>
                                <td>{formatNumber(entry.words, locale)}</td>
                                <td>
                                  {entry.averageWpm > 0
                                    ? formatNumber(entry.averageWpm, locale)
                                    : "—"}
                                </td>
                                <td>
                                  {formatNumber(entry.meetings, locale)}
                                  {entry.meetingMinutes > 0
                                    ? ` (${formatDurationMinutes(entry.meetingMinutes, locale, t)})`
                                    : ""}
                                </td>
                                <td>
                                  {formatDurationMinutes(
                                    entry.estimatedTimeSavedMinutes,
                                    locale,
                                    t,
                                  )}
                                </td>
                                <td>
                                  {entry.streakDays > 0
                                    ? `${formatNumber(entry.streakDays, locale)}d`
                                    : "—"}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </Panel>
                </>
              ) : (
                <Panel>
                  <DataState
                    state="empty"
                    title={t("No leaderboard entries yet", "لا توجد نتائج في لوحة الصدارة بعد")}
                    description={t(
                      "Team members will appear here once they use HIRZEXA Flow inside this organization.",
                      "سيظهر أعضاء الفريق هنا بمجرد استخدامهم هيرزيكسا فلو ضمن مساحة عمل هذه المؤسسة.",
                    )}
                  />
                </Panel>
              )}
            </>
          )
        ) : usageLoading ? (
          <Panel>
            <DataState state="loading" />
          </Panel>
        ) : usageError ? (
          <Panel>
            <DataState
              state="error"
              description={usageError}
              retry={() => setRefreshTick((n) => n + 1)}
            />
          </Panel>
        ) : !usage || usage.memberBreakdown.length === 0 ? (
          <Panel>
            <EmptyTable
              columns={[
                t("Member", "العضو"),
                t("Role", "الدور"),
                t("Words", "الكلمات"),
                t("Avg WPM", "السرعة"),
                t("Meetings", "الاجتماعات"),
                t("Time saved", "الوقت المُوفّر"),
                t("Last active", "آخر نشاط"),
              ]}
              title={t("No member activity yet", "لا يوجد نشاط للأعضاء بعد")}
              description={t(
                "Per-member usage metrics appear once team members dictate or capture meetings.",
                "تظهر إحصاءات كل عضو بمجرد بدء استخدام الإملاء أو تسجيل الاجتماعات.",
              )}
            />
          </Panel>
        ) : (
          <Panel
            title={t("Member productivity breakdown", "تفصيل إنتاجية الأعضاء")}
            description={t(
              "Aggregate counts only. Personal workspaces and transcript contents are strictly excluded.",
              "إحصاءات مجمّعة فقط. المساحات الشخصية ومحتوى النصوص مستبعدان تمامًا.",
            )}
          >
            <div
              className="table-scroll"
              tabIndex={0}
              role="region"
              aria-label={t("Member usage breakdown", "تفصيل استخدام الأعضاء")}
            >
              <table>
                <thead>
                  <tr>
                    <th scope="col">{t("Member", "العضو")}</th>
                    <th scope="col">{t("Role", "الدور")}</th>
                    <th scope="col">{t("Departments", "الأقسام")}</th>
                    <th scope="col">{t("Words", "الكلمات")}</th>
                    <th scope="col">{t("Avg WPM", "السرعة")}</th>
                    <th scope="col">{t("Meetings", "الاجتماعات")}</th>
                    <th scope="col">{t("Time saved", "الوقت المُوفّر")}</th>
                    <th scope="col">{t("Last active", "آخر نشاط")}</th>
                  </tr>
                </thead>
                <tbody>
                  {usage.memberBreakdown.map((m) => (
                    <tr key={m.userId}>
                      <td>
                        <strong>{m.displayName}</strong>
                        {m.email ? (
                          <div style={{ fontSize: "0.75rem", color: "var(--muted)" }}>
                            <bdi>{m.email}</bdi>
                          </div>
                        ) : null}
                      </td>
                      <td>
                        <Badge>{formatRoleBadge(m.role, t)}</Badge>
                      </td>
                      <td>
                        {m.departments.length
                          ? m.departments.map((d) => d.name).join(", ")
                          : "—"}
                      </td>
                      <td>{formatNumber(m.words, locale)}</td>
                      <td>
                        {m.averageWpm > 0 ? formatNumber(m.averageWpm, locale) : "—"}
                      </td>
                      <td>
                        {formatNumber(m.meetings, locale)}
                        {m.meetingMinutes > 0
                          ? ` (${formatDurationMinutes(m.meetingMinutes, locale, t)})`
                          : ""}
                      </td>
                      <td>
                        {formatDurationMinutes(
                          m.estimatedTimeSavedMinutes,
                          locale,
                          t,
                        )}
                      </td>
                      <td>{formatDateTime(m.lastActiveAt, locale)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        )}
      </div>

      <div className="privacy-note">
        <Info size={16} aria-hidden="true" />
        <p>
          {t(
            "Usage analytics only show aggregate organization totals. Individual dictated text, meeting transcripts, audio recordings, and personal workspace activity are never displayed.",
            "تعرض تحليلات الاستخدام الإجماليات التراكمية للمؤسسة فقط. لا تُعرض أبدًا النصوص المُملاة أو نصوص الاجتماعات أو التسجيلات الصوتية أو نشاط المساحة الشخصية.",
          )}
        </p>
      </div>
    </>
  );
}
