"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Plus, Save, ShieldAlert, X } from "lucide-react";
import {
  archiveOrganization,
  fetchOrganizationMembers,
  transferOrganizationOwnership,
  updateOrganizationPolicy,
  updateOrganizationProfile,
} from "@/lib/integration/bff-adapter";
import type { FlowMemberRecord } from "@/lib/integration/types";
import { usePortal } from "../context";
import {
  Badge,
  Button,
  DataState,
  Modal,
  PageHeading,
  Panel,
  SwitchToggle,
} from "../ui";

const RETENTION_OPTIONS = [30, 90, 180, 365, 730, 3650];

export default function Settings() {
  const { t, integration } = usePortal();
  const router = useRouter();
  const org = integration.activeOrganization;
  const policy = integration.policy;
  const perms = new Set(integration.myPermissions);

  const canUpdateOrg = perms.has("org:update");
  const canUpdatePolicy = perms.has("policies:update");
  const canArchive = perms.has("org:archive");
  const canTransfer = perms.has("org:transfer_ownership");

  const [section, setSection] = useState<
    "general" | "collaboration" | "security" | "danger"
  >("general");

  // Profile state
  const [orgName, setOrgName] = useState("");
  const [orgSlug, setOrgSlug] = useState("");
  const [billingEmail, setBillingEmail] = useState("");
  const [defaultLocale, setDefaultLocale] = useState<"en" | "ar">("en");
  const [savingProfile, setSavingProfile] = useState(false);

  // Policy state
  const [allowDict, setAllowDict] = useState(true);
  const [allowSnippets, setAllowSnippets] = useState(true);
  const [allowStyles, setAllowStyles] = useState(true);
  const [allowTransforms, setAllowTransforms] = useState(true);
  const [allowExtSharing, setAllowExtSharing] = useState(true);
  const [allowMcpAccess, setAllowMcpAccess] = useState(false);
  const [requireVerified, setRequireVerified] = useState(true);
  const [domains, setDomains] = useState<string[]>([]);
  const [newDomain, setNewDomain] = useState("");
  const [retentionDays, setRetentionDays] = useState(365);
  const [savingPolicy, setSavingPolicy] = useState(false);

  // Danger zone modals
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [archiveConfirm, setArchiveConfirm] = useState("");
  const [transferOpen, setTransferOpen] = useState(false);
  const [transferTargetUserId, setTransferTargetUserId] = useState("");
  const [transferConfirm, setTransferConfirm] = useState("");
  const [activeMembers, setActiveMembers] = useState<FlowMemberRecord[]>([]);
  const [dangerBusy, setDangerBusy] = useState(false);

  const [feedback, setFeedback] = useState<{
    text: string;
    isError?: boolean;
  } | null>(null);

  useEffect(() => {
    if (!org) return;
    setOrgName(org.name || "");
    setOrgSlug(org.slug || "");
    setBillingEmail(org.billingEmail || "");
    setDefaultLocale(org.defaultLocale === "ar" ? "ar" : "en");
  }, [org]);

  useEffect(() => {
    if (!policy) return;
    setAllowDict(policy.allowMemberDictionaryEdits);
    setAllowSnippets(policy.allowMemberSnippetEdits);
    setAllowStyles(policy.allowMemberStyleEdits);
    setAllowTransforms(policy.allowMemberTransformEdits);
    setAllowExtSharing(policy.allowExternalMeetingSharing);
    setAllowMcpAccess(policy.allowMcpAccess);
    setRequireVerified(policy.requireVerifiedEmailForInvites);
    setDomains(policy.allowedEmailDomains || []);
    setRetentionDays(policy.auditRetentionDays || 365);
  }, [policy]);

  useEffect(() => {
    if (!transferOpen || !org?.id) return;
    const controller = new AbortController();
    void fetchOrganizationMembers(org.id, { status: "active" }, controller.signal).then(
      (res) => {
        if (controller.signal.aborted || !res.ok) return;
        const others = res.data.items.filter(
          (m) => m.userId !== integration.identity?.userId,
        );
        setActiveMembers(others);
        if (others.length > 0 && !transferTargetUserId) {
          setTransferTargetUserId(others[0].userId);
        }
      },
    );
    return () => controller.abort();
  }, [transferOpen, org?.id, integration.identity?.userId, transferTargetUserId]);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!org?.id || !canUpdateOrg) return;
    setSavingProfile(true);
    setFeedback(null);
    const res = await updateOrganizationProfile(org.id, {
      name: orgName.trim(),
      slug: orgSlug.trim().toLowerCase() || undefined,
      billing_email: billingEmail.trim() || null,
      default_locale: defaultLocale,
    });
    setSavingProfile(false);
    if (!res.ok) {
      setFeedback({ text: res.error.message, isError: true });
      return;
    }
    setFeedback({
      text: t("Organization profile saved.", "تم حفظ ملف المؤسسة."),
    });
    integration.refreshWorkspace();
    if (res.data.slug && res.data.slug !== org.slug) {
      router.push(`/orgs/${res.data.slug}/settings`);
    }
  }

  async function handleSavePolicies() {
    if (!org?.id || !canUpdatePolicy) return;
    setSavingPolicy(true);
    setFeedback(null);
    const res = await updateOrganizationPolicy(org.id, {
      allow_member_dictionary_edits: allowDict,
      allow_member_snippet_edits: allowSnippets,
      allow_member_style_edits: allowStyles,
      allow_member_transform_edits: allowTransforms,
      allow_external_meeting_sharing: allowExtSharing,
      allow_mcp_access: allowMcpAccess,
      require_verified_email_for_invites: requireVerified,
      allowed_email_domains: domains,
      audit_retention_days: retentionDays,
    });
    setSavingPolicy(false);
    if (!res.ok) {
      setFeedback({ text: res.error.message, isError: true });
      return;
    }
    integration.setPolicyLocal(res.data);
    setFeedback({
      text: t("Governance policies updated.", "تم تحديث سياسات الحوكمة بنجاح."),
    });
  }

  function handleAddDomain() {
    const clean = newDomain.trim().toLowerCase().replace(/^@/, "");
    if (!clean || !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(clean)) {
      setFeedback({
        text: t(
          "Enter a valid domain such as company.com.",
          "أدخل نطاقًا صالحًا مثل company.com.",
        ),
        isError: true,
      });
      return;
    }
    if (!domains.includes(clean)) {
      setDomains([...domains, clean]);
    }
    setNewDomain("");
    setFeedback(null);
  }

  async function handleArchive() {
    if (!org?.id) return;
    setDangerBusy(true);
    setFeedback(null);
    const res = await archiveOrganization(org.id, archiveConfirm.trim());
    setDangerBusy(false);
    if (!res.ok) {
      setFeedback({ text: res.error.message, isError: true });
      return;
    }
    setArchiveOpen(false);
    setArchiveConfirm("");
    setFeedback({
      text: t("Organization has been archived.", "تمت أرشفة المؤسسة."),
    });
    integration.refreshWorkspace();
  }

  async function handleTransfer() {
    if (!org?.id || !transferTargetUserId) return;
    setDangerBusy(true);
    setFeedback(null);
    const res = await transferOrganizationOwnership(
      org.id,
      transferTargetUserId,
      transferConfirm.trim(),
    );
    setDangerBusy(false);
    if (!res.ok) {
      setFeedback({ text: res.error.message, isError: true });
      return;
    }
    setTransferOpen(false);
    setTransferConfirm("");
    setFeedback({
      text: t(
        "Ownership transferred successfully. Your role is now Admin.",
        "تم نقل الملكية بنجاح. أصبح دورك الآن مسؤولًا.",
      ),
    });
    integration.refreshWorkspace();
  }

  const sections: Array<{
    id: "general" | "collaboration" | "security" | "danger";
    label: string;
  }> = [
    { id: "general", label: t("General", "عام") },
    { id: "collaboration", label: t("Collaboration", "التعاون والموارد") },
    { id: "security", label: t("Security & Invites", "الأمان والدعوات") },
    ...(canArchive || canTransfer
      ? [{ id: "danger" as const, label: t("Danger Zone", "منطقة الخطر") }]
      : []),
  ];

  return (
    <>
      <PageHeading
        title={t("Settings", "الإعدادات")}
        description={t(
          "Configure your workspace identity, shared resource permissions, and security controls.",
          "تهيئة هوية مساحة العمل وصلاحيات الموارد المشتركة وضوابط الأمان.",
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

      {!integration.identity ? (
        <Panel>
          <DataState
            title={t("Sign in to configure settings", "سجّل الدخول لإدارة الإعدادات")}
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
      ) : !integration.connected || !org ? (
        <Panel>
          <DataState state="loading" />
        </Panel>
      ) : (
        <div className="settings-layout">
          <nav
            className="settings-nav"
            aria-label={t("Settings categories", "فئات الإعدادات")}
          >
            {sections.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-current={section === s.id ? "true" : undefined}
                onClick={() => setSection(s.id)}
              >
                {s.label}
              </button>
            ))}
          </nav>

          <div>
            {section === "general" ? (
              <Panel
                title={t("Organization profile", "ملف المؤسسة")}
                description={t(
                  "Workspace name, URL slug, billing contact, and default locale.",
                  "اسم مساحة العمل والمعرّف وبريد الفوترة واللغة الافتراضية.",
                )}
              >
                <form onSubmit={handleSaveProfile}>
                  <div className="setting-rows">
                    <div className="setting-row">
                      <div>
                        <h3>{t("Organization name", "اسم المؤسسة")}</h3>
                        <p>
                          {t(
                            "Displayed across the desktop app, invitations, and invoices.",
                            "يظهر في تطبيق سطح المكتب والدعوات والفواتير.",
                          )}
                        </p>
                      </div>
                      <input
                        type="text"
                        required
                        minLength={2}
                        maxLength={120}
                        disabled={!canUpdateOrg}
                        value={orgName}
                        onChange={(e) => setOrgName(e.target.value)}
                        aria-label={t("Organization name", "اسم المؤسسة")}
                      />
                    </div>

                    <div className="setting-row">
                      <div>
                        <h3>{t("Workspace slug", "معرّف مساحة العمل")}</h3>
                        <p>
                          {t(
                            "Used in your admin portal URL and desktop deep links.",
                            "يُستخدم في رابط لوحة الإدارة والروابط العميقة للتطبيق.",
                          )}
                        </p>
                      </div>
                      <input
                        type="text"
                        required
                        minLength={2}
                        maxLength={80}
                        disabled={!canUpdateOrg}
                        value={orgSlug}
                        onChange={(e) => setOrgSlug(e.target.value)}
                        aria-label={t("Workspace slug", "معرّف مساحة العمل")}
                      />
                    </div>

                    <div className="setting-row">
                      <div>
                        <h3>{t("Billing email", "بريد الفوترة")}</h3>
                        <p>
                          {t(
                            "Receives subscription notifications and Polar billing receipts.",
                            "يستقبل إشعارات الاشتراك وإيصالات فواتير Polar.",
                          )}
                        </p>
                      </div>
                      <input
                        type="email"
                        maxLength={320}
                        disabled={!canUpdateOrg}
                        value={billingEmail}
                        onChange={(e) => setBillingEmail(e.target.value)}
                        placeholder="billing@company.com"
                        aria-label={t("Billing email", "بريد الفوترة")}
                      />
                    </div>

                    <div className="setting-row">
                      <div>
                        <h3>{t("Default language", "اللغة الافتراضية")}</h3>
                        <p>
                          {t(
                            "Default locale for invitation emails sent by this workspace.",
                            "اللغة الافتراضية لرسائل الدعوات الصادرة عن هذه المساحة.",
                          )}
                        </p>
                      </div>
                      <select
                        className="inline-select"
                        style={{ width: 220, minHeight: 38 }}
                        disabled={!canUpdateOrg}
                        value={defaultLocale}
                        onChange={(e) =>
                          setDefaultLocale(e.target.value === "ar" ? "ar" : "en")
                        }
                        aria-label={t("Default language", "اللغة الافتراضية")}
                      >
                        <option value="en">English</option>
                        <option value="ar">العربية</option>
                      </select>
                    </div>
                  </div>
                  <div className="panel-bottom">
                    <p>
                      {canUpdateOrg
                        ? t(
                            "Changes apply immediately across your team workspace.",
                            "تُطبّق التغييرات فورًا على مساحة عمل فريقك.",
                          )
                        : t(
                            "Read-only — org:update permission required.",
                            "للقراءة فقط — تلزم صلاحية تعديل المؤسسة.",
                          )}
                    </p>
                    <Button
                      primary
                      type="submit"
                      disabled={!canUpdateOrg || savingProfile}
                    >
                      <Save size={15} />
                      {savingProfile
                        ? t("Saving…", "جارٍ الحفظ…")
                        : t("Save profile", "حفظ الملف")}
                    </Button>
                  </div>
                </form>
              </Panel>
            ) : section === "collaboration" ? (
              <Panel
                title={t("Shared team resources", "موارد الفريق المشتركة")}
                description={t(
                  "Choose whether regular team members can contribute edits to shared assets or if only admins can edit.",
                  "حدد ما إذا كان بإمكان الأعضاء العاديين تعديل الموارد المشتركة أم يقتصر التعديل على المسؤولين.",
                )}
              >
                <div className="setting-rows">
                  <div className="setting-row">
                    <div>
                      <h3>{t("Shared dictionary edits", "تعديل القاموس المشترك")}</h3>
                      <p>
                        {t(
                          "Allow members to add or edit shared vocabulary and acronyms.",
                          "السماح للأعضاء بإضافة وتعديل المصطلحات والاختصارات المشتركة.",
                        )}
                      </p>
                    </div>
                    <SwitchToggle
                      checked={allowDict}
                      disabled={!canUpdatePolicy}
                      onChange={setAllowDict}
                      label={t("Allow member dictionary edits", "السماح بتعديل القاموس")}
                    />
                  </div>

                  <div className="setting-row">
                    <div>
                      <h3>{t("Shared snippets edits", "تعديل المقتطفات المشتركة")}</h3>
                      <p>
                        {t(
                          "Allow members to create and update shared voice shortcuts.",
                          "السماح للأعضاء بإنشاء وتحديث الاختصارات الصوتية المشتركة.",
                        )}
                      </p>
                    </div>
                    <SwitchToggle
                      checked={allowSnippets}
                      disabled={!canUpdatePolicy}
                      onChange={setAllowSnippets}
                      label={t("Allow member snippet edits", "السماح بتعديل المقتطفات")}
                    />
                  </div>

                  <div className="setting-row">
                    <div>
                      <h3>{t("Shared writing styles edits", "تعديل أساليب الكتابة المشتركة")}</h3>
                      <p>
                        {t(
                          "Allow members to edit team-wide tone and formatting presets.",
                          "السماح للأعضاء بتعديل قوالب النبرة والتنسيق الخاصة بالفريق.",
                        )}
                      </p>
                    </div>
                    <SwitchToggle
                      checked={allowStyles}
                      disabled={!canUpdatePolicy}
                      onChange={setAllowStyles}
                      label={t("Allow member style edits", "السماح بتعديل الأساليب")}
                    />
                  </div>

                  <div className="setting-row">
                    <div>
                      <h3>{t("Shared transforms edits", "تعديل التحويلات المشتركة")}</h3>
                      <p>
                        {t(
                          "Allow members to modify shared text transformation prompts.",
                          "السماح للأعضاء بتعديل أوامر تحويل النص المشتركة.",
                        )}
                      </p>
                    </div>
                    <SwitchToggle
                      checked={allowTransforms}
                      disabled={!canUpdatePolicy}
                      onChange={setAllowTransforms}
                      label={t("Allow member transform edits", "السماح بتعديل التحويلات")}
                    />
                  </div>
                </div>
                <div className="panel-bottom">
                  <p>
                    {t(
                      "Owners and admins can always manage shared resources regardless of these toggles.",
                      "يحتفظ المالكون والمسؤولون دائمًا بصلاحية إدارة الموارد المشتركة بغض النظر عن هذه الخيارات.",
                    )}
                  </p>
                  <Button
                    primary
                    disabled={!canUpdatePolicy || savingPolicy}
                    onClick={handleSavePolicies}
                  >
                    <Save size={15} />
                    {savingPolicy
                      ? t("Saving…", "جارٍ الحفظ…")
                      : t("Save policies", "حفظ السياسات")}
                  </Button>
                </div>
              </Panel>
            ) : section === "security" ? (
              <Panel
                title={t("Security, invitations & retention", "الأمان والدعوات والاحتفاظ")}
                description={t(
                  "Restrict who can join your workspace and control sharing and audit retention.",
                  "تحديد من يمكنه الانضمام لمساحة العمل والتحكم في المشاركة وفترة حفظ سجلات التدقيق.",
                )}
              >
                <div className="setting-rows">
                  <div className="setting-row">
                    <div>
                      <h3>
                        {t(
                          "Require verified email for invitations",
                          "اشتراط بريد موثّق لقبول الدعوات",
                        )}
                      </h3>
                      <p>
                        {t(
                          "Recipients must authenticate with a verified email matching the invitation.",
                          "يجب على المستلمين تسجيل الدخول ببريد إلكتروني موثّق يطابق الدعوة.",
                        )}
                      </p>
                    </div>
                    <SwitchToggle
                      checked={requireVerified}
                      disabled={!canUpdatePolicy}
                      onChange={setRequireVerified}
                      label={t(
                        "Require verified email for invites",
                        "اشتراط بريد موثق للدعوات",
                      )}
                    />
                  </div>

                  <div className="setting-row">
                    <div>
                      <h3>
                        {t(
                          "Allow external meeting note sharing",
                          "السماح بالمشاركة الخارجية لملاحظات الاجتماعات",
                        )}
                      </h3>
                      <p>
                        {t(
                          "Controls whether members can generate public links or send shared note emails outside the team.",
                          "يتحكم في إمكانية إنشاء روابط مشاركة عامة أو إرسال ملاحظات بالبريد خارج الفريق.",
                        )}
                      </p>
                    </div>
                    <SwitchToggle
                      checked={allowExtSharing}
                      disabled={!canUpdatePolicy}
                      onChange={setAllowExtSharing}
                      label={t(
                        "Allow external meeting sharing",
                        "السماح بالمشاركة الخارجية للاجتماعات",
                      )}
                    />
                  </div>

                  <div className="setting-row">
                    <div>
                      <h3>
                        {t(
                          "Allow AI app access (MCP) for team meetings",
                          "السماح بوصول تطبيقات الذكاء الاصطناعي (MCP) لاجتماعات الفريق",
                        )}
                      </h3>
                      <p>
                        {t(
                          "Applies to all team members. Each member's connected AI apps can read only the team-scoped meetings that member owns — never other members' meetings. Requires external meeting note sharing to also be enabled.",
                          "ينطبق على جميع أعضاء الفريق. يمكن لتطبيقات الذكاء الاصطناعي المرتبطة لكل عضو قراءة اجتماعات الفريق التي يملكها ذلك العضو فقط — ولا يمكنها أبدًا قراءة اجتماعات الأعضاء الآخرين. يتطلب أيضًا تفعيل المشاركة الخارجية لملاحظات الاجتماعات.",
                        )}
                      </p>
                    </div>
                    <SwitchToggle
                      checked={allowMcpAccess}
                      disabled={!canUpdatePolicy}
                      onChange={setAllowMcpAccess}
                      label={t(
                        "Allow MCP access for team meetings",
                        "السماح بوصول MCP لاجتماعات الفريق",
                      )}
                    />
                  </div>

                  <div className="setting-row" style={{ alignItems: "flex-start" }}>
                    <div>
                      <h3>{t("Allowed email domains", "نطاقات البريد المسموح بها")}</h3>
                      <p>
                        {t(
                          "Leave empty to allow any email domain, or restrict invitations to approved company domains.",
                          "اتركه فارغًا للسماح بأي نطاق بريد، أو قيّد الدعوات بنطاقات شركتك المعتمدة فقط.",
                        )}
                      </p>
                      <div className="chip-list" style={{ marginTop: 10 }}>
                        {domains.length === 0 ? (
                          <Badge>{t("All domains allowed", "كل النطاقات مسموحة")}</Badge>
                        ) : (
                          domains.map((dom) => (
                            <Badge key={dom} variant="success">
                              <bdi>{dom}</bdi>
                              {canUpdatePolicy ? (
                                <button
                                  type="button"
                                  aria-label={t(`Remove ${dom}`, `إزالة ${dom}`)}
                                  onClick={() =>
                                    setDomains(domains.filter((d) => d !== dom))
                                  }
                                  style={{
                                    border: 0,
                                    background: "transparent",
                                    padding: 0,
                                    display: "inline-flex",
                                  }}
                                >
                                  <X size={12} />
                                </button>
                              ) : null}
                            </Badge>
                          ))
                        )}
                      </div>
                    </div>
                    {canUpdatePolicy ? (
                      <div className="domain-input-row">
                        <input
                          type="text"
                          value={newDomain}
                          onChange={(e) => setNewDomain(e.target.value)}
                          placeholder="company.com"
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleAddDomain();
                            }
                          }}
                          style={{ width: 170 }}
                        />
                        <Button small onClick={handleAddDomain}>
                          <Plus size={14} />
                          {t("Add", "إضافة")}
                        </Button>
                      </div>
                    ) : null}
                  </div>

                  <div className="setting-row">
                    <div>
                      <h3>{t("Audit log retention", "مدة حفظ سجلات التدقيق")}</h3>
                      <p>
                        {t(
                          "How long security and governance events remain queryable and exportable.",
                          "المدة التي تبقى فيها أحداث الأمان والحوكمة متاحة للاستعلام والتصدير.",
                        )}
                      </p>
                    </div>
                    <select
                      className="inline-select"
                      style={{ width: 220, minHeight: 38 }}
                      disabled={!canUpdatePolicy}
                      value={retentionDays}
                      onChange={(e) =>
                        setRetentionDays(Number.parseInt(e.target.value, 10))
                      }
                      aria-label={t("Audit log retention", "مدة حفظ سجلات التدقيق")}
                    >
                      {RETENTION_OPTIONS.map((days) => (
                        <option key={days} value={days}>
                          {t(`${days} days`, `${days} يومًا`)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="panel-bottom">
                  <p>
                    {t(
                      "Every policy update is automatically recorded in Audit Logs.",
                      "يُسجَّل كل تحديث للسياسات تلقائيًا في سجلات التدقيق.",
                    )}
                  </p>
                  <Button
                    primary
                    disabled={!canUpdatePolicy || savingPolicy}
                    onClick={handleSavePolicies}
                  >
                    <Save size={15} />
                    {savingPolicy
                      ? t("Saving…", "جارٍ الحفظ…")
                      : t("Save security policies", "حفظ سياسات الأمان")}
                  </Button>
                </div>
              </Panel>
            ) : (
              <Panel
                title={t("Danger Zone", "منطقة الخطر")}
                description={t(
                  "Irreversible or high-impact workspace lifecycle actions (Owner only).",
                  "إجراءات حساسة على دورة حياة المؤسسة (للمالك فقط).",
                )}
                className="danger-panel"
              >
                <div className="setting-rows">
                  {canTransfer ? (
                    <div className="setting-row">
                      <div>
                        <h3>{t("Transfer ownership", "نقل ملكية المؤسسة")}</h3>
                        <p>
                          {t(
                            "Transfer full organization ownership to another active member. Your role will become Admin.",
                            "انقل ملكية المؤسسة بالكامل إلى عضو نشط آخر. سيتحول دورك إلى مسؤول.",
                          )}
                        </p>
                      </div>
                      <Button danger onClick={() => setTransferOpen(true)}>
                        <ShieldAlert size={15} />
                        {t("Transfer ownership", "نقل الملكية")}
                      </Button>
                    </div>
                  ) : null}

                  {canArchive ? (
                    <div className="setting-row">
                      <div>
                        <h3>{t("Archive workspace", "أرشفة مساحة العمل")}</h3>
                        <p>
                          {t(
                            "Archive this organization and disable active team seats and invitations. Historical audit logs remain readable.",
                            "أرشفة هذه المؤسسة وتعطيل مقاعد الفريق والدعوات النشطة. تبقى سجلات التدقيق قابلة للقراءة.",
                          )}
                        </p>
                      </div>
                      <Button danger onClick={() => setArchiveOpen(true)}>
                        <AlertTriangle size={15} />
                        {t("Archive workspace", "أرشفة المساحة")}
                      </Button>
                    </div>
                  ) : null}
                </div>
              </Panel>
            )}
          </div>
        </div>
      )}

      {/* Transfer Ownership Modal */}
      {transferOpen && org ? (
        <Modal
          title={t("Transfer organization ownership", "نقل ملكية المؤسسة")}
          onClose={() => setTransferOpen(false)}
        >
          <p className="modal-description">
            {t(
              "Choose an active team member to become the new Owner, then type the workspace slug to confirm.",
              "اختر عضوًا نشطًا ليصبح المالك الجديد، ثم اكتب معرّف مساحة العمل للتأكيد.",
            )}
          </p>
          {activeMembers.length === 0 ? (
            <div className="draft-result">
              {t(
                "Invite and onboard at least one other active member before transferring ownership.",
                "قم بدعوة وانضمام عضو نشط واحد على الأقل قبل نقل الملكية.",
              )}
            </div>
          ) : (
            <>
              <label className="field-label" htmlFor="transfer-member-select">
                {t("New owner", "المالك الجديد")}
              </label>
              <select
                id="transfer-member-select"
                className="modal-input"
                style={{ marginBottom: 14 }}
                value={transferTargetUserId}
                onChange={(e) => setTransferTargetUserId(e.target.value)}
              >
                {activeMembers.map((m) => (
                  <option key={m.userId} value={m.userId}>
                    {m.displayName} ({m.email})
                  </option>
                ))}
              </select>
              <label className="field-label" htmlFor="transfer-slug-confirm">
                {t(
                  `Type "${org.slug}" to confirm`,
                  `اكتب "${org.slug}" للتأكيد`,
                )}
              </label>
              <input
                id="transfer-slug-confirm"
                className="modal-input"
                value={transferConfirm}
                onChange={(e) => setTransferConfirm(e.target.value)}
                placeholder={org.slug}
              />
            </>
          )}
          <div className="modal-actions">
            <Button onClick={() => setTransferOpen(false)}>
              {t("Cancel", "إلغاء")}
            </Button>
            <Button
              primary
              danger
              disabled={
                dangerBusy ||
                activeMembers.length === 0 ||
                transferConfirm.trim() !== org.slug
              }
              onClick={handleTransfer}
            >
              {t("Confirm transfer", "تأكيد النقل")}
            </Button>
          </div>
        </Modal>
      ) : null}

      {/* Archive Organization Modal */}
      {archiveOpen && org ? (
        <Modal
          title={t("Archive workspace", "أرشفة مساحة العمل")}
          onClose={() => setArchiveOpen(false)}
        >
          <p className="modal-description">
            {t(
              `Archiving "${org.name}" suspends team seats and pending invitations. Type "${org.slug}" to confirm.`,
              `ستؤدي أرشفة "${org.name}" إلى إيقاف مقاعد الفريق والدعوات المعلقة. اكتب "${org.slug}" للتأكيد.`,
            )}
          </p>
          <label className="field-label" htmlFor="archive-slug-confirm">
            {t("Workspace slug confirmation", "تأكيد معرّف مساحة العمل")}
          </label>
          <input
            id="archive-slug-confirm"
            className="modal-input"
            value={archiveConfirm}
            onChange={(e) => setArchiveConfirm(e.target.value)}
            placeholder={org.slug}
          />
          <div className="modal-actions">
            <Button onClick={() => setArchiveOpen(false)}>
              {t("Cancel", "إلغاء")}
            </Button>
            <Button
              primary
              danger
              disabled={dangerBusy || archiveConfirm.trim() !== org.slug}
              onClick={handleArchive}
            >
              {t("Archive workspace", "أرشفة المساحة")}
            </Button>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
