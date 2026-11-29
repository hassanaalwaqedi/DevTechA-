"use client";
import { useState } from "react";
import { AudioLines, Download, Timer, TrendingUp, Users } from "lucide-react";
import { usePortal } from "../context";
import {
  DataState,
  EmptyTable,
  Metric,
  PageHeading,
  Panel,
  Select,
  Tabs,
  UnavailableButton,
} from "../ui";

export default function Usage() {
  const { t } = usePortal();
  const [tab, setTab] = useState("overview");
  const [period, setPeriod] = useState("30");
  const [application, setApplication] = useState("all");
  return (
    <>
      <PageHeading
        title={t("Usage", "الاستخدام")}
        description={t(
          "Understand how your organization uses Flow.",
          "تعرّف على كيفية استخدام مؤسستك لفلو.",
        )}
        actions={
          <UnavailableButton>
            <Download size={16} />
            {t("Export report", "تصدير التقرير")}
          </UnavailableButton>
        }
      />
      <Tabs
        label={t("Usage views", "طرق عرض الاستخدام")}
        value={tab}
        onChange={setTab}
        items={[
          { value: "overview", label: t("Overview", "نظرة عامة") },
          { value: "impact", label: t("Impact", "الأثر") },
          { value: "members", label: t("Team Members", "أعضاء الفريق") },
        ]}
      />
      <div className="filters">
        <Select
          label={t("Date range", "النطاق الزمني")}
          value={period}
          onChange={setPeriod}
          options={[
            { value: "7", label: t("Last 7 days", "آخر ٧ أيام") },
            { value: "30", label: t("Last 30 days", "آخر ٣٠ يومًا") },
            { value: "90", label: t("Last 90 days", "آخر ٩٠ يومًا") },
            { value: "custom", label: t("Custom range", "نطاق مخصص") },
          ]}
        />
        <Select
          label={t("Application", "التطبيق")}
          value={application}
          onChange={setApplication}
          options={[
            { value: "all", label: t("All applications", "جميع التطبيقات") },
            { value: "dictation", label: t("Dictation", "الإملاء") },
            { value: "notetaker", label: t("Notetaker", "تدوين الاجتماعات") },
          ]}
        />
        <Select
          label={t("Member", "العضو")}
          value="all"
          disabled
          options={[
            {
              value: "all",
              label: t("Members unavailable", "الأعضاء غير متاحين"),
            },
          ]}
        />
        <Select
          label={t("Department", "القسم")}
          value="all"
          disabled
          options={[
            {
              value: "all",
              label: t("Departments unavailable", "الأقسام غير متاحة"),
            },
          ]}
        />
      </div>
      {period === "custom" ? (
        <div className="custom-dates">
          <label>
            {t("From", "من")}
            <input type="date" />
          </label>
          <label>
            {t("To", "إلى")}
            <input type="date" />
          </label>
        </div>
      ) : null}
      <p className="filter-note">
        {t(
          "Filters are ready. Reports and exports need a connected organization.",
          "عوامل التصفية جاهزة. تتطلب التقارير والتصدير مؤسسة متصلة.",
        )}
      </p>
      <div
        role="tabpanel"
        id="portal-tab-panel"
        aria-label={t(
          tab === "impact"
            ? "Impact"
            : tab === "members"
              ? "Team Members"
              : "Overview",
          tab === "impact"
            ? "الأثر"
            : tab === "members"
              ? "أعضاء الفريق"
              : "نظرة عامة",
        )}
      >
        {tab === "members" ? (
          <Panel
            title={t("Team activity", "نشاط الفريق")}
            description={t(
              "Aggregate activity by member, where permitted.",
              "النشاط الإجمالي حسب العضو، حيثما يُسمح.",
            )}
          >
            <EmptyTable
              columns={[
                t("Member", "العضو"),
                t("Department", "القسم"),
                t("Dictated words", "الكلمات المُملاة"),
                t("Meeting usage", "استخدام الاجتماعات"),
                t("Last active", "آخر نشاط"),
              ]}
              title={t(
                "Member reporting is not connected",
                "تقارير الأعضاء غير متصلة",
              )}
            />
          </Panel>
        ) : (
          <>
            <div className="metrics four">
              <Metric
                label={t("Dictated words", "الكلمات المُملاة")}
                icon={AudioLines}
              />
              <Metric
                label={t("Active members", "الأعضاء النشطون")}
                icon={Users}
              />
              <Metric
                label={t("Meeting usage", "استخدام الاجتماعات")}
                icon={Timer}
              />
              <Metric
                label={t("Product adoption", "تبنّي المنتج")}
                icon={TrendingUp}
              />
            </div>
            <Panel
              title={t(
                tab === "impact" ? "Organization impact" : "Activity over time",
                tab === "impact"
                  ? "أثر الاستخدام على المؤسسة"
                  : "النشاط عبر الوقت",
              )}
              description={t(
                tab === "impact"
                  ? "Only verified adoption metrics will be shown. No estimated time savings."
                  : "Dictation and meeting activity for the selected period.",
                tab === "impact"
                  ? "ستظهر مقاييس التبنّي الموثقة فقط، دون تقديرات للوقت الموفّر."
                  : "نشاط الإملاء والاجتماعات للفترة المحددة.",
              )}
            >
              <div className="chart-placeholder large">
                <DataState
                  title={t(
                    "No activity data connected",
                    "لم يتم ربط بيانات النشاط",
                  )}
                  description={t(
                    "Charts will use real, aggregate usage. Private content is never part of this view.",
                    "ستستخدم الرسوم بيانات استخدام إجمالية فعلية. لن يظهر المحتوى الخاص هنا.",
                  )}
                />
              </div>
            </Panel>
            <div className="two-columns">
              <Panel title={t("By application", "حسب التطبيق")}>
                <DataState compact />
              </Panel>
              <Panel title={t("By department", "حسب القسم")}>
                <DataState compact />
              </Panel>
            </div>
          </>
        )}
      </div>
      <div className="privacy-note">
        <Users size={16} />
        <p>
          {t(
            "Usage reports exclude dictated text, email content, recordings and meeting transcripts.",
            "تستثني تقارير الاستخدام النصوص المُملاة ومحتوى البريد والتسجيلات ونصوص الاجتماعات.",
          )}
        </p>
      </div>
    </>
  );
}
