"use client";
import Link from "next/link";
import {
  AudioLines,
  Building2,
  ChartNoAxesCombined,
  Clock3,
  Mail,
  Settings2,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { usePortal } from "../context";
import { Badge, DataState, Metric, PageHeading, Panel } from "../ui";

export default function Home() {
  const { t } = usePortal();
  return (
    <>
      <PageHeading
        title={t("Home", "الرئيسية")}
        description={t(
          "A clear view of your team and workspace.",
          "نظرة واضحة على فريقك ومساحة عملك.",
        )}
      />
      <div className="notice">
        <span className="notice-icon">
          <Building2 size={20} />
        </span>
        <div>
          <strong>
            {t(
              "Your workspace is ready to connect",
              "مساحة عملك جاهزة للاتصال",
            )}
          </strong>
          <p>
            {t(
              "Organization data and management actions will be available once your Flow account is connected.",
              "ستتاح بيانات المؤسسة وإجراءات الإدارة بعد ربط حساب فلو.",
            )}
          </p>
        </div>
        <Badge>{t("Connection pending", "بانتظار الاتصال")}</Badge>
      </div>
      <Panel className="organization-summary">
        <div className="organization-identity">
          <span className="large-icon">
            <Building2 size={26} />
          </span>
          <div>
            <span className="eyebrow">{t("ORGANIZATION", "المؤسسة")}</span>
            <h2>{t("Your organization", "مؤسستك")}</h2>
            <p>{t("No organization selected", "لم يتم اختيار مؤسسة")}</p>
          </div>
        </div>
        <div className="subscription-summary">
          <span className="eyebrow">
            {t("SUBSCRIPTION & TRIAL", "الاشتراك والتجربة")}
          </span>
          <strong>{t("Not available", "غير متاح")}</strong>
          <Link href="/billing">
            {t("View billing details", "عرض تفاصيل الفوترة")}
          </Link>
        </div>
      </Panel>
      <div className="metrics four">
        <Metric label={t("Team members", "أعضاء الفريق")} icon={Users} />
        <Metric
          label={t("Assigned seats", "المقاعد المخصصة")}
          icon={UserCheck}
        />
        <Metric
          label={t("Pending invitations", "الدعوات المعلقة")}
          icon={Mail}
        />
        <Metric
          label={t("Join requests", "طلبات الانضمام")}
          icon={UserPlus}
          hint={t("Availability not confirmed", "لم يتم تأكيد الإتاحة")}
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
                "No usage data has been received. No estimates are shown.",
                "لم يتم استلام بيانات استخدام. لا يتم عرض تقديرات.",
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
                href: "/team",
                icon: Users,
                title: t("Manage your team", "إدارة فريقك"),
                sub: t(
                  "Members, invitations and seats",
                  "الأعضاء والدعوات والمقاعد",
                ),
              },
              {
                href: "/settings",
                icon: Settings2,
                title: t("Organization settings", "إعدادات المؤسسة"),
                sub: t(
                  "Policies and workspace controls",
                  "السياسات وضوابط مساحة العمل",
                ),
              },
              {
                href: "/usage",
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
          <DataState
            compact
            title={t("Invitations not connected", "الدعوات غير متصلة")}
          />
        </Panel>
        <Panel title={t("Join requests", "طلبات الانضمام")}>
          <DataState
            compact
            title={t("Join requests unavailable", "طلبات الانضمام غير متاحة")}
            description={t(
              "Requests will appear if this feature is supported for your organization.",
              "ستظهر الطلبات إذا كانت الميزة مدعومة لمؤسستك.",
            )}
          />
        </Panel>
      </div>
    </>
  );
}
