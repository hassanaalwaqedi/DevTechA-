"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AudioLines,
  Building2,
  ChartNoAxesCombined,
  Clock3,
  CreditCard,
  Mail,
  Plus,
  ScrollText,
  Settings2,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react";
import {
  fetchOrganizationAuditEvents,
  fetchOrganizationUsage,
} from "@/lib/integration/bff-adapter";
import type {
  FlowAuditEventRecord,
  FlowUsageSummary,
} from "@/lib/integration/types";
import { ActivityChart } from "../activity-chart";
import { usePortal } from "../context";
import {
  computeDateRange,
  formatDateTime,
  formatDurationMinutes,
  formatNumber,
  formatPlanDisplay,
} from "../format";
import { Badge, Button, DataState, Metric, PageHeading, Panel } from "../ui";

export default function Home() {
  const { t, locale, integration } = usePortal();
  const org = integration.activeOrganization;
  const ent = integration.entitlement;

  const [usage, setUsage] = useState<FlowUsageSummary | null>(null);
  const [usageLoading, setUsageLoading] = useState(false);
  const [recentAudit, setRecentAudit] = useState<FlowAuditEventRecord[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);

  const canReadUsage = integration.allowedSections.includes("usage");
  const canReadAudit = integration.allowedSections.includes("audit-logs");

  useEffect(() => {
    if (!integration.connected || !org?.id) {
      setUsage(null);
      setRecentAudit([]);
      return;
    }
    const controller = new AbortController();

    if (canReadUsage) {
      setUsageLoading(true);
      const { fromUtc, toUtc } = computeDateRange("30d");
      void fetchOrganizationUsage(org.id, { fromUtc, toUtc }, controller.signal).then(
        (res) => {
          if (controller.signal.aborted) return;
          setUsageLoading(false);
          if (res.ok) setUsage(res.data);
        },
      );
    }

    if (canReadAudit) {
      setAuditLoading(true);
      void fetchOrganizationAuditEvents(
        org.id,
        { limit: 5, offset: 0 },
        controller.signal,
      ).then((res) => {
        if (controller.signal.aborted) return;
        setAuditLoading(false);
        if (res.ok) setRecentAudit(res.data.items);
      });
    }

    return () => controller.abort();
  }, [integration.connected, org?.id, canReadUsage, canReadAudit]);

  const sectionHref = (path: string) =>
    org?.slug ? `/orgs/${org.slug}${path}` : path;

  const memberMetric =
    org && typeof org.memberCount === "number"
      ? formatNumber(org.memberCount, locale)
      : null;
  const seatMetric = ent
    ? `${formatNumber(ent.seatsAssigned, locale)} / ${formatNumber(ent.seatLimit, locale)}`
    : org &&
        typeof org.seatsAssigned === "number" &&
        typeof org.seatLimit === "number"
      ? `${formatNumber(org.seatsAssigned, locale)} / ${formatNumber(org.seatLimit, locale)}`
      : null;
  const pendingMetric =
    org && typeof org.pendingInvitationCount === "number"
      ? formatNumber(org.pendingInvitationCount, locale)
      : null;

  const timeSavedMetric = usage
    ? formatDurationMinutes(usage.estimatedTimeSavedMinutes, locale, t)
    : usageLoading
      ? "…"
      : null;

  const planDisplay = formatPlanDisplay(
    ent?.planCode || org?.planCode,
    ent?.accessState || org?.accessState,
    ent?.trialEndsAt,
    locale,
    t,
  );
  const needsUpgrade =
    (ent?.accessState || org?.accessState) === "expired" ||
    (ent?.accessState || org?.accessState) === "trial";

  return (
    <>
      <PageHeading
        title={t("Home", "الرئيسية")}
        description={t(
          "A clear view of your team and workspace.",
          "نظرة واضحة على فريقك ومساحة عملك.",
        )}
      />
      {!integration.identity ? (
        <div className="notice">
          <span className="notice-icon">
            <Building2 size={20} />
          </span>
          <div>
            <strong>
              {t(
                "Sign in to manage your Flow workspace",
                "سجّل الدخول لإدارة مساحة عمل فلو",
              )}
            </strong>
            <p>
              {t(
                "Authenticate with your HIRZEXA Flow account to view organizations, roles, seats, usage, and billing.",
                "سجّل الدخول بحساب هيرزيكسا فلو لعرض المؤسسات والأدوار والمقاعد والاستخدام والفوترة.",
              )}
            </p>
          </div>
          <a href="/admin.flow/api/auth/login" className="button primary">
            {t("Sign in", "تسجيل الدخول")}
          </a>
        </div>
      ) : !org && integration.status === "connected" ? (
        <div className="notice">
          <span className="notice-icon">
            <Building2 size={20} />
          </span>
          <div>
            <strong>
              {t("Create your first organization", "أنشئ مؤسستك الأولى")}
            </strong>
            <p>
              {t(
                "Start a team workspace to invite members, assign roles, and manage seats.",
                "ابدأ مساحة عمل للفريق لدعوة الأعضاء وتعيين الأدوار وإدارة المقاعد.",
              )}
            </p>
          </div>
          <Button primary onClick={integration.openCreateOrganization}>
            <Plus size={16} />
            {t("Create organization", "إنشاء مؤسسة")}
          </Button>
        </div>
      ) : integration.errorMessage ? (
        <div className="notice">
          <span className="notice-icon">
            <Building2 size={20} />
          </span>
          <div>
            <strong>{t("Workspace sync notice", "تنبيه مزامنة مساحة العمل")}</strong>
            <p>{integration.errorMessage}</p>
          </div>
          <Button onClick={integration.refreshWorkspace}>
            {t("Retry", "إعادة المحاولة")}
          </Button>
        </div>
      ) : null}

      <Panel className="organization-summary">
        <div className="organization-identity">
          <span className="large-icon">
            <Building2 size={26} />
          </span>
          <div>
            <span className="eyebrow">{t("ORGANIZATION", "المؤسسة")}</span>
            <h2>{org?.name || t("Your organization", "مؤسستك")}</h2>
            <p>
              {org
                ? `${org.roleLabel} · ${org.slug || org.id}`
                : integration.identity
                  ? t("No organization selected", "لم يتم اختيار مؤسسة")
                  : t("Sign in to select an organization", "سجّل الدخول لاختيار مؤسسة")}
            </p>
          </div>
        </div>
        <div className="subscription-summary">
          <span className="eyebrow">
            {t("SUBSCRIPTION & TRIAL", "الاشتراك والتجربة")}
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <strong>{org ? planDisplay.planName : t("Not available", "غير متاح")}</strong>
            {org ? (
              <Badge variant={planDisplay.variant}>{planDisplay.stateLabel}</Badge>
            ) : null}
          </div>
          {planDisplay.detail ? (
            <small style={{ color: "var(--muted)", fontSize: "0.75rem" }}>
              {planDisplay.detail}
            </small>
          ) : null}
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 4 }}>
            <Link href={sectionHref("/billing")}>
              {needsUpgrade
                ? t("Upgrade workspace", "ترقية مساحة العمل")
                : t("View billing details", "عرض تفاصيل الفوترة")}
            </Link>
          </div>
        </div>
      </Panel>

      <div className="metrics four">
        <Metric
          label={t("Team members", "أعضاء الفريق")}
          icon={Users}
          value={memberMetric}
          hint={
            org
              ? t("Active organization members", "أعضاء المؤسسة النشطون")
              : undefined
          }
        />
        <Metric
          label={t("Assigned seats", "المقاعد المخصصة")}
          icon={UserCheck}
          value={seatMetric}
          hint={
            ent
              ? t(
                  `${formatNumber(ent.seatsAvailable, locale)} seats available`,
                  `${formatNumber(ent.seatsAvailable, locale)} مقاعد متاحة`,
                )
              : undefined
          }
        />
        <Metric
          label={t("Pending invitations", "الدعوات المعلقة")}
          icon={Mail}
          value={pendingMetric}
          hint={
            org
              ? t("Awaiting recipient acceptance", "بانتظار قبول المستلمين")
              : undefined
          }
        />
        <Metric
          label={t("Time saved (30d)", "الوقت المُوفّر (30 يومًا)")}
          icon={Sparkles}
          value={timeSavedMetric}
          hint={
            usage
              ? t(
                  `${formatNumber(usage.activeMembersCount, locale)} active members`,
                  `${formatNumber(usage.activeMembersCount, locale)} أعضاء نشطون`,
                )
              : t("Estimated from voice & meetings", "تقدير من الإملاء والاجتماعات")
          }
        />
      </div>

      <div className="grid-main">
        <Panel
          title={t("Usage overview (Last 30 days)", "نظرة عامة على الاستخدام (آخر 30 يومًا)")}
          description={t(
            "Team dictation and meeting activity, without private content.",
            "نشاط إملاء واجتماعات الفريق دون أي محتوى خاص.",
          )}
          action={
            <Link className="text-link" href={sectionHref("/usage")}>
              {t("View usage & leaderboard", "عرض الاستخدام والصدارة")}
            </Link>
          }
        >
          <div className="mini-metrics">
            <div>
              <AudioLines size={16} />
              <span>{t("Dictated words", "الكلمات المُملاة")}</span>
              <strong>
                {usage ? formatNumber(usage.totalWords, locale) : "—"}
              </strong>
            </div>
            <div>
              <Clock3 size={16} />
              <span>{t("Meeting usage", "استخدام الاجتماعات")}</span>
              <strong>
                {usage
                  ? `${formatNumber(usage.totalMeetings, locale)} · ${formatDurationMinutes(usage.totalMeetingMinutes, locale, t)}`
                  : "—"}
              </strong>
            </div>
          </div>
          {!integration.identity ? (
            <div className="chart-placeholder">
              <DataState
                compact
                title={t("Your activity will appear here", "سيظهر نشاطك هنا")}
                description={t(
                  "Sign in to view live organization dictation and meeting metrics.",
                  "سجّل الدخول لعرض إحصاءات إملاء واجتماعات المؤسسة المباشرة.",
                )}
              />
            </div>
          ) : !integration.connected || usageLoading ? (
            <DataState state="loading" />
          ) : (
            <ActivityChart series={usage?.dailySeries || []} compact />
          )}
        </Panel>

        <Panel
          title={t("Workspace shortcuts", "اختصارات مساحة العمل")}
          description={t(
            "Everyday administration, in one place.",
            "الإدارة اليومية في مكان واحد.",
          )}
        >
          <div className="shortcut-list">
            {[
              {
                href: sectionHref("/team"),
                icon: Users,
                title: t("Manage your team", "إدارة فريقك"),
                sub: t(
                  "Members, roles, departments and invitations",
                  "الأعضاء والأدوار والأقسام والدعوات",
                ),
              },
              {
                href: sectionHref("/usage"),
                icon: ChartNoAxesCombined,
                title: t("Usage & Team Leaderboard", "الاستخدام ولوحة الصدارة"),
                sub: t(
                  "Aggregate activity, adoption and CSV reports",
                  "النشاط الإجمالي والتبنّي وتقارير CSV",
                ),
              },
              {
                href: sectionHref("/billing"),
                icon: CreditCard,
                title: t("Billing & seats", "الفوترة والمقاعد"),
                sub: t(
                  "Subscription plan, seat count and invoices",
                  "خطة الاشتراك وعدد المقاعد والفواتير",
                ),
              },
              {
                href: sectionHref("/settings"),
                icon: Settings2,
                title: t("Organization settings", "إعدادات المؤسسة"),
                sub: t(
                  "Workspace profile and governance policies",
                  "ملف مساحة العمل وسياسات الحوكمة",
                ),
              },
            ].map((item) => (
              <Link href={item.href} key={item.href}>
                <span className="shortcut-icon">
                  <item.icon size={19} />
                </span>
                <span>
                  <strong>{item.title}</strong>
                  <small>{item.sub}</small>
                </span>
              </Link>
            ))}
          </div>
        </Panel>
      </div>

      <div className="two-columns">
        <Panel
          title={t("Pending invitations", "الدعوات المعلقة")}
          action={
            <Link className="text-link" href={`${sectionHref("/team")}?tab=invitations`}>
              {t("Manage", "إدارة")}
            </Link>
          }
        >
          {org ? (
            <div
              style={{
                padding: "18px 24px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <p>
                {typeof org.pendingInvitationCount === "number" &&
                org.pendingInvitationCount > 0
                  ? t(
                      `${formatNumber(org.pendingInvitationCount, locale)} pending invitations awaiting acceptance.`,
                      `${formatNumber(org.pendingInvitationCount, locale)} دعوات معلقة بانتظار القبول.`,
                    )
                  : t(
                      "No pending invitations for this organization.",
                      "لا توجد دعوات معلقة لهذه المؤسسة.",
                    )}
              </p>
              <Badge variant={integration.emailDeliveryConfigured ? "success" : "default"}>
                {integration.emailDeliveryConfigured
                  ? t("Email delivery active", "إرسال البريد مفعّل")
                  : t("Active", "نشط")}
              </Badge>
            </div>
          ) : (
            <DataState
              compact
              title={t("Sign in to view invitations", "سجّل الدخول لعرض الدعوات")}
            />
          )}
        </Panel>

        <Panel
          title={t("Recent audit activity", "أحدث نشاطات التدقيق")}
          action={
            <Link className="text-link" href={sectionHref("/audit-logs")}>
              {t("View audit logs", "عرض سجلات التدقيق")}
            </Link>
          }
        >
          {!integration.identity ? (
            <DataState
              compact
              title={t("Sign in to view audit events", "سجّل الدخول لعرض أحداث التدقيق")}
            />
          ) : !integration.connected || auditLoading ? (
            <DataState state="loading" />
          ) : recentAudit.length === 0 ? (
            <div style={{ padding: "18px 24px", color: "var(--muted)", fontSize: "0.85rem" }}>
              <ScrollText size={16} style={{ verticalAlign: "middle", marginInlineEnd: 8 }} />
              {t("No recent administrative events recorded.", "لا توجد أحداث إدارية مسجلة مؤخرًا.")}
            </div>
          ) : (
            <div className="activity-feed">
              {recentAudit.map((ev) => (
                <div className="activity-feed-item" key={ev.id}>
                  <div>
                    <strong>{locale === "ar" ? ev.summaryAr : ev.summaryEn}</strong>
                    <small>
                      {ev.actorDisplayName || ev.actorEmail || ev.actorRole} ·{" "}
                      {formatDateTime(ev.createdAt, locale)}
                    </small>
                  </div>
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
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </>
  );
}
