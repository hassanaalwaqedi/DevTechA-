"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Building,
  Check,
  FolderKanban,
  Mail,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
} from "lucide-react";
import {
  assignMemberToDepartment,
  createOrganizationDepartment,
  deleteOrganizationDepartment,
  fetchOrganizationDepartments,
  fetchOrganizationInvitations,
  fetchOrganizationMembers,
  manageOrganizationSeat,
  removeMemberFromDepartment,
  removeOrganizationMember,
  resendOrganizationInvitation,
  revokeOrganizationInvitation,
  sendBatchInvitations,
  updateOrganizationDepartment,
  updateOrganizationMember,
  type BatchInvitationApiResult,
} from "@/lib/integration/bff-adapter";
import {
  MAX_DRAFT_RECIPIENTS,
  parseInvitationRecipients,
} from "@/lib/integration/recipients";
import type {
  FlowDepartmentRecord,
  FlowInvitationRecord,
  FlowMemberRecord,
  InvitationDeliveryStatus,
} from "@/lib/integration/types";
import { usePortal } from "../context";
import { formatNumber, formatRoleBadge, formatShortDate } from "../format";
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

export default function Team() {
  const { t, locale, integration } = usePortal();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab");
  const [tab, setTab] = useState(
    initialTab === "invitations"
      ? "invitations"
      : initialTab === "departments"
        ? "departments"
        : "members",
  );
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deptFilter, setDeptFilter] = useState("all");

  // Invite modal state
  const [invite, setInvite] = useState(false);
  const [emails, setEmails] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [reviewed, setReviewed] = useState(false);
  const [submittingInvite, setSubmittingInvite] = useState(false);
  const [batchResult, setBatchResult] =
    useState<BatchInvitationApiResult | null>(null);

  // Action modals & busy flags
  const [revokeTarget, setRevokeTarget] = useState<FlowInvitationRecord | null>(
    null,
  );
  const [removeMemberTarget, setRemoveMemberTarget] =
    useState<FlowMemberRecord | null>(null);
  const [deptAssignMember, setDeptAssignMember] =
    useState<FlowMemberRecord | null>(null);
  const [deptModal, setDeptModal] = useState<{
    mode: "create" | "edit";
    dept?: FlowDepartmentRecord;
  } | null>(null);
  const [deptName, setDeptName] = useState("");
  const [deptDesc, setDeptDesc] = useState("");
  const [deleteDeptTarget, setDeleteDeptTarget] =
    useState<FlowDepartmentRecord | null>(null);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    text: string;
    isError?: boolean;
  } | null>(null);

  // Live organization records
  const [members, setMembers] = useState<FlowMemberRecord[]>([]);
  const [membersTotal, setMembersTotal] = useState<number | null>(null);
  const [membersLoading, setMembersLoading] = useState(false);
  const [membersError, setMembersError] = useState<string | null>(null);

  const [invitations, setInvitations] = useState<FlowInvitationRecord[]>([]);
  const [invitationsTotal, setInvitationsTotal] = useState<number | null>(null);
  const [invitationsLoading, setInvitationsLoading] = useState(false);
  const [invitationsError, setInvitationsError] = useState<string | null>(null);

  const [departments, setDepartments] = useState<FlowDepartmentRecord[]>([]);
  const [deptsLoading, setDeptsLoading] = useState(false);
  const [deptsError, setDeptsError] = useState<string | null>(null);

  const [dataRefreshTick, setDataRefreshTick] = useState(0);

  const org = integration.activeOrganization;
  const ent = integration.entitlement;
  const perms = new Set(integration.myPermissions);
  const canUpdateRole = perms.has("members:update_role");
  const canSuspend = perms.has("members:suspend");
  const canRemoveMember = perms.has("members:remove");
  const canManageSeats = perms.has("seats:manage");
  const canManageDepartments = perms.has("departments:manage");

  const invitableRoleOptions = integration.connected
    ? integration.roles.filter((role) => role.invitable)
    : [];
  const assignableRoleOptions = integration.connected
    ? integration.roles.filter((role) => role.assignable)
    : [];
  const effectiveRole = invitableRoleOptions.some((r) => r.key === selectedRole)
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
        { search, role: roleFilter, status: statusFilter },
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
    [search, roleFilter, statusFilter],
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

  const loadDepartments = useCallback(
    async (orgId: string, signal?: AbortSignal) => {
      setDeptsLoading(true);
      setDeptsError(null);
      const res = await fetchOrganizationDepartments(orgId, signal);
      if (signal?.aborted) return;
      setDeptsLoading(false);
      if (!res.ok) {
        setDepartments([]);
        setDeptsError(res.error.message);
        return;
      }
      setDepartments(res.data.items);
    },
    [],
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

  useEffect(() => {
    if (!integration.connected || !org?.id) {
      setDepartments([]);
      setDeptsError(null);
      return;
    }
    const controller = new AbortController();
    void loadDepartments(org.id, controller.signal);
    return () => controller.abort();
  }, [integration.connected, org?.id, loadDepartments, dataRefreshTick]);

  const closeInvite = () => {
    setInvite(false);
    setEmails("");
    setSelectedRole("");
    setReviewed(false);
    setBatchResult(null);
    setFeedback(null);
  };

  async function handleSendInvitations() {
    if (!canSubmitInvitations || !org) return;
    setSubmittingInvite(true);
    setFeedback(null);
    setBatchResult(null);
    const response = await sendBatchInvitations(org.id, {
      emails: parsed.valid,
      role: effectiveRole,
      locale,
    });
    setSubmittingInvite(false);
    if (!response.ok) {
      setFeedback({ text: response.error.message, isError: true });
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

  async function handleRoleChange(member: FlowMemberRecord, nextRole: string) {
    if (!org || nextRole === member.role) return;
    setBusyId(member.membershipId);
    setFeedback(null);
    const res = await updateOrganizationMember(org.id, member.membershipId, {
      role: nextRole,
    });
    setBusyId(null);
    if (!res.ok) {
      setFeedback({ text: res.error.message, isError: true });
      return;
    }
    setFeedback({
      text: t(
        `Updated ${member.displayName}'s role to ${formatRoleBadge(nextRole, t)}.`,
        `تم تحديث دور ${member.displayName} إلى ${formatRoleBadge(nextRole, t)}.`,
      ),
    });
    setDataRefreshTick((n) => n + 1);
  }

  async function handleToggleSuspend(member: FlowMemberRecord) {
    if (!org) return;
    const nextStatus = member.status === "suspended" ? "active" : "suspended";
    setBusyId(member.membershipId);
    setFeedback(null);
    const res = await updateOrganizationMember(org.id, member.membershipId, {
      status: nextStatus,
    });
    setBusyId(null);
    if (!res.ok) {
      setFeedback({ text: res.error.message, isError: true });
      return;
    }
    setFeedback({
      text:
        nextStatus === "suspended"
          ? t(
              `${member.displayName} has been suspended.`,
              `تم إيقاف عضوية ${member.displayName}.`,
            )
          : t(
              `${member.displayName} has been reactivated.`,
              `تمت إعادة تفعيل عضوية ${member.displayName}.`,
            ),
    });
    setDataRefreshTick((n) => n + 1);
    integration.refreshWorkspace();
  }

  async function handleConfirmRemoveMember() {
    if (!org || !removeMemberTarget) return;
    setBusyId(removeMemberTarget.membershipId);
    setFeedback(null);
    const targetName = removeMemberTarget.displayName;
    const res = await removeOrganizationMember(
      org.id,
      removeMemberTarget.membershipId,
    );
    setBusyId(null);
    setRemoveMemberTarget(null);
    if (!res.ok) {
      setFeedback({ text: res.error.message, isError: true });
      return;
    }
    setFeedback({
      text: t(
        `${targetName} has been removed from the organization.`,
        `تمت إزالة ${targetName} من المؤسسة.`,
      ),
    });
    setDataRefreshTick((n) => n + 1);
    integration.refreshWorkspace();
  }

  async function handleSeatToggle(member: FlowMemberRecord) {
    if (!org) return;
    const action = member.seatStatus === "assigned" ? "release" : "assign";
    setBusyId(member.membershipId);
    setFeedback(null);
    const res = await manageOrganizationSeat(org.id, action, member.membershipId);
    setBusyId(null);
    if (!res.ok) {
      setFeedback({ text: res.error.message, isError: true });
      return;
    }
    setFeedback({
      text:
        action === "assign"
          ? t(
              `Assigned a seat to ${member.displayName}.`,
              `تم تخصيص مقعد لـ ${member.displayName}.`,
            )
          : t(
              `Released seat from ${member.displayName}.`,
              `تم تحرير المقعد من ${member.displayName}.`,
            ),
    });
    setDataRefreshTick((n) => n + 1);
    integration.refreshWorkspace();
  }

  async function handleToggleMemberDept(
    member: FlowMemberRecord,
    dept: FlowDepartmentRecord,
  ) {
    if (!org) return;
    const hasDept = member.departmentChips.some((c) => c.id === dept.id);
    setBusyId(`${member.membershipId}:${dept.id}`);
    setFeedback(null);
    const res = hasDept
      ? await removeMemberFromDepartment(org.id, dept.id, member.membershipId)
      : await assignMemberToDepartment(org.id, dept.id, member.membershipId);
    setBusyId(null);
    if (!res.ok) {
      setFeedback({ text: res.error.message, isError: true });
      return;
    }
    // Optimistically update dialog member chips & trigger refresh
    setDeptAssignMember((prev) => {
      if (!prev || prev.membershipId !== member.membershipId) return prev;
      const nextChips = hasDept
        ? prev.departmentChips.filter((c) => c.id !== dept.id)
        : [...prev.departmentChips, { id: dept.id, name: dept.name }];
      return {
        ...prev,
        departmentChips: nextChips,
        departments: nextChips.map((c) => c.name),
      };
    });
    setDataRefreshTick((n) => n + 1);
  }

  async function handleSaveDepartment(e: React.FormEvent) {
    e.preventDefault();
    if (!org || !deptModal) return;
    const trimmed = deptName.trim();
    if (trimmed.length < 2) return;
    setBusyId("dept-modal");
    setFeedback(null);
    const res =
      deptModal.mode === "create"
        ? await createOrganizationDepartment(org.id, {
            name: trimmed,
            description: deptDesc.trim(),
          })
        : await updateOrganizationDepartment(org.id, deptModal.dept!.id, {
            name: trimmed,
            description: deptDesc.trim(),
          });
    setBusyId(null);
    if (!res.ok) {
      setFeedback({ text: res.error.message, isError: true });
      return;
    }
    setDeptModal(null);
    setDeptName("");
    setDeptDesc("");
    setFeedback({
      text:
        deptModal.mode === "create"
          ? t(`Created department "${trimmed}".`, `تم إنشاء قسم "${trimmed}".`)
          : t(`Updated department "${trimmed}".`, `تم تحديث قسم "${trimmed}".`),
    });
    setDataRefreshTick((n) => n + 1);
  }

  async function handleConfirmDeleteDept() {
    if (!org || !deleteDeptTarget) return;
    setBusyId(deleteDeptTarget.id);
    setFeedback(null);
    const targetName = deleteDeptTarget.name;
    const res = await deleteOrganizationDepartment(org.id, deleteDeptTarget.id);
    setBusyId(null);
    setDeleteDeptTarget(null);
    if (!res.ok) {
      setFeedback({ text: res.error.message, isError: true });
      return;
    }
    setFeedback({
      text: t(`Deleted department "${targetName}".`, `تم حذف قسم "${targetName}".`),
    });
    setDataRefreshTick((n) => n + 1);
  }

  async function handleResend(record: FlowInvitationRecord) {
    if (!record.canResend) return;
    setBusyId(record.id);
    setFeedback(null);
    const response = await resendOrganizationInvitation(
      record.organizationId,
      record.id,
    );
    setBusyId(null);
    if (!response.ok) {
      setFeedback({ text: response.error.message, isError: true });
      return;
    }
    setFeedback({
      text: t(
        `Invitation resent to ${record.email} (${formatDeliveryStatus(
          (response.data.delivery_status as InvitationDeliveryStatus) || "queued",
          t,
        )}).`,
        `أُعيد إرسال الدعوة إلى ${record.email}.`,
      ),
    });
    setDataRefreshTick((n) => n + 1);
  }

  async function handleConfirmRevoke() {
    if (!revokeTarget) return;
    setBusyId(revokeTarget.id);
    setFeedback(null);
    const targetEmail = revokeTarget.email;
    const response = await revokeOrganizationInvitation(
      revokeTarget.organizationId,
      revokeTarget.id,
    );
    setBusyId(null);
    setRevokeTarget(null);
    if (!response.ok) {
      setFeedback({ text: response.error.message, isError: true });
      return;
    }
    setFeedback({
      text: t(
        `Invitation for ${targetEmail} has been revoked.`,
        `تم إلغاء الدعوة المرسلة إلى ${targetEmail}.`,
      ),
    });
    setDataRefreshTick((n) => n + 1);
    integration.refreshWorkspace();
  }

  const memberMetric =
    membersTotal !== null
      ? formatNumber(membersTotal, locale)
      : org && typeof org.memberCount === "number"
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
    invitationsTotal !== null
      ? formatNumber(invitationsTotal, locale)
      : org && typeof org.pendingInvitationCount === "number"
        ? formatNumber(org.pendingInvitationCount, locale)
        : null;

  const filteredMembers =
    deptFilter === "all"
      ? members
      : members.filter((m) =>
          m.departmentChips.some((c) => c.id === deptFilter),
        );

  const filteredInvitations = search.trim()
    ? invitations.filter((i) =>
        i.email.toLowerCase().includes(search.trim().toLowerCase()),
      )
    : invitations;

  const tabItems = [
    { value: "members", label: t("Members", "الأعضاء") },
    ...(!integration.identity || integration.capabilities.canViewPendingInvitations
      ? [{ value: "invitations", label: t("Pending invitations", "الدعوات المعلقة") }]
      : []),
    { value: "departments", label: t("Departments", "الأقسام") },
  ];

  return (
    <>
      <PageHeading
        title={t("Team", "الفريق")}
        description={t(
          "Manage people, roles, departments, seats, and invitations.",
          "إدارة الأعضاء والأدوار والأقسام والمقاعد والدعوات.",
        )}
        actions={
          <>
            {canManageDepartments && integration.connected ? (
              <Button
                onClick={() => {
                  setDeptName("");
                  setDeptDesc("");
                  setDeptModal({ mode: "create" });
                }}
              >
                <FolderKanban size={16} />
                {t("New department", "قسم جديد")}
              </Button>
            ) : null}
            {!integration.identity || integration.capabilities.canInviteMembers ? (
              <Button primary onClick={() => setInvite(true)}>
                <UserPlus size={17} />
                {t("Invite members", "دعوة أعضاء")}
              </Button>
            ) : null}
          </>
        }
      />

      {feedback && !invite ? (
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
            org ? t("Awaiting recipient acceptance", "بانتظار قبول المستلمين") : undefined
          }
        />
      </div>

      <Panel>
        <Tabs
          value={tab}
          onChange={setTab}
          label={t("Team views", "طرق عرض الفريق")}
          items={tabItems}
        />

        {tab !== "departments" ? (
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
            {tab === "members" ? (
              <div className="filters compact-filters">
                <Select
                  label={t("Role", "الدور")}
                  value={roleFilter}
                  onChange={setRoleFilter}
                  disabled={!integration.connected || integration.roles.length === 0}
                  options={[
                    { value: "all", label: t("All roles", "كل الأدوار") },
                    ...integration.roles.map((r) => ({
                      value: r.key,
                      label: r.label,
                    })),
                  ]}
                />
                <Select
                  label={t("Department", "القسم")}
                  value={deptFilter}
                  onChange={setDeptFilter}
                  disabled={!integration.connected}
                  options={[
                    { value: "all", label: t("All departments", "كل الأقسام") },
                    ...departments.map((d) => ({ value: d.id, label: d.name })),
                  ]}
                />
                <Select
                  label={t("Status", "الحالة")}
                  value={statusFilter}
                  onChange={setStatusFilter}
                  disabled={!integration.connected}
                  options={[
                    { value: "all", label: t("All statuses", "كل الحالات") },
                    { value: "active", label: t("Active", "نشط") },
                    { value: "suspended", label: t("Suspended", "موقوف") },
                  ]}
                />
              </div>
            ) : null}
          </div>
        ) : null}

        <div role="tabpanel" id="portal-tab-panel">
          {tab === "members" ? (
            !integration.identity ? (
              <EmptyTable
                columns={[
                  t("Member", "العضو"),
                  t("Role", "الدور"),
                  t("Departments", "الأقسام"),
                  t("Status", "الحالة"),
                  t("Seat", "المقعد"),
                  t("Actions", "الإجراءات"),
                ]}
                title={t("Your team will appear here", "سيظهر فريقك هنا")}
              />
            ) : !integration.connected || membersLoading ? (
              <DataState state="loading" />
            ) : membersError ? (
              <DataState
                state="error"
                description={membersError}
                retry={() => setDataRefreshTick((n) => n + 1)}
              />
            ) : filteredMembers.length === 0 ? (
              <EmptyTable
                columns={[
                  t("Member", "العضو"),
                  t("Role", "الدور"),
                  t("Departments", "الأقسام"),
                  t("Status", "الحالة"),
                  t("Seat", "المقعد"),
                  t("Actions", "الإجراءات"),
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
                      <th scope="col">{t("Departments", "الأقسام")}</th>
                      <th scope="col">{t("Status", "الحالة")}</th>
                      <th scope="col">{t("Seat", "المقعد")}</th>
                      <th scope="col">{t("Joined", "تاريخ الانضمام")}</th>
                      <th scope="col">{t("Actions", "الإجراءات")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMembers.map((member) => {
                      const isSelf = member.userId === integration.identity?.userId;
                      const isOwner = member.role.toLowerCase() === "owner";
                      const isBusy = busyId === member.membershipId;
                      const canEditThisRole =
                        canUpdateRole &&
                        !isOwner &&
                        !isSelf &&
                        assignableRoleOptions.length > 0;
                      const canEditThisStatus = canSuspend && !isOwner && !isSelf;
                      const canRemoveThis = canRemoveMember && !isOwner && !isSelf;

                      return (
                        <tr key={member.membershipId}>
                          <td>
                            <strong>
                              {member.displayName}{" "}
                              {isSelf ? (
                                <Badge variant="success">{t("You", "أنت")}</Badge>
                              ) : null}
                            </strong>
                            <div style={{ fontSize: "0.75rem", color: "var(--muted)" }}>
                              <bdi>{member.email}</bdi>
                            </div>
                          </td>
                          <td>
                            {canEditThisRole ? (
                              <select
                                className="inline-select"
                                aria-label={t(
                                  `Role for ${member.displayName}`,
                                  `دور ${member.displayName}`,
                                )}
                                value={member.role}
                                disabled={isBusy}
                                onChange={(e) =>
                                  handleRoleChange(member, e.target.value)
                                }
                              >
                                {assignableRoleOptions.map((r) => (
                                  <option key={r.key} value={r.key}>
                                    {r.label}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <Badge>{formatRoleBadge(member.role, t)}</Badge>
                            )}
                          </td>
                          <td>
                            <div className="chip-list">
                              {member.departmentChips.length > 0 ? (
                                member.departmentChips.map((chip) => (
                                  <Badge key={chip.id}>{chip.name}</Badge>
                                ))
                              ) : (
                                <span style={{ color: "var(--muted)" }}>—</span>
                              )}
                              {canManageDepartments && departments.length > 0 ? (
                                <button
                                  type="button"
                                  className="button small"
                                  onClick={() => setDeptAssignMember(member)}
                                  title={t("Assign departments", "تعيين الأقسام")}
                                >
                                  <Pencil size={12} />
                                </button>
                              ) : null}
                            </div>
                          </td>
                          <td>
                            <Badge
                              variant={
                                member.status === "active"
                                  ? "success"
                                  : member.status === "suspended"
                                    ? "warning"
                                    : "default"
                              }
                            >
                              {member.status === "active"
                                ? t("Active", "نشط")
                                : member.status === "suspended"
                                  ? t("Suspended", "موقوف")
                                  : member.status}
                            </Badge>
                          </td>
                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                              <Badge
                                variant={
                                  member.seatStatus === "assigned"
                                    ? "success"
                                    : "default"
                                }
                              >
                                {member.seatStatus === "assigned"
                                  ? t("Assigned", "مخصص")
                                  : t("Unassigned", "غير مخصص")}
                              </Badge>
                              {canManageSeats && member.status === "active" ? (
                                <Button
                                  small
                                  disabled={isBusy}
                                  onClick={() => handleSeatToggle(member)}
                                >
                                  {member.seatStatus === "assigned"
                                    ? t("Release", "تحرير")
                                    : t("Assign", "تخصيص")}
                                </Button>
                              ) : null}
                            </div>
                          </td>
                          <td>{formatShortDate(member.joinedAt, locale)}</td>
                          <td>
                            <div className="actions">
                              {canEditThisStatus ? (
                                <Button
                                  small
                                  disabled={isBusy}
                                  onClick={() => handleToggleSuspend(member)}
                                >
                                  {member.status === "suspended"
                                    ? t("Reactivate", "إعادة تفعيل")
                                    : t("Suspend", "إيقاف")}
                                </Button>
                              ) : null}
                              {canRemoveThis ? (
                                <Button
                                  small
                                  danger
                                  disabled={isBusy}
                                  onClick={() => setRemoveMemberTarget(member)}
                                >
                                  <UserMinus size={13} />
                                  {t("Remove", "إزالة")}
                                </Button>
                              ) : null}
                              {!canEditThisStatus && !canRemoveThis ? (
                                <span style={{ color: "var(--muted)", fontSize: "0.78rem" }}>
                                  —
                                </span>
                              ) : null}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )
          ) : tab === "invitations" ? (
            !integration.identity ? (
              <EmptyTable
                columns={[
                  t("Email", "البريد الإلكتروني"),
                  t("Role", "الدور"),
                  t("Invited", "تاريخ الدعوة"),
                  t("Delivery status", "حالة التسليم"),
                  t("Actions", "الإجراءات"),
                ]}
                title={t("Invitations will appear here", "ستظهر الدعوات هنا")}
              />
            ) : !integration.connected ? (
              <DataState state="loading" />
            ) : !integration.capabilities.canViewPendingInvitations ? (
              <DataState
                state="unauthorized"
                title={t("Admin permission required", "يلزم إذن مسؤول")}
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
                          <Badge
                            variant={
                              record.deliveryStatus === "delivered" ||
                              record.deliveryStatus === "sent"
                                ? "success"
                                : record.deliveryStatus === "bounced" ||
                                    record.deliveryStatus === "failed"
                                  ? "danger"
                                  : "default"
                            }
                          >
                            {formatDeliveryStatus(record.deliveryStatus, t)}
                          </Badge>
                          {record.deliveryErrorCode ? (
                            <div
                              style={{
                                fontSize: "0.75rem",
                                color: "var(--muted)",
                                marginTop: 4,
                              }}
                            >
                              {record.deliveryErrorCode}
                            </div>
                          ) : null}
                        </td>
                        <td>
                          <div className="actions">
                            <Button
                              small
                              disabled={!record.canResend || busyId === record.id}
                              onClick={() => handleResend(record)}
                            >
                              {t("Resend", "إعادة إرسال")}
                            </Button>
                            <Button
                              small
                              danger
                              disabled={!record.canRevoke || busyId === record.id}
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
            )
          ) : !integration.identity ? (
            <DataState
              title={t("Sign in to manage departments", "سجّل الدخول لإدارة الأقسام")}
            />
          ) : !integration.connected || deptsLoading ? (
            <DataState state="loading" />
          ) : deptsError ? (
            <DataState
              state="error"
              description={deptsError}
              retry={() => setDataRefreshTick((n) => n + 1)}
            />
          ) : departments.length === 0 ? (
            <DataState
              state="empty"
              title={t("No departments yet", "لا توجد أقسام بعد")}
              description={t(
                "Create departments (e.g. Engineering, Sales, Support) to organize members and filter usage analytics.",
                "أنشئ أقسامًا (مثل الهندسة والمبيعات والدعم) لتنظيم الأعضاء وتصفية تحليلات الاستخدام.",
              )}
            />
          ) : (
            <div
              className="table-scroll"
              tabIndex={0}
              role="region"
              aria-label={t("Departments", "الأقسام")}
            >
              <table>
                <thead>
                  <tr>
                    <th scope="col">{t("Department", "القسم")}</th>
                    <th scope="col">{t("Description", "الوصف")}</th>
                    <th scope="col">{t("Members", "الأعضاء")}</th>
                    <th scope="col">{t("Created", "تاريخ الإنشاء")}</th>
                    <th scope="col">{t("Actions", "الإجراءات")}</th>
                  </tr>
                </thead>
                <tbody>
                  {departments.map((dept) => (
                    <tr key={dept.id}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <Building size={15} />
                          <strong>{dept.name}</strong>
                        </div>
                      </td>
                      <td style={{ color: "var(--muted)" }}>
                        {dept.description || "—"}
                      </td>
                      <td>
                        <Badge>{formatNumber(dept.memberCount, locale)}</Badge>
                      </td>
                      <td>{formatShortDate(dept.createdAt, locale)}</td>
                      <td>
                        {canManageDepartments ? (
                          <div className="actions">
                            <Button
                              small
                              onClick={() => {
                                setDeptName(dept.name);
                                setDeptDesc(dept.description);
                                setDeptModal({ mode: "edit", dept });
                              }}
                            >
                              <Pencil size={13} />
                              {t("Edit", "تعديل")}
                            </Button>
                            <Button
                              small
                              danger
                              disabled={busyId === dept.id}
                              onClick={() => setDeleteDeptTarget(dept)}
                            >
                              <Trash2 size={13} />
                              {t("Delete", "حذف")}
                            </Button>
                          </div>
                        ) : (
                          "—"
                        )}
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
                    `${formatNumber(filteredMembers.length, locale)} members shown`,
                    `عرض ${formatNumber(filteredMembers.length, locale)} أعضاء`,
                  )
                : tab === "invitations"
                  ? t(
                      `${formatNumber(filteredInvitations.length, locale)} pending invitations`,
                      `${formatNumber(filteredInvitations.length, locale)} دعوات معلقة`,
                    )
                  : t(
                      `${formatNumber(departments.length, locale)} departments`,
                      `${formatNumber(departments.length, locale)} أقسام`,
                    )
              : t(
                  "Sign in to view organization records",
                  "سجّل الدخول لعرض سجلات المؤسسة",
                )}
          </span>
          <div className="actions">
            {integration.connected ? (
              <Button small onClick={() => setDataRefreshTick((n) => n + 1)}>
                {t("Refresh", "تحديث")}
              </Button>
            ) : null}
          </div>
        </div>
      </Panel>

      {/* Invite Members Modal */}
      {invite ? (
        <Modal title={t("Invite your team", "ادعُ فريقك")} onClose={closeInvite}>
          <p className="modal-description">
            {integration.connected && integration.capabilities.canInviteMembers
              ? t(
                  `Invite teammates to ${org?.name || "your organization"}. HIRZEXA Flow delivers invitation emails and verifies recipient identity on acceptance.`,
                  `ادعُ أعضاء فريقك إلى ${org?.name || "مؤسستك"}. يتولى هيرزيكسا فلو إرسال دعوات البريد والتحقق من هوية المستلم عند القبول.`,
                )
              : t(
                  "Sign in as an organization owner or admin to send invitations.",
                  "سجّل الدخول كمالك أو مسؤول للمؤسسة لإرسال الدعوات.",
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
                setFeedback(null);
              }}
              placeholder={t(
                "One email per line, or separate with commas",
                "بريد واحد في كل سطر، أو افصل بفواصل",
              )}
              aria-describedby="invite-help"
            />
            <p id="invite-help" className="field-help">
              {t(
                `Up to ${MAX_DRAFT_RECIPIENTS} unique email addresses per batch.`,
                `حتى ${MAX_DRAFT_RECIPIENTS} عنوان بريد فريد لكل دفعة.`,
              )}
            </p>
            <Select
              label={t("Organization role", "الدور في المؤسسة")}
              value={effectiveRole || "unavailable"}
              onChange={setSelectedRole}
              disabled={!integration.connected || invitableRoleOptions.length === 0}
              options={
                integration.connected && invitableRoleOptions.length > 0
                  ? invitableRoleOptions.map((role) => ({
                      value: role.key,
                      label: role.label,
                    }))
                  : [{ value: "unavailable", label: t("Unavailable", "غير متاح") }]
              }
            />
            {reviewed ? (
              <div className="draft-result" role="status">
                {!parsed.unique.length ? (
                  t("Add at least one email address.", "أضف عنوان بريد واحدًا على الأقل.")
                ) : parsed.invalid.length ? (
                  <>
                    {t("Check these email addresses:", "تحقق من عناوين البريد التالية:")}
                    <ul>
                      {parsed.invalid.map((e) => (
                        <li key={e}>
                          <bdi>{e}</bdi>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : parsed.exceedsDraftLimit ? (
                  t(
                    `Keep batches to ${MAX_DRAFT_RECIPIENTS} unique addresses or fewer.`,
                    `اجعل الدفعة ضمن ${MAX_DRAFT_RECIPIENTS} عنوانًا فريدًا كحد أقصى.`,
                  )
                ) : (
                  <>
                    {formatNumber(parsed.valid.length, locale)}{" "}
                    {t("unique email addresses ready to send.", "عناوين بريد فريدة جاهزة للإرسال.")}
                  </>
                )}
              </div>
            ) : null}
            {batchResult ? (
              <div className="draft-result" role="status">
                <strong>
                  {t(
                    `${formatNumber(batchResult.created_count, locale)} invited · ${formatNumber(batchResult.skipped_count, locale)} skipped · ${formatNumber(batchResult.failed_count, locale)} failed`,
                    `تمت دعوة ${formatNumber(batchResult.created_count, locale)} · تم تجاوز ${formatNumber(batchResult.skipped_count, locale)} · فشل ${formatNumber(batchResult.failed_count, locale)}`,
                  )}
                </strong>
                <ul>
                  {batchResult.results.map((item) => (
                    <li key={`${item.email}-${item.outcome}`}>
                      <bdi>{item.email}</bdi> — {formatOutcome(item.outcome, t)}
                      {item.error_message ? `: ${item.error_message}` : ""}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {feedback ? (
              <div className="draft-result" role="alert">
                {feedback.text}
              </div>
            ) : null}
            <div className="modal-actions">
              <Button onClick={closeInvite}>{t("Cancel", "إلغاء")}</Button>
              <Button type="submit">{t("Check addresses", "فحص العناوين")}</Button>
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
        </Modal>
      ) : null}

      {/* Revoke Invitation Modal */}
      {revokeTarget ? (
        <Modal
          title={t("Revoke invitation", "إلغاء الدعوة")}
          onClose={() => setRevokeTarget(null)}
        >
          <p className="modal-description">
            {t(
              `Revoke the pending invitation for ${revokeTarget.email}?`,
              `هل تريد إلغاء الدعوة المعلقة للبريد ${revokeTarget.email}؟`,
            )}
          </p>
          <div className="modal-actions">
            <Button onClick={() => setRevokeTarget(null)}>
              {t("Cancel", "إلغاء")}
            </Button>
            <Button primary danger onClick={handleConfirmRevoke}>
              {t("Confirm revoke", "تأكيد الإلغاء")}
            </Button>
          </div>
        </Modal>
      ) : null}

      {/* Remove Member Confirmation Modal */}
      {removeMemberTarget ? (
        <Modal
          title={t("Remove team member", "إزالة عضو من الفريق")}
          onClose={() => setRemoveMemberTarget(null)}
        >
          <p className="modal-description">
            {t(
              `Remove ${removeMemberTarget.displayName} (${removeMemberTarget.email}) from ${org?.name || "this organization"}? Their seat will be released immediately and they will lose access to shared workspace resources.`,
              `هل تريد إزالة ${removeMemberTarget.displayName} (${removeMemberTarget.email}) من ${org?.name || "هذه المؤسسة"}؟ سيُحرَّر مقعدهم فورًا ويفقدون الوصول إلى موارد مساحة العمل المشتركة.`,
            )}
          </p>
          <div className="modal-actions">
            <Button onClick={() => setRemoveMemberTarget(null)}>
              {t("Cancel", "إلغاء")}
            </Button>
            <Button primary danger onClick={handleConfirmRemoveMember}>
              {t("Remove member", "إزالة العضو")}
            </Button>
          </div>
        </Modal>
      ) : null}

      {/* Assign Member Departments Modal */}
      {deptAssignMember ? (
        <Modal
          title={t(
            `Departments for ${deptAssignMember.displayName}`,
            `أقسام ${deptAssignMember.displayName}`,
          )}
          onClose={() => setDeptAssignMember(null)}
        >
          <p className="modal-description">
            {t(
              "Select which departments this teammate belongs to.",
              "اختر الأقسام التي ينتمي إليها هذا العضو.",
            )}
          </p>
          <div style={{ display: "grid", gap: 8 }}>
            {departments.map((dept) => {
              const checked = deptAssignMember.departmentChips.some(
                (c) => c.id === dept.id,
              );
              const busy = busyId === `${deptAssignMember.membershipId}:${dept.id}`;
              return (
                <button
                  key={dept.id}
                  type="button"
                  disabled={busy}
                  onClick={() => handleToggleMemberDept(deptAssignMember, dept)}
                  className="org-switcher-item"
                  aria-selected={checked}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <span>
                    <strong>{dept.name}</strong>
                    {dept.description ? <small>{dept.description}</small> : null}
                  </span>
                  {checked ? <Check size={16} /> : null}
                </button>
              );
            })}
          </div>
          <div className="modal-actions">
            <Button primary onClick={() => setDeptAssignMember(null)}>
              {t("Done", "تم")}
            </Button>
          </div>
        </Modal>
      ) : null}

      {/* Create / Edit Department Modal */}
      {deptModal ? (
        <Modal
          title={
            deptModal.mode === "create"
              ? t("Create department", "إنشاء قسم جديد")
              : t("Edit department", "تعديل القسم")
          }
          onClose={() => setDeptModal(null)}
        >
          <form onSubmit={handleSaveDepartment} style={{ marginTop: 14 }}>
            <label className="field-label" htmlFor="dept-name-input">
              {t("Department name", "اسم القسم")}
            </label>
            <input
              id="dept-name-input"
              className="modal-input"
              required
              minLength={2}
              maxLength={120}
              value={deptName}
              onChange={(e) => setDeptName(e.target.value)}
              placeholder={t("e.g. Engineering", "مثال: الهندسة")}
              style={{ marginBottom: 14 }}
            />
            <label className="field-label" htmlFor="dept-desc-input">
              {t("Description (optional)", "الوصف (اختياري)")}
            </label>
            <input
              id="dept-desc-input"
              className="modal-input"
              maxLength={320}
              value={deptDesc}
              onChange={(e) => setDeptDesc(e.target.value)}
              placeholder={t("Short summary of this team", "وصف مختصر لهذا القسم")}
            />
            <div className="modal-actions">
              <Button onClick={() => setDeptModal(null)}>
                {t("Cancel", "إلغاء")}
              </Button>
              <Button primary type="submit" disabled={busyId === "dept-modal"}>
                {deptModal.mode === "create"
                  ? t("Create", "إنشاء")
                  : t("Save changes", "حفظ التغييرات")}
              </Button>
            </div>
          </form>
        </Modal>
      ) : null}

      {/* Delete Department Confirmation Modal */}
      {deleteDeptTarget ? (
        <Modal
          title={t("Delete department", "حذف القسم")}
          onClose={() => setDeleteDeptTarget(null)}
        >
          <p className="modal-description">
            {t(
              `Delete "${deleteDeptTarget.name}"? Members will remain in the organization, only the department grouping will be removed.`,
              `هل تريد حذف قسم "${deleteDeptTarget.name}"؟ سيبقى الأعضاء في المؤسسة ولن يُزال سوى تجميع القسم.`,
            )}
          </p>
          <div className="modal-actions">
            <Button onClick={() => setDeleteDeptTarget(null)}>
              {t("Cancel", "إلغاء")}
            </Button>
            <Button primary danger onClick={handleConfirmDeleteDept}>
              {t("Delete department", "حذف القسم")}
            </Button>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
