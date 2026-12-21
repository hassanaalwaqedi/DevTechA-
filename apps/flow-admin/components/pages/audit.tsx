"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, FileText, RefreshCw, ShieldCheck } from "lucide-react";
import { exportAuditReportPdf } from "@/lib/export/pdf-report";
import {
  buildAuditExportUrl,
  fetchAuditEventsForPdfExport,
  fetchOrganizationAuditEvents,
} from "@/lib/integration/bff-adapter";
import type { FlowAuditEventRecord } from "@/lib/integration/types";
import { usePortal } from "../context";
import {
  computeDateRange,
  formatDateTime,
  formatNumber,
  formatRoleBadge,
} from "../format";
import {
  Badge,
  Button,
  DataState,
  EmptyTable,
  PageHeading,
  Panel,
  Select,
} from "../ui";

const PAGE_SIZE = 30;

export default function Audit() {
  const { t, locale, integration } = usePortal();
  const org = integration.activeOrganization;

  const [range, setRange] = useState<"7d" | "30d" | "90d" | "custom">("30d");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [eventType, setEventType] = useState("all");
  const [outcome, setOutcome] = useState("all");
  const [offset, setOffset] = useState(0);
  const [refreshTick, setRefreshTick] = useState(0);

  const [items, setItems] = useState<FlowAuditEventRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dateParams = useMemo(
    () => computeDateRange(range, customFrom, customTo),
    [range, customFrom, customTo],
  );

  // Reset pagination whenever filters change
  useEffect(() => {
    setOffset(0);
  }, [range, customFrom, customTo, eventType, outcome, org?.id]);

  useEffect(() => {
    if (!integration.connected || !org?.id) {
      setItems([]);
      setTotal(0);
      setError(null);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    void fetchOrganizationAuditEvents(
      org.id,
      {
        eventType,
        outcome,
        fromUtc: dateParams.fromUtc,
        toUtc: dateParams.toUtc,
        limit: PAGE_SIZE,
        offset,
      },
      controller.signal,
    ).then((res) => {
      if (controller.signal.aborted) return;
      setLoading(false);
      if (!res.ok) {
        setItems([]);
        setTotal(0);
        setError(res.error.message);
        return;
      }
      setItems(res.data.items);
      setTotal(res.data.total);
    });
    return () => controller.abort();
  }, [
    integration.connected,
    org?.id,
    eventType,
    outcome,
    dateParams.fromUtc,
    dateParams.toUtc,
    offset,
    refreshTick,
  ]);

  const csvExportUrl =
    integration.connected && org?.id
      ? buildAuditExportUrl(org.id, {
          format: "csv",
          eventType,
          outcome,
          fromUtc: dateParams.fromUtc,
          toUtc: dateParams.toUtc,
        })
      : null;

  const jsonExportUrl =
    integration.connected && org?.id
      ? buildAuditExportUrl(org.id, {
          format: "json",
          eventType,
          outcome,
          fromUtc: dateParams.fromUtc,
          toUtc: dateParams.toUtc,
        })
      : null;

  const startRow = total === 0 ? 0 : offset + 1;
  const endRow = Math.min(total, offset + items.length);

  const rangeLabels: Record<typeof range, string> = {
    "7d": t("Last 7 days", "آخر 7 أيام"),
    "30d": t("Last 30 days", "آخر 30 يومًا"),
    "90d": t("Last 90 days", "آخر 90 يومًا"),
    custom: t("Custom range", "فترة مخصصة"),
  };

  async function handleExportPdf() {
    if (!org?.id || exportingPdf) return;
    setExportingPdf(true);
    const res = await fetchAuditEventsForPdfExport(org.id, {
      eventType,
      outcome,
      fromUtc: dateParams.fromUtc,
      toUtc: dateParams.toUtc,
      limit: 500,
    });
    setExportingPdf(false);
    const exportItems = res.ok ? res.data : items;
    exportAuditReportPdf({
      organization: org,
      events: exportItems,
      locale,
      rangeLabel: rangeLabels[range],
      eventTypeLabel:
        eventType === "all" ? t("All events", "كل الأحداث") : eventType,
      outcomeLabel:
        outcome === "all"
          ? t("All outcomes", "كل النتائج")
          : outcome === "succeeded"
            ? t("Succeeded", "ناجح")
            : outcome === "denied"
              ? t("Denied", "مرفوض")
              : t("Failed", "فشل"),
      retentionDays: integration.policy?.auditRetentionDays,
    });
  }

  return (
    <>
      <PageHeading
        title={t("Audit Logs", "سجلات التدقيق")}
        description={t(
          "A security and governance record of administrative actions in your organization.",
          "سجل أمني وحوكمي للإجراءات الإدارية والتغييرات في مؤسستك.",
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
              disabled={!integration.connected || !org || exportingPdf}
              onClick={handleExportPdf}
            >
              <FileText size={16} />
              {exportingPdf
                ? t("Preparing PDF…", "جارٍ تجهيز PDF…")
                : t("Export PDF", "تصدير PDF")}
            </Button>
            {csvExportUrl ? (
              <a href={csvExportUrl} download className="button">
                <Download size={15} />
                CSV
              </a>
            ) : (
              <Button disabled>
                <Download size={15} />
                CSV
              </Button>
            )}
            {jsonExportUrl ? (
              <a href={jsonExportUrl} download className="button">
                <Download size={15} />
                JSON
              </a>
            ) : (
              <Button disabled>
                <Download size={15} />
                JSON
              </Button>
            )}
          </>
        }
      />

      <Panel>
        <div className="table-toolbar">
          <div className="filters">
            <Select
              label={t("Date range", "الفترة الزمنية")}
              value={range}
              onChange={(v) => setRange(v as typeof range)}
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
              label={t("Event type", "نوع الحدث")}
              value={eventType}
              onChange={setEventType}
              options={[
                { value: "all", label: t("All events", "كل الأحداث") },
                { value: "organization.created", label: t("Organization created", "إنشاء مؤسسة") },
                { value: "organization.updated", label: t("Organization updated", "تحديث المؤسسة") },
                { value: "organization.archived", label: t("Organization archived", "أرشفة المؤسسة") },
                { value: "organization.ownership_transferred", label: t("Ownership transferred", "نقل الملكية") },
                { value: "invitation.created", label: t("Invitation sent", "إرسال دعوة") },
                { value: "invitation.accepted", label: t("Invitation accepted", "قبول دعوة") },
                { value: "invitation.revoked", label: t("Invitation revoked", "إلغاء دعوة") },
                { value: "member.role_updated", label: t("Member role changed", "تغيير دور عضو") },
                { value: "member.suspended", label: t("Member suspended", "إيقاف عضو") },
                { value: "member.reactivated", label: t("Member reactivated", "إعادة تفعيل عضو") },
                { value: "member.removed", label: t("Member removed", "إزالة عضو") },
                { value: "department.created", label: t("Department created", "إنشاء قسم") },
                { value: "department.deleted", label: t("Department deleted", "حذف قسم") },
                { value: "policy.updated", label: t("Policy updated", "تحديث السياسة") },
                { value: "seat.assigned", label: t("Seat assigned", "تخصيص مقعد") },
                { value: "seat.released", label: t("Seat released", "تحرير مقعد") },
                { value: "audit.exported", label: t("Audit log exported", "تصدير سجل التدقيق") },
              ]}
            />
            <Select
              label={t("Outcome", "النتيجة")}
              value={outcome}
              onChange={setOutcome}
              options={[
                { value: "all", label: t("All outcomes", "كل النتائج") },
                { value: "succeeded", label: t("Succeeded", "ناجح") },
                { value: "denied", label: t("Denied", "مرفوض") },
                { value: "failed", label: t("Failed", "فشل") },
              ]}
            />
          </div>
        </div>

        {!integration.identity ? (
          <EmptyTable
            columns={[
              t("Timestamp", "الوقت"),
              t("Event", "الحدث"),
              t("Actor", "المنفّذ"),
              t("Target", "الهدف"),
              t("Outcome", "النتيجة"),
            ]}
            title={t("Sign in to view audit logs", "سجّل الدخول لعرض سجلات التدقيق")}
            description={t(
              "Security and administrative events will appear here after connecting your organization.",
              "ستظهر الأحداث الأمنية والإدارية هنا بعد ربط مؤسستك.",
            )}
          />
        ) : integration.status === "error" ? (
          <DataState
            state="error"
            description={integration.errorMessage || undefined}
            retry={integration.refreshWorkspace}
          />
        ) : !integration.connected || loading ? (
          <DataState state="loading" />
        ) : error ? (
          <DataState
            state="error"
            description={error}
            retry={() => setRefreshTick((n) => n + 1)}
          />
        ) : items.length === 0 ? (
          <EmptyTable
            columns={[
              t("Timestamp", "الوقت"),
              t("Event", "الحدث"),
              t("Actor", "المنفّذ"),
              t("Target", "الهدف"),
              t("Outcome", "النتيجة"),
            ]}
            title={t("No audit events found", "لم يتم العثور على أحداث تدقيق")}
            description={t(
              "Try widening the date range or clearing the event filters.",
              "جرّب توسيع النطاق الزمني أو إزالة عوامل تصفية الأحداث.",
            )}
          />
        ) : (
          <div
            className="table-scroll"
            tabIndex={0}
            role="region"
            aria-label={t("Audit log records", "سجلات التدقيق")}
          >
            <table>
              <thead>
                <tr>
                  <th scope="col">{t("Timestamp", "الوقت")}</th>
                  <th scope="col">{t("Event", "الحدث")}</th>
                  <th scope="col">{t("Actor", "المنفّذ")}</th>
                  <th scope="col">{t("Target", "الهدف")}</th>
                  <th scope="col">{t("Outcome", "النتيجة")}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((ev) => (
                  <tr key={ev.id}>
                    <td style={{ fontVariantNumeric: "tabular-nums" }}>
                      {formatDateTime(ev.createdAt, locale)}
                    </td>
                    <td>
                      <strong>
                        {locale === "ar" ? ev.summaryAr : ev.summaryEn}
                      </strong>
                      <div style={{ marginTop: 3 }}>
                        <code style={{ fontSize: "0.72rem", color: "var(--muted)" }}>
                          {ev.eventType}
                        </code>
                      </div>
                    </td>
                    <td>
                      <strong>
                        {ev.actorDisplayName || ev.actorEmail || t("System", "النظام")}
                      </strong>
                      <div style={{ fontSize: "0.75rem", color: "var(--muted)" }}>
                        {ev.actorEmail ? <bdi>{ev.actorEmail}</bdi> : null}
                        {ev.actorEmail ? " · " : ""}
                        {formatRoleBadge(ev.actorRole, t)}
                      </div>
                    </td>
                    <td>
                      <span>{ev.targetType}</span>
                      <div style={{ fontSize: "0.72rem", color: "var(--muted)" }}>
                        <code>{ev.targetId.slice(0, 14)}</code>
                      </div>
                    </td>
                    <td>
                      <Badge
                        variant={
                          ev.outcome === "succeeded"
                            ? "success"
                            : ev.outcome === "denied"
                              ? "warning"
                              : "danger"
                        }
                      >
                        {ev.outcome === "succeeded"
                          ? t("Succeeded", "ناجح")
                          : ev.outcome === "denied"
                            ? t("Denied", "مرفوض")
                            : t("Failed", "فشل")}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="table-footer">
          <span>
            {total > 0
              ? t(
                  `Showing ${formatNumber(startRow, locale)}–${formatNumber(endRow, locale)} of ${formatNumber(total, locale)} events`,
                  `عرض ${formatNumber(startRow, locale)}–${formatNumber(endRow, locale)} من أصل ${formatNumber(total, locale)} حدث`,
                )
              : t("No events to display", "لا توجد أحداث للعرض")}
          </span>
          <div className="actions">
            <Button
              disabled={offset === 0 || loading}
              onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
            >
              {t("Previous", "السابق")}
            </Button>
            <Button
              disabled={offset + PAGE_SIZE >= total || loading}
              onClick={() => setOffset(offset + PAGE_SIZE)}
            >
              {t("Next", "التالي")}
            </Button>
          </div>
        </div>
      </Panel>

      <div className="privacy-note">
        <ShieldCheck size={16} aria-hidden="true" />
        <p>
          {t(
            `Audit events are retained for ${integration.policy ? formatNumber(integration.policy.auditRetentionDays, locale) : "365"} days and exclude all private transcripts, audio, and personal workspaces.`,
            `تُحفظ سجلات التدقيق لمدة ${integration.policy ? formatNumber(integration.policy.auditRetentionDays, locale) : "365"} يومًا وتستبعد جميع النصوص الخاصة والصوتيات والمساحات الشخصية.`,
          )}
        </p>
      </div>
    </>
  );
}
