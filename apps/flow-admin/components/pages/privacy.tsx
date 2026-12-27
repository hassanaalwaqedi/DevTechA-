"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ExternalLink,
  FileCheck2,
  Lock,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { updateOrganizationPolicy } from "@/lib/integration/bff-adapter";
import { usePortal } from "../context";
import { formatNumber } from "../format";
import { Badge, Button, PageHeading, Panel, SwitchToggle } from "../ui";

export default function Privacy() {
  const { t, locale, integration } = usePortal();
  const org = integration.activeOrganization;
  const policy = integration.policy;
  const canUpdatePolicy = integration.myPermissions.includes("policies:update");

  const [savingToggle, setSavingToggle] = useState(false);
  const [feedback, setFeedback] = useState<{
    text: string;
    isError?: boolean;
  } | null>(null);

  const sectionHref = (path: string) =>
    org?.slug ? `/orgs/${org.slug}${path}` : path;

  async function handleToggleExternalSharing(next: boolean) {
    if (!org?.id || !canUpdatePolicy) return;
    setSavingToggle(true);
    setFeedback(null);
    const res = await updateOrganizationPolicy(org.id, {
      allow_external_meeting_sharing: next,
    });
    setSavingToggle(false);
    if (!res.ok) {
      setFeedback({ text: res.error.message, isError: true });
      return;
    }
    integration.setPolicyLocal(res.data);
    setFeedback({
      text: next
        ? t(
            "External meeting note sharing enabled.",
            "تم تفعيل المشاركة الخارجية لملاحظات الاجتماعات.",
          )
        : t(
            "External meeting note sharing disabled.",
            "تم تعطيل المشاركة الخارجية لملاحظات الاجتماعات.",
          ),
    });
  }

  async function handleToggleMcpAccess(next: boolean) {
    if (!org?.id || !canUpdatePolicy) return;
    setSavingToggle(true);
    setFeedback(null);
    const res = await updateOrganizationPolicy(org.id, {
      allow_mcp_access: next,
    });
    setSavingToggle(false);
    if (!res.ok) {
      setFeedback({ text: res.error.message, isError: true });
      return;
    }
    integration.setPolicyLocal(res.data);
    setFeedback({
      text: next
        ? t(
            "MCP access enabled for team-scoped meetings across all team members.",
            "تم تفعيل وصول MCP لاجتماعات الفريق لجميع أعضاء الفريق.",
          )
        : t(
            "MCP access disabled for team-scoped meetings across all team members.",
            "تم تعطيل وصول MCP لاجتماعات الفريق لجميع أعضاء الفريق.",
          ),
    });
  }

  return (
    <>
      <PageHeading
        title={t("Privacy & Data Governance", "الخصوصية وحوكمة البيانات")}
        description={t(
          "Live privacy guarantees, data boundaries, and legal commitments for your organization.",
          "ضمانات الخصوصية المباشرة وحدود البيانات والالتزامات القانونية لمؤسستك.",
        )}
      />

      {feedback ? (
        <div
          className={`toast-banner${feedback.isError ? " is-error" : ""}`}
          role={feedback.isError ? "alert" : "status"}
        >
          <span>{feedback.text}</span>
          <Button small onClick={() => setFeedback(null)}>
            {t("Dismiss", "إغلاق")}
          </Button>
        </div>
      ) : null}

      <Panel
        title={t("Active organization privacy policy", "سياسة خصوصية المؤسسة النشطة")}
        description={t(
          "Live security and privacy settings enforced across every member's desktop app.",
          "إعدادات الأمان والخصوصية المطبّقة مباشرة على تطبيق سطح المكتب لكل عضو.",
        )}
        action={
          policy ? (
            <Badge variant="success">
              {t(`Policy v${policy.policyVersion}`, `السياسة v${policy.policyVersion}`)}
            </Badge>
          ) : undefined
        }
      >
        <div className="setting-rows">
          <div className="setting-row">
            <div>
              <h3>{t("Zero Data Training", "عدم التدريب على البيانات")}</h3>
              <p>
                {t(
                  "Audio, dictated text, and meeting notes from your organization are permanently excluded from AI model training.",
                  "تُستبعد الصوتيات والنصوص المُملاة وملاحظات اجتماعات مؤسستك بشكل دائم من تدريب نماذج الذكاء الاصطناعي.",
                )}
              </p>
            </div>
            <Badge variant="success">
              <Lock size={12} />
              {t("Always enforced", "مُفعّل دائمًا")}
            </Badge>
          </div>

          <div className="setting-row">
            <div>
              <h3>
                {t(
                  "External meeting note sharing",
                  "المشاركة الخارجية لملاحظات الاجتماعات",
                )}
              </h3>
              <p>
                {t(
                  "Allows team members to create public share links or email shared notes to external recipients.",
                  "يتيح لأعضاء الفريق إنشاء روابط مشاركة عامة أو إرسال ملاحظات بالبريد لمستلمين خارجيين.",
                )}
              </p>
            </div>
            {policy ? (
              canUpdatePolicy ? (
                <SwitchToggle
                  checked={policy.allowExternalMeetingSharing}
                  disabled={savingToggle}
                  onChange={handleToggleExternalSharing}
                  label={t(
                    "Allow external meeting sharing",
                    "السماح بالمشاركة الخارجية لملاحظات الاجتماعات",
                  )}
                />
              ) : (
                <Badge
                  variant={policy.allowExternalMeetingSharing ? "success" : "warning"}
                >
                  {policy.allowExternalMeetingSharing
                    ? t("Allowed", "مسموح")
                    : t("Restricted", "مقيّد")}
                </Badge>
              )
            ) : (
              <Badge>{t("Sign in to view", "سجّل الدخول للعرض")}</Badge>
            )}
          </div>

          <div className="setting-row">
            <div>
              <h3>
                {t(
                  "AI app access (MCP) for team meetings",
                  "وصول تطبيقات الذكاء الاصطناعي (MCP) لاجتماعات الفريق",
                )}
              </h3>
              <p>
                {t(
                  "Applies to all team members. Allows each member's connected AI apps (ChatGPT, Claude, Gemini, Cursor) to read only the team-scoped meetings that member owns — never other members' meetings. Requires external meeting note sharing to also be enabled.",
                  "ينطبق على جميع أعضاء الفريق. يتيح لتطبيقات الذكاء الاصطناعي المرتبطة لكل عضو (ChatGPT وClaude وGemini وCursor) قراءة اجتماعات الفريق التي يملكها ذلك العضو فقط — ولا يمكنها أبدًا قراءة اجتماعات الأعضاء الآخرين. يتطلب أيضًا تفعيل المشاركة الخارجية لملاحظات الاجتماعات.",
                )}
              </p>
            </div>
            {policy ? (
              canUpdatePolicy ? (
                <SwitchToggle
                  checked={policy.allowMcpAccess}
                  disabled={savingToggle}
                  onChange={handleToggleMcpAccess}
                  label={t(
                    "Allow MCP access for team meetings",
                    "السماح بوصول MCP لاجتماعات الفريق",
                  )}
                />
              ) : (
                <Badge
                  variant={policy.allowMcpAccess ? "success" : "warning"}
                >
                  {policy.allowMcpAccess
                    ? t("Allowed", "مسموح")
                    : t("Restricted", "مقيّد")}
                </Badge>
              )
            ) : (
              <Badge>{t("Sign in to view", "سجّل الدخول للعرض")}</Badge>
            )}
          </div>

          <div className="setting-row">
            <div>
              <h3>{t("Audit log retention", "مدة حفظ سجلات التدقيق")}</h3>
              <p>
                {t(
                  "Administrative security events are retained and exportable as CSV or JSON.",
                  "تُحفظ أحداث الأمان الإدارية وتبقى قابلة للتصدير بصيغة CSV أو JSON.",
                )}
              </p>
            </div>
            <div className="actions">
              <Badge>
                {policy
                  ? t(
                      `${formatNumber(policy.auditRetentionDays, locale)} days`,
                      `${formatNumber(policy.auditRetentionDays, locale)} يومًا`,
                    )
                  : "—"}
              </Badge>
              <Link className="text-link" href={sectionHref("/settings")}>
                {t("Configure", "تعديل")}
              </Link>
            </div>
          </div>

          <div className="setting-row">
            <div>
              <h3>{t("Personal workspace isolation", "عزل المساحة الشخصية")}</h3>
              <p>
                {t(
                  "Organization admins can only view aggregate usage counts and audit metadata. Personal dictations, private transcripts, and raw audio are never visible in this portal.",
                  "يطلع مسؤولو المؤسسة فقط على إحصاءات الاستخدام المجمّعة وبيانات التدقيق الوصفية. لا تظهر الإملاءات الشخصية أو النصوص الخاصة أو الصوت الخام أبدًا في هذه البوابة.",
                )}
              </p>
            </div>
            <Badge variant="success">
              {t("Isolated by design", "معزول بالتصميم")}
            </Badge>
          </div>
        </div>
      </Panel>

      <div className="two-columns">
        <Panel className="legal-card">
          <ShieldCheck size={24} />
          <h2>{t("Privacy Policy", "سياسة الخصوصية")}</h2>
          <p>
            {t(
              "How HIRZEXA Flow handles account data, voice processing, retention, and sub-processors.",
              "كيف تتعامل هيرزيكسا فلو مع بيانات الحساب ومعالجة الصوت والاحتفاظ ومقدمي الخدمة.",
            )}
          </p>
          <a
            className="button"
            href="https://hirzexa.com/privacy"
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("Open Privacy Policy", "فتح سياسة الخصوصية")}
            <ExternalLink size={14} />
          </a>
        </Panel>

        <Panel className="legal-card">
          <FileCheck2 size={24} />
          <h2>{t("Terms of Service & Security", "شروط الخدمة والأمان")}</h2>
          <p>
            {t(
              "Service terms, billing policies, encryption standards, and organizational responsibilities.",
              "شروط الخدمة وسياسات الفوترة ومعايير التشفير ومسؤوليات المؤسسة.",
            )}
          </p>
          <div className="actions">
            <a
              className="button"
              href="https://hirzexa.com/terms"
              target="_blank"
              rel="noopener noreferrer"
            >
              {t("Terms", "الشروط")}
              <ExternalLink size={14} />
            </a>
            <a
              className="button"
              href="https://hirzexa.com/security"
              target="_blank"
              rel="noopener noreferrer"
            >
              {t("Security", "الأمان")}
              <ExternalLink size={14} />
            </a>
          </div>
        </Panel>
      </div>

      <Panel className="legal-card">
        <Trash2 size={22} />
        <h2>{t("Account & Data Deletion", "حذف الحساب والبيانات")}</h2>
        <p>
          {t(
            "Members and workspace owners can request account or workspace data deletion at any time in accordance with our privacy commitments.",
            "يمكن للأعضاء ومالكي مساحات العمل طلب حذف الحساب أو بيانات مساحة العمل في أي وقت وفقًا لالتزامات الخصوصية لدينا.",
          )}
        </p>
        <a
          className="button"
          href="https://hirzexa.com/account-deletion"
          target="_blank"
          rel="noopener noreferrer"
        >
          {t("Open account deletion page", "فتح صفحة حذف الحساب")}
          <ExternalLink size={14} />
        </a>
      </Panel>
    </>
  );
}
