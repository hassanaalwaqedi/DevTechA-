"use client";
import Link from "next/link";
import {
  AudioLines,
  Building2,
  ChartNoAxesCombined,
  Clock3,
  Mail,
  Plus,
  Settings2,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { usePortal } from "../context";
import { Badge, Button, DataState, Metric, PageHeading, Panel } from "../ui";

export default function Home() {
  const { t, locale, integration } = usePortal();
  const org = integration.activeOrganization;
  const ent = integration.entitlement;
  const fmt = (n: number) => new Intl.NumberFormat(locale).format(n);

  const memberMetric =
    org && typeof org.memberCount === "number" ? fmt(org.memberCount) : null;
  const seatMetric = ent
    ? `${fmt(ent.seatsAssigned)} / ${fmt(ent.seatLimit)}`
    : org &&
        typeof org.seatsAssigned === "number" &&
        typeof org.seatLimit === "number"
      ? `${fmt(org.seatsAssigned)} / ${fmt(org.seatLimit)}`
      : null;
  const pendingMetric =
    org && typeof org.pendingInvitationCount === "number"
      ? fmt(org.pendingInvitationCount)
      : null;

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
                "Authenticate with your HIRZEXA Flow account to view organizations, roles, seats, and team invitations.",
                "سجّل الدخول بحساب هيرزيكسا فلو لعرض المؤسسات والأدوار والمقاعد ودعوات الفريق.",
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
          <strong>
            {ent
              ? `${ent.planCode} · ${ent.accessState}`
              : org?.planCode
                ? `${org.planCode}${org.accessState ? ` · ${org.accessState}` : ""}`
                : t("Not available", "غير متاح")}
          </strong>
          <Link href="/billing">
            {t("View billing details", "عرض تفاصيل الفوترة")}
          </Link>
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
                  `${fmt(ent.seatsAvailable)} seats available`,
                  `${fmt(ent.seatsAvailable)} مقاعد متاحة`,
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
          label={t("Join requests", "طلبات الانضمام")}
          icon={UserPlus}
          hint={t("Not enabled in current contract", "غير مفعّلة في العقد الحالي")}
        />
      </div>
      <div className="grid-main">
        <Panel
          title={t("Usage overview", "نظرة عامة على الاستخدام")}
          description={t(
            "Team activity, without private content.",
            "نشاط الفريق دون المحتوى الخاص.",
          )}
          action={
            <Link className="text-link" href="/usage">
              {t("View usage", "عرض الاستخدام")}
            </Link>
          }
        >
          <div className="mini-metrics">
            <div>
              <AudioLines size={16} />
              <span>{t("Dictated words", "الكلمات المُملاة")}</span>
              <strong>—</strong>
            </div>
            <div>
              <Clock3 size={16} />
              <span>{t("Meeting usage", "استخدام الاجتماعات")}</span>
              <strong>—</strong>
            </div>
          </div>
          <div className="chart-placeholder">
            <DataState
              compact
              title={t("Your activity will appear here", "سيظهر نشاطك هنا")}
              description={t(
                "Aggregate usage charts populate as team members dictate in organization context.",
                "تظهر مخططات الاستخدام الإجمالية مع استخدام أعضاء الفريق لمساحة عمل المؤسسة.",
              )}
            />
          </div>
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
                href: org?.slug ? `/orgs/${org.slug}/team` : "/team",
                icon: Users,
                title: t("Manage your team", "إدارة فريقك"),
                sub: t(
                  "Members, invitations and seats",
                  "الأعضاء والدعوات والمقاعد",
                ),
              },
              {
                href: org?.slug ? `/orgs/${org.slug}/settings` : "/settings",
                icon: Settings2,
                title: t("Organization settings", "إعدادات المؤسسة"),
                sub: t(
                  "Policies and workspace controls",
                  "السياسات وضوابط مساحة العمل",
                ),
              },
              {
                href: org?.slug ? `/orgs/${org.slug}/usage` : "/usage",
                icon: ChartNoAxesCombined,
                title: t("Explore usage", "استكشاف الاستخدام"),
                sub: t(
                  "Aggregate activity and adoption",
                  "النشاط الإجمالي والتبنّي",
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
            <Link className="text-link" href="/team?tab=invitations">
              {t("Manage", "إدارة")}
            </Link>
          }
        >
          {org ? (
            <div style={{ padding: "18px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
              <p>
                {typeof org.pendingInvitationCount === "number" &&
                org.pendingInvitationCount > 0
                  ? t(
                      `${fmt(org.pendingInvitationCount)} pending invitations awaiting acceptance.`,
                      `${fmt(org.pendingInvitationCount)} دعوات معلقة بانتظار القبول.`,
                    )
                  : t(
                      "No pending invitations for this organization.",
                      "لا توجد دعوات معلقة لهذه المؤسسة.",
                    )}
              </p>
              <Badge>
                {integration.emailDeliveryConfigured
                  ? t("Email delivery active", "البريد الإلكتروني مفعّل")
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
        <Panel title={t("Join requests", "طلبات الانضمام")}>
          <DataState
            compact
            title={t("Join requests unavailable", "طلبات الانضمام غير متاحة")}
            description={t(
              "Invitations are sent directly by organization owners and admins.",
              "تُرسل الدعوات مباشرة بواسطة مالكي المؤسسة ومسؤوليها.",
            )}
          />
        </Panel>
      </div>
    </>
  );
}
