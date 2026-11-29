"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Mail, Search, UserCheck, UserPlus, Users } from "lucide-react";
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

export default function Team() {
  const { t, locale } = usePortal();
  const searchParams = useSearchParams();
  const [tab, setTab] = useState(
    searchParams.get("tab") === "invitations" ? "invitations" : "members",
  );
  const [search, setSearch] = useState("");
  const [invite, setInvite] = useState(false);
  const [emails, setEmails] = useState("");
  const [reviewed, setReviewed] = useState(false);
  const entries = [
    ...new Set(
      emails
        .split(/[\s,;]+/)
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean),
    ),
  ];
  const invalid = entries.filter((s) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s));
  const close = () => {
    setInvite(false);
    setEmails("");
    setReviewed(false);
  };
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
              disabled
              options={[
                {
                  value: "all",
                  label: t("Roles unavailable", "الأدوار غير متاحة"),
                },
              ]}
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
                    t("Status", "الحالة"),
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
              "Connect your organization to view and search real records.",
              "اربط مؤسستك لعرض السجلات الفعلية والبحث فيها.",
            )}
          />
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
              "Resend and revoke controls will be available for eligible invitations after connection.",
              "ستتاح إعادة الإرسال والإلغاء للدعوات المؤهلة بعد الاتصال.",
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
              "Prepare multiple email addresses. Invitations cannot be sent until your organization is connected.",
              "جهّز عدة عناوين بريد. لا يمكن إرسال الدعوات قبل ربط مؤسستك.",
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
              }}
              placeholder={t(
                "One email per line, or separate with commas",
                "بريد واحد في كل سطر، أو افصل بفواصل",
              )}
              aria-describedby="invite-help"
            />
            <p id="invite-help" className="field-help">
              {t(
                "This draft stays in this dialog and is cleared when you close it.",
                "تبقى هذه المسودة في النافذة وتُمسح عند إغلاقها.",
              )}
            </p>
            <Select
              label={t("Organization role", "الدور في المؤسسة")}
              value="unavailable"
              disabled
              options={[
                {
                  value: "unavailable",
                  label: t(
                    "Available roles are not connected",
                    "الأدوار المتاحة غير متصلة",
                  ),
                },
              ]}
            />
            {reviewed ? (
              <div className="draft-result" role="status">
                {!entries.length ? (
                  t(
                    "Add at least one email address.",
                    "أضف عنوان بريد واحدًا على الأقل.",
                  )
                ) : invalid.length ? (
                  <>
                    {t(
                      "Check these email addresses:",
                      "تحقق من عناوين البريد التالية:",
                    )}
                    <ul>
                      {invalid.map((e) => (
                        <li key={e}>
                          <bdi>{e}</bdi>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <>
                    {new Intl.NumberFormat(locale).format(entries.length)}{" "}
                    {t(
                      "unique email addresses ready for review. No invitations have been sent.",
                      "عناوين بريد فريدة جاهزة للمراجعة. لم يتم إرسال دعوات.",
                    )}
                  </>
                )}
              </div>
            ) : null}
            <div className="modal-actions">
              <Button onClick={close}>{t("Cancel", "إلغاء")}</Button>
              <Button type="submit">
                {t("Check addresses", "فحص العناوين")}
              </Button>
              <UnavailableButton>
                {t("Send invitations", "إرسال الدعوات")}
              </UnavailableButton>
            </div>
          </form>
          <Badge>{t("Sending unavailable", "الإرسال غير متاح")}</Badge>
        </Modal>
      ) : null}
    </>
  );
}
