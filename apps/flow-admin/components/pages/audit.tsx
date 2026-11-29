"use client";
import { useState } from "react";
import { Download, ShieldCheck } from "lucide-react";
import { usePortal } from "../context";
import {
  EmptyTable,
  PageHeading,
  Panel,
  Select,
  UnavailableButton,
} from "../ui";

export default function Audit() {
  const { t } = usePortal();
  const [period, setPeriod] = useState("30");
  return (
    <>
      <PageHeading
        title={t("Audit Logs", "سجلات التدقيق")}
        description={t(
          "A record of administrative activity in your organization.",
          "سجل النشاط الإداري في مؤسستك.",
        )}
        actions={
          <>
            <UnavailableButton>
              <Download size={16} />
              CSV
            </UnavailableButton>
            <UnavailableButton>
              <Download size={16} />
              JSON
            </UnavailableButton>
          </>
        }
      />
      <div className="filters">
        <Select
          label={t("Date range", "النطاق الزمني")}
          value={period}
          onChange={setPeriod}
          options={[
            { value: "7", label: t("Last 7 days", "آخر ٧ أيام") },
            { value: "30", label: t("Last 30 days", "آخر ٣٠ يومًا") },
            { value: "custom", label: t("Custom range", "نطاق مخصص") },
          ]}
        />
        <Select
          label={t("Event type", "نوع الحدث")}
          value="all"
          disabled
          options={[
            {
              value: "all",
              label: t("Event types unavailable", "أنواع الأحداث غير متاحة"),
            },
          ]}
        />
        <Select
          label={t("Outcome", "النتيجة")}
          value="all"
          disabled
          options={[
            {
              value: "all",
              label: t("Outcomes unavailable", "النتائج غير متاحة"),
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
      <Panel>
        <EmptyTable
          columns={[
            t("Timestamp", "الوقت"),
            t("Event", "الحدث"),
            t("Actor", "المستخدم"),
            t("Resource", "المورد"),
            t("Outcome", "النتيجة"),
          ]}
          title={t("Audit history is not connected", "سجل التدقيق غير متصل")}
          description={t(
            "Authorized organization events will appear here. Exports are unavailable until connected.",
            "ستظهر أحداث المؤسسة المصرح بها هنا. التصدير غير متاح قبل الاتصال.",
          )}
        />
        <div className="table-footer">
          <span>
            {t("No event data received", "لم يتم استلام بيانات أحداث")}
          </span>
          <div className="actions">
            <UnavailableButton>{t("Previous", "السابق")}</UnavailableButton>
            <UnavailableButton>{t("Next", "التالي")}</UnavailableButton>
          </div>
        </div>
      </Panel>
      <div className="privacy-note">
        <ShieldCheck size={17} />
        <p>
          {t(
            "Audit views must contain only your organization’s events. Secrets and private content are excluded.",
            "تقتصر سجلات التدقيق على أحداث مؤسستك، مع استبعاد الأسرار والمحتوى الخاص.",
          )}
        </p>
      </div>
    </>
  );
}
