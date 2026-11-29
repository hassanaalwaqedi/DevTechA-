"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Mail, Search, UserCheck, UserPlus, Users } from "lucide-react";
import {
  MAX_DRAFT_RECIPIENTS,
  parseInvitationRecipients,
} from "@/lib/integration/recipients";
import type {
  FlowInvitationRecord,
  InvitationDeliveryStatus,
} from "@/lib/integration/types";
import { usePortal } from "../context";
import {
  Badge,
  Button,
  EmptyTable,
  Metric,
  Modal,
  PageHeading,
  Panel,
  Select,
  Tabs,
  UnavailableButton,
} from "../ui";

function formatDeliveryStatus(
  status: InvitationDeliveryStatus,
  t: (en: string, ar: string) => string,
): string {
  switch (status) {
    case "queued":
      return t("Queued", "في قائمة الانتظار");
    case "sent":
      return t("Sent", "تم الإرسال");
    case "delivered":
      return t("Delivered", "تم التسليم");
    case "bounced":
      return t("Bounced", "مرتد");
    case "failed":
      return t("Delivery failed", "فشل التسليم");
    case "expired":
      return t("Expired", "منتهية الصلاحية");
    case "revoked":
      return t("Revoked", "ملغاة");
    case "accepted":
      return t("Accepted", "مقبولة");
    default:
      return t("Status unavailable", "الحالة غير متاحة");
  }
}

export default function Team() {
  const { t, locale, integration } = usePortal();
  const searchParams = useSearchParams();
  const [tab, setTab] = useState(
    searchParams.get("tab") === "invitations" ? "invitations" : "members",
  );
  const [search, setSearch] = useState("");
  const [invite, setInvite] = useState(false);
  const [emails, setEmails] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [reviewed, setReviewed] = useState(false);
  const [revokeTarget, setRevokeTarget] = useState<FlowInvitationRecord | null>(
    null,
  );
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  const assignableRoles = integration.connected
    ? integration.roles.filter((role) => role.assignable)
    : [];
  const effectiveRole = selectedRole || assignableRoles[0]?.key || "";
  const parsed = parseInvitationRecipients(emails);
  const pendingInvitations: FlowInvitationRecord[] = [];

  const canSubmitInvitations =
    integration.connected &&
    integration.capabilities.canInviteMembers &&
    Boolean(integration.activeOrganization?.id) &&
    Boolean(effectiveRole) &&
    parsed.valid.length > 0 &&
    parsed.invalid.length === 0 &&
    !parsed.exceedsDraftLimit;

  const close = () => {
    setInvite(false);
    setEmails("");
    setSelectedRole("");
    setReviewed(false);
    setActionFeedback(null);
  };

  async function handleSendInvitations() {
    if (!canSubmitInvitations || !integration.activeOrganization) return;
    const response = await integration.adapter.createInvitations({
      organizationId: integration.activeOrganization.id,
      recipients: parsed.valid,
      roleKey: effectiveRole,
    });
    if (!response.ok) {
      setActionFeedback(response.error.message);
    }
  }

  async function handleResend(record: FlowInvitationRecord) {
    if (
      !integration.connected ||
      !integration.capabilities.canResendInvitations ||
      !record.canResend
    ) {
      return;
    }
    const response = await integration.adapter.resendInvitation(
      record.organizationId,
      record.id,
    );
    if (!response.ok) {
      setActionFeedback(response.error.message);
    }
  }

  async function handleConfirmRevoke() {
    if (
      !revokeTarget ||
      !integration.connected ||
      !integration.capabilities.canRevokeInvitations ||
      !revokeTarget.canRevoke
    ) {
      setRevokeTarget(null);
      return;
    }
    const response = await integration.adapter.revokeInvitation(
      revokeTarget.organizationId,
      revokeTarget.id,
    );
    if (!response.ok) {
      setActionFeedback(response.error.message);
    }
    setRevokeTarget(null);
  }

  const formatNumber = (n: number) => new Intl.NumberFormat(locale).format(n);

  return (
    <>
      <PageHeading
        title={t("Team", "الفريق")}
        description={t(
          "The people, permissions and seats in your workspace.",
          "الأشخاص والصلاحيات والمقاعد في مساحة عملك.",
        )}
        actions={
          <Button primary onClick={() => setInvite(true)}>
            <UserPlus size={17} />
            {t("Invite members", "دعوة أعضاء")}
          </Button>
        }
      />
      <div className="metrics three">
        <Metric label={t("Team members", "أعضاء الفريق")} icon={Users} />
        <Metric
          label={t("Assigned seats", "المقاعد المخصصة")}
          icon={UserCheck}
        />
        <Metric
          label={t("Pending invitations", "الدعوات المعلقة")}
          icon={Mail}
        />
      </div>
      <Panel>
        <Tabs
          value={tab}
          onChange={setTab}
          label={t("Team views", "طرق عرض الفريق")}
          items={[
            { value: "members", label: t("Members", "الأعضاء") },
            {
              value: "invitations",
              label: t("Pending invitations", "الدعوات المعلقة"),
            },
          ]}
        />
        <div className="table-toolbar">
          <label className="search-field">
            <Search size={17} />
            <span className="sr-only">
              {t("Search members or invitations", "البحث عن أعضاء أو دعوات")}
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t(
                "Search by name or email…",
                "ابحث بالاسم أو البريد…",
              )}
            />
          </label>
          <div className="filters compact-filters">
            <Select
              label={t("Role", "الدور")}
              value="all"
              disabled={!integration.connected || integration.roles.length === 0}
              options={
                integration.connected && integration.roles.length > 0
                  ? [
                      { value: "all", label: t("All roles", "كل الأدوار") },
                      ...integration.roles.map((r) => ({
                        value: r.key,
                        label: r.label,
                      })),
                    ]
                  : [
                      {
                        value: "all",
                        label: t("Roles unavailable", "الأدوار غير متاحة"),
                      },
                    ]
              }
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
            <Select
              label={t("Status", "الحالة")}
              value="all"
              disabled
              options={[
                {
                  value: "all",
                  label: t("Statuses unavailable", "الحالات غير متاحة"),
                },
              ]}
            />
          </div>
        </div>
        <div className="bulk-bar">
          <label>
            <input type="checkbox" disabled />
            {t("Select members", "تحديد الأعضاء")}
          </label>
          <UnavailableButton>
            {t("Manage selected", "إدارة المحددين")}
          </UnavailableButton>
          <span>
            {t(
              "Bulk actions require connected member data.",
              "تتطلب الإجراءات الجماعية بيانات أعضاء متصلة.",
            )}
          </span>
        </div>
        <div
          role="tabpanel"
          id="portal-tab-panel"
          aria-label={t(
            tab === "members" ? "Members" : "Pending invitations",
            tab === "members" ? "الأعضاء" : "الدعوات المعلقة",
          )}
        >
          {tab === "invitations" &&
          integration.connected &&
          pendingInvitations.length > 0 ? (
            <div
              className="table-scroll"
              tabIndex={0}
              role="region"
              aria-label={t("Pending invitations", "الدعوات المعلقة")}
            >
              <table>
                <thead>
                  <tr>
                    <th scope="col">{t("Email", "البريد الإلكتروني")}</th>
                    <th scope="col">{t("Role", "الدور")}</th>
                    <th scope="col">{t("Invited", "تاريخ الدعوة")}</th>
                    <th scope="col">{t("Delivery status", "حالة التسليم")}</th>
                    <th scope="col">{t("Actions", "الإجراءات")}</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingInvitations.map((record) => (
                    <tr key={record.id}>
                      <td>
                        <bdi>{record.email}</bdi>
                      </td>
                      <td>{record.roleLabel}</td>
                      <td>{record.invitedAt}</td>
                      <td>
                        <Badge>
                          {record.deliveryStatusLabel ||
                            formatDeliveryStatus(record.deliveryStatus, t)}
                        </Badge>
                      </td>
                      <td>
                        <div className="actions">
                          <Button
                            disabled={
                              !integration.capabilities.canResendInvitations ||
                              !record.canResend
                            }
                            onClick={() => handleResend(record)}
                          >
                            {t("Resend", "إعادة إرسال")}
                          </Button>
                          <Button
                            disabled={
                              !integration.capabilities.canRevokeInvitations ||
                              !record.canRevoke
                            }
                            onClick={() => setRevokeTarget(record)}
                          >
                            {t("Revoke", "إلغاء")}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyTable
              columns={
                tab === "members"
                  ? [
                      t("Member", "العضو"),
                      t("Role", "الدور"),
                      t("Department", "القسم"),
                      t("Status", "الحالة"),
                      t("Seat", "المقعد"),
                      t("Actions", "الإجراءات"),
                    ]
                  : [
                      t("Email", "البريد الإلكتروني"),
                      t("Role", "الدور"),
                      t("Invited", "تاريخ الدعوة"),
                      t("Delivery status", "حالة التسليم"),
                      t("Actions", "الإجراءات"),
                    ]
              }
              title={t(
                tab === "members"
                  ? "Your team will appear here"
                  : "Invitations will appear here",
                tab === "members" ? "سيظهر فريقك هنا" : "ستظهر الدعوات هنا",
              )}
              description={t(
                tab === "members"
                  ? "Connect your organization to view and search real records."
                  : "Connect your Flow organization to view pending invitations and backend delivery statuses.",
                tab === "members"
                  ? "اربط مؤسستك لعرض السجلات الفعلية والبحث فيها."
                  : "اربط مؤسسة فلو لعرض الدعوات المعلقة وحالات التسليم من الخادم.",
              )}
            />
          )}
        </div>
        <div className="table-footer">
          <span>
            {t("Member data not connected", "بيانات الأعضاء غير متصلة")}
          </span>
          <div className="actions">
            <UnavailableButton>{t("Previous", "السابق")}</UnavailableButton>
            <UnavailableButton>{t("Next", "التالي")}</UnavailableButton>
          </div>
        </div>
      </Panel>
      {tab === "invitations" ? (
        <div className="notice muted-notice">
          <Mail size={19} />
          <p>
            {t(
              "Authorized resend and revoke controls and transactional delivery statuses will be enabled once the Flow invitation contract is connected.",
              "ستتاح أدوات إعادة الإرسال والإلغاء المصرح بها وحالات التسليم الفعلية بمجرد ربط عقد دعوات فلو.",
            )}
          </p>
          <UnavailableButton>{t("Resend", "إعادة إرسال")}</UnavailableButton>
          <UnavailableButton>{t("Revoke", "إلغاء")}</UnavailableButton>
        </div>
      ) : null}
      {invite ? (
        <Modal title={t("Invite your team", "ادعُ فريقك")} onClose={close}>
          <p className="modal-description">
            {t(
              "Prepare multiple email addresses. Flow backend owns invitation issuance and email delivery once connected.",
              "جهّز عدة عناوين بريد. يتولى خادم فلو إصدار الدعوات وإرسال البريد الإلكتروني بعد الربط.",
            )}
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setReviewed(true);
            }}
          >
            <label className="field-label" htmlFor="invite-emails">
              {t("Email addresses", "عناوين البريد الإلكتروني")}
            </label>
            <textarea
              id="invite-emails"
              rows={5}
              maxLength={10000}
              value={emails}
              onChange={(e) => {
                setEmails(e.target.value);
                setReviewed(false);
                setActionFeedback(null);
              }}
              placeholder={t(
                "One email per line, or separate with commas",
                "بريد واحد في كل سطر، أو افصل بفواصل",
              )}
              aria-describedby="invite-help"
            />
            <p id="invite-help" className="field-help">
              {t(
                "Addresses are normalized and deduplicated locally. This draft stays in this dialog and is cleared when you close it.",
                "تُنسّق العناوين وتُزال التكرارات محليًا. تبقى هذه المسودة في النافذة وتُمسح عند إغلاقها.",
              )}
            </p>
            <Select
              label={t("Organization role", "الدور في المؤسسة")}
              value={effectiveRole || "unavailable"}
              onChange={(value) => setSelectedRole(value)}
              disabled={!integration.connected || assignableRoles.length === 0}
              options={
                integration.connected && assignableRoles.length > 0
                  ? assignableRoles.map((role) => ({
                      value: role.key,
                      label: role.label,
                    }))
                  : [
                      {
                        value: "unavailable",
                        label: t(
                          "Available roles are not connected",
                          "الأدوار المتاحة غير متصلة",
                        ),
                      },
                    ]
              }
            />
            {reviewed ? (
              <div className="draft-result" role="status">
                {!parsed.unique.length ? (
                  t(
                    "Add at least one email address.",
                    "أضف عنوان بريد واحدًا على الأقل.",
                  )
                ) : parsed.invalid.length ? (
                  <>
                    {t(
                      "Check these email addresses:",
                      "تحقق من عناوين البريد التالية:",
                    )}
                    <ul>
                      {parsed.invalid.map((e) => (
                        <li key={e}>
                          <bdi>{e}</bdi>
                        </li>
                      ))}
                    </ul>
                    {parsed.duplicateCount > 0 ? (
                      <p className="field-help">
                        {formatNumber(parsed.duplicateCount)}{" "}
                        {t(
                          "duplicate entries removed.",
                          "عناوين مكررة تمت إزالتها.",
                        )}
                      </p>
                    ) : null}
                  </>
                ) : parsed.exceedsDraftLimit ? (
                  <>
                    {t(
                      `Keep drafts to ${MAX_DRAFT_RECIPIENTS} unique addresses or fewer per batch.`,
                      `اجعل المسودة ضمن ${MAX_DRAFT_RECIPIENTS} عنوانًا فريدًا كحد أقصى لكل دفعة.`,
                    )}
                  </>
                ) : (
                  <>
                    {formatNumber(parsed.valid.length)}{" "}
                    {t(
                      "unique email addresses ready for review. No invitations have been sent.",
                      "عناوين بريد فريدة جاهزة للمراجعة. لم يتم إرسال دعوات.",
                    )}
                    {parsed.duplicateCount > 0 ? (
                      <>
                        {" "}
                        ({formatNumber(parsed.duplicateCount)}{" "}
                        {t(
                          "duplicates removed",
                          "تكرارات تمت إزالتها",
                        )}
                        )
                      </>
                    ) : null}
                  </>
                )}
              </div>
            ) : null}
            {actionFeedback ? (
              <div className="draft-result" role="alert">
                {actionFeedback}
              </div>
            ) : null}
            <div className="modal-actions">
              <Button onClick={close}>{t("Cancel", "إلغاء")}</Button>
              <Button type="submit">
                {t("Check addresses", "فحص العناوين")}
              </Button>
              {canSubmitInvitations ? (
                <Button primary onClick={handleSendInvitations}>
                  {t("Send invitations", "إرسال الدعوات")}
                </Button>
              ) : (
                <UnavailableButton>
                  {t("Send invitations", "إرسال الدعوات")}
                </UnavailableButton>
              )}
            </div>
          </form>
          <Badge>{t("Sending unavailable", "الإرسال غير متاح")}</Badge>
        </Modal>
      ) : null}
      {revokeTarget ? (
        <Modal
          title={t("Revoke invitation", "إلغاء الدعوة")}
          onClose={() => setRevokeTarget(null)}
        >
          <p className="modal-description">
            {t(
              `Revoke the pending invitation for ${revokeTarget.email}? The recipient will no longer be able to accept it.`,
              `هل تريد إلغاء الدعوة المعلقة للبريد ${revokeTarget.email}؟ لن يتمكن المستلم من قبولها بعد الإلغاء.`,
            )}
          </p>
          <div className="modal-actions">
            <Button onClick={() => setRevokeTarget(null)}>
              {t("Cancel", "إلغاء")}
            </Button>
            <Button primary onClick={handleConfirmRevoke}>
              {t("Confirm revoke", "تأكيد الإلغاء")}
            </Button>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
