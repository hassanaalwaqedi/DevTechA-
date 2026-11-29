"use client";
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Mail, Plus, Search, UserCheck, UserPlus, Users } from "lucide-react";
import {
  fetchOrganizationInvitations,
  fetchOrganizationMembers,
  resendOrganizationInvitation,
  revokeOrganizationInvitation,
  sendBatchInvitations,
  type BatchInvitationApiResult,
} from "@/lib/integration/bff-adapter";
import {
  MAX_DRAFT_RECIPIENTS,
  parseInvitationRecipients,
} from "@/lib/integration/recipients";
import type {
  FlowInvitationRecord,
  FlowMemberRecord,
  InvitationDeliveryStatus,
} from "@/lib/integration/types";
import { usePortal } from "../context";
import {
  Badge,
  Button,
  DataState,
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
    case "suppressed_test":
      return t("Suppressed (test)", "موقوف (اختبار)");
    case "suppressed_dev_guard":
      return t("Blocked by dev allowlist", "محجوب بقائمة التطوير");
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

function formatOutcome(
  outcome: string,
  t: (en: string, ar: string) => string,
): string {
  switch (outcome) {
    case "created":
      return t("Invited", "تمت الدعوة");
    case "skipped_duplicate":
      return t("Duplicate skipped", "تم تجاوز المكرر");
    case "skipped_already_member":
      return t("Already a member", "عضو بالفعل");
    case "skipped_already_pending":
      return t("Invitation already pending", "الدعوة معلقة بالفعل");
    case "failed_seat_limit":
      return t("Seat limit reached", "تم بلوغ حد المقاعد");
    case "failed_policy":
      return t("Blocked by domain policy", "محجوب بسياسة النطاق");
    case "failed_rate_limit":
      return t("Rate limit reached", "تم تجاوز حد الإرسال");
    case "failed_validation":
      return t("Invalid email", "بريد غير صالح");
    default:
      return outcome;
  }
}

function formatShortDate(iso: string, locale: string): string {
  try {
    return new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function Team() {
  const { t, locale, integration } = usePortal();
  const searchParams = useSearchParams();
  const [tab, setTab] = useState(
    searchParams.get("tab") === "invitations" ? "invitations" : "members",
  );
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [invite, setInvite] = useState(false);
  const [emails, setEmails] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [reviewed, setReviewed] = useState(false);
  const [submittingInvite, setSubmittingInvite] = useState(false);
  const [batchResult, setBatchResult] =
    useState<BatchInvitationApiResult | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<FlowInvitationRecord | null>(
    null,
  );
  const [busyInvitationId, setBusyInvitationId] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  // Live organization records
  const [members, setMembers] = useState<FlowMemberRecord[]>([]);
  const [membersTotal, setMembersTotal] = useState<number | null>(null);
  const [membersLoading, setMembersLoading] = useState(false);
  const [membersError, setMembersError] = useState<string | null>(null);

  const [invitations, setInvitations] = useState<FlowInvitationRecord[]>([]);
  const [invitationsTotal, setInvitationsTotal] = useState<number | null>(null);
  const [invitationsLoading, setInvitationsLoading] = useState(false);
  const [invitationsError, setInvitationsError] = useState<string | null>(null);
  const [dataRefreshTick, setDataRefreshTick] = useState(0);

  const org = integration.activeOrganization;
  const ent = integration.entitlement;

  // Authoritative invitable roles strictly from GET /api/v1/organizations/{org_id}/roles
  const invitableRoleOptions = integration.connected
    ? integration.roles.filter((role) => role.invitable)
    : [];
  const effectiveRole =
    invitableRoleOptions.some((r) => r.key === selectedRole)
      ? selectedRole
      : invitableRoleOptions[0]?.key || "";
  const parsed = parseInvitationRecipients(emails);

  const canSubmitInvitations =
    integration.connected &&
    integration.capabilities.canInviteMembers &&
    Boolean(org?.id) &&
    Boolean(effectiveRole) &&
    parsed.valid.length > 0 &&
    parsed.invalid.length === 0 &&
    !parsed.exceedsDraftLimit &&
    !submittingInvite;

  const loadMembers = useCallback(
    async (orgId: string, signal?: AbortSignal) => {
      setMembersLoading(true);
      setMembersError(null);
      const res = await fetchOrganizationMembers(
        orgId,
        { search, role: roleFilter },
        signal,
      );
      if (signal?.aborted) return;
      setMembersLoading(false);
      if (!res.ok) {
        setMembers([]);
        setMembersError(res.error.message);
        return;
      }
      setMembers(res.data.items);
      setMembersTotal(res.data.total);
    },
    [search, roleFilter],
  );

  const loadInvitations = useCallback(
    async (orgId: string, signal?: AbortSignal) => {
      if (!integration.capabilities.canViewPendingInvitations) {
        setInvitations([]);
        setInvitationsTotal(null);
        setInvitationsLoading(false);
        return;
      }
      setInvitationsLoading(true);
      setInvitationsError(null);
      const res = await fetchOrganizationInvitations(
        orgId,
        integration.invitableRoles,
        integration.capabilities,
        { status: "pending" },
        signal,
      );
      if (signal?.aborted) return;
      setInvitationsLoading(false);
      if (!res.ok) {
        setInvitations([]);
        setInvitationsError(res.error.message);
        return;
      }
      setInvitations(res.data.items);
      setInvitationsTotal(res.data.total);
    },
    [integration.capabilities, integration.invitableRoles],
  );

  useEffect(() => {
    if (!integration.connected || !org?.id) {
      setMembers([]);
      setMembersTotal(null);
      setMembersError(null);
      return;
    }
    const controller = new AbortController();
    void loadMembers(org.id, controller.signal);
    return () => controller.abort();
  }, [integration.connected, org?.id, loadMembers, dataRefreshTick]);

  useEffect(() => {
    if (!integration.connected || !org?.id) {
      setInvitations([]);
      setInvitationsTotal(null);
      setInvitationsError(null);
      return;
    }
    const controller = new AbortController();
    void loadInvitations(org.id, controller.signal);
    return () => controller.abort();
  }, [integration.connected, org?.id, loadInvitations, dataRefreshTick]);

  const close = () => {
    setInvite(false);
    setEmails("");
    setSelectedRole("");
    setReviewed(false);
    setBatchResult(null);
    setActionFeedback(null);
  };

  async function handleSendInvitations() {
    if (!canSubmitInvitations || !org) return;
    setSubmittingInvite(true);
    setActionFeedback(null);
    setBatchResult(null);
    const response = await sendBatchInvitations(org.id, {
      emails: parsed.valid,
      role: effectiveRole,
      locale,
    });
    setSubmittingInvite(false);
    if (!response.ok) {
      setActionFeedback(response.error.message);
      return;
    }
    setBatchResult(response.data);
    if (response.data.created_count > 0) {
      setEmails("");
      setReviewed(false);
      setDataRefreshTick((n) => n + 1);
      integration.refreshWorkspace();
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
    setBusyInvitationId(record.id);
    setActionFeedback(null);
    const response = await resendOrganizationInvitation(
      record.organizationId,
      record.id,
    );
    setBusyInvitationId(null);
    if (!response.ok) {
      setActionFeedback(response.error.message);
      return;
    }
    setActionFeedback(
      t(
        `Invitation resent to ${record.email} (${formatDeliveryStatus(
          (response.data.delivery_status as InvitationDeliveryStatus) || "queued",
          t,
        )}).`,
        `أُعيد إرسال الدعوة إلى ${record.email}.`,
      ),
    );
    setDataRefreshTick((n) => n + 1);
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
    setBusyInvitationId(revokeTarget.id);
    setActionFeedback(null);
    const response = await revokeOrganizationInvitation(
      revokeTarget.organizationId,
      revokeTarget.id,
    );
    setBusyInvitationId(null);
    const targetEmail = revokeTarget.email;
    setRevokeTarget(null);
    if (!response.ok) {
      setActionFeedback(response.error.message);
      return;
    }
    setActionFeedback(
      t(
        `Invitation for ${targetEmail} has been revoked.`,
        `تم إلغاء الدعوة المرسلة إلى ${targetEmail}.`,
      ),
    );
    setDataRefreshTick((n) => n + 1);
    integration.refreshWorkspace();
  }

  const formatNumber = (n: number) => new Intl.NumberFormat(locale).format(n);

  const memberMetric =
    membersTotal !== null
      ? formatNumber(membersTotal)
      : org && typeof org.memberCount === "number"
        ? formatNumber(org.memberCount)
        : null;
  const seatMetric = ent
    ? `${formatNumber(ent.seatsAssigned)} / ${formatNumber(ent.seatLimit)}`
    : org &&
        typeof org.seatsAssigned === "number" &&
        typeof org.seatLimit === "number"
      ? `${formatNumber(org.seatsAssigned)} / ${formatNumber(org.seatLimit)}`
      : null;
  const pendingMetric =
    invitationsTotal !== null
      ? formatNumber(invitationsTotal)
      : org && typeof org.pendingInvitationCount === "number"
        ? formatNumber(org.pendingInvitationCount)
        : null;

  const filteredInvitations = search.trim()
    ? invitations.filter((i) =>
        i.email.toLowerCase().includes(search.trim().toLowerCase()),
      )
    : invitations;

  return (
    <>
      <PageHeading
        title={t("Team", "الفريق")}
        description={t(
          "The people, permissions and seats in your workspace.",
          "الأشخاص والصلاحيات والمقاعد في مساحة عملك.",
        )}
        actions={
          !integration.identity || integration.capabilities.canInviteMembers ? (
            <Button primary onClick={() => setInvite(true)}>
              <UserPlus size={17} />
              {t("Invite members", "دعوة أعضاء")}
            </Button>
          ) : undefined
        }
      />
      {!integration.identity ? (
        <div className="notice">
          <span className="notice-icon">
            <Users size={20} />
          </span>
          <div>
            <strong>
              {t("Sign in to manage your team", "سجّل الدخول لإدارة فريقك")}
            </strong>
            <p>
              {t(
                "Sign in with your HIRZEXA Flow account to view members, roles, seats, and send team invitations.",
                "سجّل الدخول بحساب هيرزيكسا فلو لعرض الأعضاء والأدوار والمقاعد وإرسال دعوات الفريق.",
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
            <Users size={20} />
          </span>
          <div>
            <strong>
              {t("Create an organization to invite members", "أنشئ مؤسسة لدعوة الأعضاء")}
            </strong>
            <p>
              {t(
                "You are signed in to HIRZEXA Flow. Create a workspace to unlock team roles and email invitations.",
                "أنت مسجّل الدخول إلى هيرزيكسا فلو. أنشئ مساحة عمل لتفعيل أدوار الفريق ودعوات البريد.",
              )}
            </p>
          </div>
          <Button primary onClick={integration.openCreateOrganization}>
            <Plus size={16} />
            {t("Create organization", "إنشاء مؤسسة")}
          </Button>
        </div>
      ) : null}
      {actionFeedback && !invite ? (
        <div className="notice muted-notice" role="status">
          <Mail size={19} />
          <p>{actionFeedback}</p>
          <Button onClick={() => setActionFeedback(null)}>
            {t("Dismiss", "إغلاق")}
          </Button>
        </div>
      ) : null}
      <div className="metrics three">
        <Metric
          label={t("Team members", "أعضاء الفريق")}
          icon={Users}
          value={memberMetric}
          hint={
            org ? t("Active organization members", "أعضاء المؤسسة النشطون") : undefined
          }
        />
        <Metric
          label={t("Assigned seats", "المقاعد المخصصة")}
          icon={UserCheck}
          value={seatMetric}
          hint={
            ent
              ? t(
                  `${formatNumber(ent.seatsAvailable)} seats available`,
                  `${formatNumber(ent.seatsAvailable)} مقاعد متاحة`,
                )
              : undefined
          }
        />
        <Metric
          label={t("Pending invitations", "الدعوات المعلقة")}
          icon={Mail}
          value={pendingMetric}
          hint={
            org ? t("Awaiting recipient acceptance", "بانتظار قبول المستلمين") : undefined
          }
        />
      </div>
      <Panel>
        <Tabs
          value={
            integration.identity &&
            !integration.capabilities.canViewPendingInvitations &&
            tab === "invitations"
              ? "members"
              : tab
          }
          onChange={setTab}
          label={t("Team views", "طرق عرض الفريق")}
          items={
            !integration.identity ||
            integration.capabilities.canViewPendingInvitations
              ? [
                  { value: "members", label: t("Members", "الأعضاء") },
                  {
                    value: "invitations",
                    label: t("Pending invitations", "الدعوات المعلقة"),
                  },
                ]
              : [{ value: "members", label: t("Members", "الأعضاء") }]
          }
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
              value={roleFilter}
              onChange={setRoleFilter}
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
                  label: t("All departments", "كل الأقسام"),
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
                  label: t("Active", "نشط"),
                },
              ]}
            />
          </div>
        </div>
        <div
          role="tabpanel"
          id="portal-tab-panel"
          aria-label={t(
            tab === "members" ? "Members" : "Pending invitations",
            tab === "members" ? "الأعضاء" : "الدعوات المعلقة",
          )}
        >
          {tab === "members" ? (
            !integration.connected ? (
              <EmptyTable
                columns={[
                  t("Member", "العضو"),
                  t("Role", "الدور"),
                  t("Department", "القسم"),
                  t("Status", "الحالة"),
                  t("Seat", "المقعد"),
                  t("Joined", "تاريخ الانضمام"),
                ]}
                title={t("Your team will appear here", "سيظهر فريقك هنا")}
                description={
                  integration.identity
                    ? t(
                        "Select or create an organization to view team members.",
                        "اختر مؤسسة أو أنشئها لعرض أعضاء الفريق.",
                      )
                    : t(
                        "Sign in with your HIRZEXA Flow account to view team members.",
                        "سجّل الدخول بحساب هيرزيكسا فلو لعرض أعضاء الفريق.",
                      )
                }
              />
            ) : membersLoading ? (
              <DataState state="loading" />
            ) : membersError ? (
              <DataState
                state="error"
                description={membersError}
                retry={() => setDataRefreshTick((n) => n + 1)}
              />
            ) : members.length === 0 ? (
              <EmptyTable
                columns={[
                  t("Member", "العضو"),
                  t("Role", "الدور"),
                  t("Department", "القسم"),
                  t("Status", "الحالة"),
                  t("Seat", "المقعد"),
                  t("Joined", "تاريخ الانضمام"),
                ]}
                title={t("No matching members", "لا يوجد أعضاء مطابقون")}
                description={t(
                  "Adjust your filters or invite new team members.",
                  "عدّل عوامل التصفية أو ادعُ أعضاء جدد للفريق.",
                )}
              />
            ) : (
              <div
                className="table-scroll"
                tabIndex={0}
                role="region"
                aria-label={t("Team members", "أعضاء الفريق")}
              >
                <table>
                  <thead>
                    <tr>
                      <th scope="col">{t("Member", "العضو")}</th>
                      <th scope="col">{t("Role", "الدور")}</th>
                      <th scope="col">{t("Department", "القسم")}</th>
                      <th scope="col">{t("Status", "الحالة")}</th>
                      <th scope="col">{t("Seat", "المقعد")}</th>
                      <th scope="col">{t("Joined", "تاريخ الانضمام")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {members.map((member) => (
                      <tr key={member.membershipId}>
                        <td>
                          <strong>{member.displayName}</strong>
                          <div style={{ fontSize: "0.75rem", color: "var(--muted)" }}>
                            <bdi>{member.email}</bdi>
                          </div>
                        </td>
                        <td>
                          <Badge>{member.role}</Badge>
                        </td>
                        <td>
                          {member.departments.length
                            ? member.departments.join(", ")
                            : "—"}
                        </td>
                        <td>{member.status}</td>
                        <td>{member.seatStatus}</td>
                        <td>{formatShortDate(member.joinedAt, locale)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : !integration.connected ? (
            <EmptyTable
              columns={[
                t("Email", "البريد الإلكتروني"),
                t("Role", "الدور"),
                t("Invited", "تاريخ الدعوة"),
                t("Delivery status", "حالة التسليم"),
                t("Actions", "الإجراءات"),
              ]}
              title={t("Invitations will appear here", "ستظهر الدعوات هنا")}
              description={
                integration.identity
                  ? t(
                      "Select or create an organization to manage pending invitations.",
                      "اختر مؤسسة أو أنشئها لإدارة الدعوات المعلقة.",
                    )
                  : t(
                      "Sign in with your HIRZEXA Flow account to view pending invitations and delivery statuses.",
                      "سجّل الدخول بحساب هيرزيكسا فلو لعرض الدعوات المعلقة وحالات التسليم.",
                    )
              }
            />
          ) : !integration.capabilities.canViewPendingInvitations ? (
            <DataState
              state="unauthorized"
              title={t("Admin permission required", "يلزم إذن مسؤول")}
              description={t(
                "Only organization owners and admins can view and manage pending invitations.",
                "يمكن لمالكي المؤسسة ومسؤوليها فقط عرض وإدارة الدعوات المعلقة.",
              )}
            />
          ) : invitationsLoading ? (
            <DataState state="loading" />
          ) : invitationsError ? (
            <DataState
              state="error"
              description={invitationsError}
              retry={() => setDataRefreshTick((n) => n + 1)}
            />
          ) : filteredInvitations.length === 0 ? (
            <EmptyTable
              columns={[
                t("Email", "البريد الإلكتروني"),
                t("Role", "الدور"),
                t("Invited", "تاريخ الدعوة"),
                t("Delivery status", "حالة التسليم"),
                t("Actions", "الإجراءات"),
              ]}
              title={t("No pending invitations", "لا توجد دعوات معلقة")}
              description={t(
                "Invite team members to send email invitations through HIRZEXA Flow.",
                "ادعُ أعضاء الفريق لإرسال دعوات البريد الإلكتروني عبر هيرزيكسا فلو.",
              )}
            />
          ) : (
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
                  {filteredInvitations.map((record) => (
                    <tr key={record.id}>
                      <td>
                        <bdi>{record.email}</bdi>
                      </td>
                      <td>{record.roleLabel}</td>
                      <td>{formatShortDate(record.invitedAt, locale)}</td>
                      <td>
                        <Badge>
                          {formatDeliveryStatus(record.deliveryStatus, t)}
                        </Badge>
                        {record.deliveryErrorCode ? (
                          <div style={{ fontSize: "0.75rem", color: "var(--muted)", marginTop: 4 }}>
                            {record.deliveryErrorCode}
                          </div>
                        ) : null}
                      </td>
                      <td>
                        <div className="actions">
                          <Button
                            disabled={
                              !record.canResend ||
                              busyInvitationId === record.id
                            }
                            onClick={() => handleResend(record)}
                          >
                            {t("Resend", "إعادة إرسال")}
                          </Button>
                          <Button
                            disabled={
                              !record.canRevoke ||
                              busyInvitationId === record.id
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
          )}
        </div>
        <div className="table-footer">
          <span>
            {integration.connected
              ? tab === "members"
                ? t(
                    `${formatNumber(members.length)} members shown`,
                    `عرض ${formatNumber(members.length)} أعضاء`,
                  )
                : t(
                    `${formatNumber(filteredInvitations.length)} pending invitations`,
                    `${formatNumber(filteredInvitations.length)} دعوات معلقة`,
                  )
              : t("Sign in to view organization records", "سجّل الدخول لعرض سجلات المؤسسة")}
          </span>
          <div className="actions">
            {integration.connected ? (
              <Button onClick={() => setDataRefreshTick((n) => n + 1)}>
                {t("Refresh", "تحديث")}
              </Button>
            ) : null}
          </div>
        </div>
      </Panel>
      {invite ? (
        <Modal title={t("Invite your team", "ادعُ فريقك")} onClose={close}>
          <p className="modal-description">
            {integration.connected && integration.capabilities.canInviteMembers
              ? t(
                  `Invite teammates to ${org?.name || "your organization"}. HIRZEXA Flow delivers invitation emails and verifies recipient identity on acceptance.`,
                  `ادعُ أعضاء فريقك إلى ${org?.name || "مؤسستك"}. يتولى هيرزيكسا فلو إرسال دعوات البريد والتحقق من هوية المستلم عند القبول.`,
                )
              : !integration.identity
                ? t(
                    "Sign in with your HIRZEXA Flow account to send invitations. You can still check recipient email formatting below.",
                    "سجّل الدخول بحساب هيرزيكسا فلو لإرسال الدعوات. يمكنك فحص تنسيق عناوين البريد أدناه.",
                  )
                : !org
                  ? t(
                      "Create or select an organization before sending invitations.",
                      "أنشئ مؤسسة أو اخترها قبل إرسال الدعوات.",
                    )
                  : t(
                      "Your current organization role does not have permission to invite new members.",
                      "دورك الحالي في المؤسسة لا يملك صلاحية دعوة أعضاء جدد.",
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
                `Up to ${MAX_DRAFT_RECIPIENTS} unique email addresses per batch. Addresses are normalized and deduplicated before sending.`,
                `حتى ${MAX_DRAFT_RECIPIENTS} عنوان بريد فريد لكل دفعة. تُنسّق العناوين وتُزال التكرارات قبل الإرسال.`,
              )}
            </p>
            <Select
              label={t("Organization role", "الدور في المؤسسة")}
              value={effectiveRole || "unavailable"}
              onChange={(value) => setSelectedRole(value)}
              disabled={
                !integration.connected || invitableRoleOptions.length === 0
              }
              options={
                integration.connected && invitableRoleOptions.length > 0
                  ? invitableRoleOptions.map((role) => ({
                      value: role.key,
                      label: role.label,
                    }))
                  : [
                      {
                        value: "unavailable",
                        label: !integration.identity
                          ? t("Sign in to load organization roles", "سجّل الدخول لتحميل الأدوار")
                          : !org
                            ? t("Select an organization first", "اختر مؤسسة أولًا")
                            : t("No invitable roles for your role", "لا توجد أدوار قابلة للدعوة لصلاحيتك"),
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
                  t(
                    `Keep batches to ${MAX_DRAFT_RECIPIENTS} unique addresses or fewer.`,
                    `اجعل الدفعة ضمن ${MAX_DRAFT_RECIPIENTS} عنوانًا فريدًا كحد أقصى.`,
                  )
                ) : (
                  <>
                    {formatNumber(parsed.valid.length)}{" "}
                    {t(
                      "unique email addresses ready to send.",
                      "عناوين بريد فريدة جاهزة للإرسال.",
                    )}
                    {parsed.duplicateCount > 0 ? (
                      <>
                        {" "}
                        ({formatNumber(parsed.duplicateCount)}{" "}
                        {t("duplicates removed", "تكرارات تمت إزالتها")})
                      </>
                    ) : null}
                  </>
                )}
              </div>
            ) : null}
            {batchResult ? (
              <div className="draft-result" role="status">
                <strong>
                  {t(
                    `${formatNumber(batchResult.created_count)} invited · ${formatNumber(batchResult.skipped_count)} skipped · ${formatNumber(batchResult.failed_count)} failed`,
                    `تمت دعوة ${formatNumber(batchResult.created_count)} · تم تجاوز ${formatNumber(batchResult.skipped_count)} · فشل ${formatNumber(batchResult.failed_count)}`,
                  )}
                </strong>
                <ul>
                  {batchResult.results.map((item) => (
                    <li key={`${item.email}-${item.outcome}`}>
                      <bdi>{item.email}</bdi> — {formatOutcome(item.outcome, t)}
                      {item.invitation?.delivery_status
                        ? ` (${formatDeliveryStatus(
                            item.invitation
                              .delivery_status as InvitationDeliveryStatus,
                            t,
                          )})`
                        : ""}
                      {item.error_message ? `: ${item.error_message}` : ""}
                    </li>
                  ))}
                </ul>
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
                  {submittingInvite
                    ? t("Sending…", "جارٍ الإرسال…")
                    : t("Send invitations", "إرسال الدعوات")}
                </Button>
              ) : (
                <UnavailableButton>
                  {t("Send invitations", "إرسال الدعوات")}
                </UnavailableButton>
              )}
            </div>
          </form>
          {!integration.connected ? (
            <Badge>
              {!integration.identity
                ? t("Sign in required", "يلزم تسجيل الدخول")
                : t("Organization required", "يلزم اختيار مؤسسة")}
            </Badge>
          ) : !integration.capabilities.canInviteMembers ? (
            <Badge>{t("Admin permission required", "يلزم إذن مسؤول")}</Badge>
          ) : null}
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
