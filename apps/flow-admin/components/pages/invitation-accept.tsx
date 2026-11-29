"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  LockKeyhole,
  LogOut,
  MailCheck,
  ShieldCheck,
} from "lucide-react";
import { usePortal } from "../context";
import {
  Badge,
  Button,
  DataState,
  PageHeading,
  Panel,
  UnavailableButton,
} from "../ui";

const EPHEMERAL_STORAGE_KEY = "hirzexa_flow_pending_invite_token";

interface SessionPayload {
  authenticated: boolean;
  user: {
    id: string;
    email: string;
    display_name: string;
  } | null;
}

interface InspectPayload {
  id: string;
  organization_id: string;
  organization_name: string;
  organization_slug?: string | null;
  role: string;
  invited_email: string;
  status: string;
  expires_at?: string | null;
  email_matches_current_user: boolean;
}

type FlowPhase =
  | "initializing"
  | "missing_token"
  | "unauthenticated"
  | "inspecting"
  | "ready"
  | "email_mismatch"
  | "inactive_invitation"
  | "submitting"
  | "accepted"
  | "rejected"
  | "error";

function extractTokenFromHash(hash: string): string | null {
  const cleaned = hash.startsWith("#") ? hash.slice(1) : hash;
  if (!cleaned) return null;
  const params = new URLSearchParams(cleaned);
  const token = (params.get("token") || "").trim();
  return token.length >= 8 ? token : null;
}

export function InvitationAcceptFlow() {
  const { t } = usePortal();
  const [phase, setPhase] = useState<FlowPhase>("initializing");
  const [token, setToken] = useState<string | null>(null);
  const [session, setSession] = useState<SessionPayload | null>(null);
  const [preview, setPreview] = useState<InspectPayload | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [acceptedOrgName, setAcceptedOrgName] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    // 1. Extract token strictly from URL fragment (#token=...) and strip immediately.
    let extracted: string | null = null;
    if (typeof window !== "undefined") {
      extracted = extractTokenFromHash(window.location.hash);
      if (window.location.hash) {
        window.history.replaceState(null, "", window.location.pathname);
      }
      if (!extracted) {
        try {
          const restored = window.sessionStorage.getItem(EPHEMERAL_STORAGE_KEY);
          if (restored) {
            extracted = restored;
            window.sessionStorage.removeItem(EPHEMERAL_STORAGE_KEY);
          }
        } catch {
          // Ignore storage unavailability.
        }
      }
    }

    if (active) setToken(extracted);

    async function bootstrap() {
      try {
        const res = await fetch("/admin.flow/api/auth/session", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        });
        const data = (await res.json()) as SessionPayload;
        if (!active) return;
        setSession(data);

        if (!extracted) {
          setPhase("missing_token");
          return;
        }
        if (!data.authenticated) {
          setPhase("unauthenticated");
          return;
        }

        setPhase("inspecting");
        const inspectRes = await fetch("/admin.flow/api/invitations/inspect", {
          method: "POST",
          credentials: "same-origin",
          cache: "no-store",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: extracted }),
        });
        const inspectBody = await inspectRes.json();
        if (!active) return;

        if (!inspectRes.ok) {
          setErrorMessage(
            inspectBody?.error?.message ||
              t(
                "This invitation link could not be verified or is no longer active.",
                "تعذّر التحقق من رابط الدعوة أو لم يعد نشطًا.",
              ),
          );
          setPhase("error");
          return;
        }

        const inspected = inspectBody as InspectPayload;
        setPreview(inspected);
        if (inspected.status !== "pending") {
          setPhase("inactive_invitation");
        } else if (!inspected.email_matches_current_user) {
          setPhase("email_mismatch");
        } else {
          setPhase("ready");
        }
      } catch {
        if (!active) return;
        setErrorMessage(
          t(
            "Unable to reach the HIRZEXA Flow service right now.",
            "تعذّر الاتصال بخدمة هيرزيكسا فلو حاليًا.",
          ),
        );
        setPhase("error");
      }
    }

    void bootstrap();
    return () => {
      active = false;
    };
  }, [t]);

  function beginSignIn() {
    if (token && typeof window !== "undefined") {
      try {
        window.sessionStorage.setItem(EPHEMERAL_STORAGE_KEY, token);
      } catch {
        // Ignore storage errors.
      }
    }
    window.location.assign(
      "/admin.flow/api/auth/login?returnTo=%2Fadmin.flow%2Finvitations%2Faccept",
    );
  }

  async function handleSignOutAndSwitch() {
    if (token && typeof window !== "undefined") {
      try {
        window.sessionStorage.setItem(EPHEMERAL_STORAGE_KEY, token);
      } catch {
        // Ignore storage errors.
      }
    }
    await fetch("/admin.flow/api/auth/logout", {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
    });
    window.location.assign(
      "/admin.flow/api/auth/login?returnTo=%2Fadmin.flow%2Finvitations%2Faccept",
    );
  }

  async function handleRespond(action: "accept" | "reject") {
    if (!token || !preview) return;
    setPhase("submitting");
    setErrorMessage(null);
    try {
      const res = await fetch(`/admin.flow/api/invitations/${action}`, {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, invitation_id: preview.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(
          data?.error?.message ||
            t(
              "Unable to complete this invitation action.",
              "تعذّر إكمال إجراء الدعوة.",
            ),
        );
        setPhase("error");
        return;
      }
      setToken(null);
      if (action === "accept") {
        setAcceptedOrgName(data?.organization_name || preview.organization_name);
        // Never redirect ordinary members to the Admin Portal dashboard.
        // Route confirmed members straight to the dedicated onboarding completion page.
        if (data?.post_accept_destination === "/member/welcome") {
          window.location.assign("/admin.flow/member/welcome");
          return;
        }
        setPhase("accepted");
      } else {
        setPhase("rejected");
      }
    } catch {
      setErrorMessage(
        t(
          "Network error while contacting HIRZEXA Flow.",
          "حدث خطأ في الشبكة أثناء الاتصال بهيرزيكسا فلو.",
        ),
      );
      setPhase("error");
    }
  }

  const targetOrgHref = preview?.organization_slug
    ? `/orgs/${encodeURIComponent(preview.organization_slug)}`
    : "/";

  return (
    <>
      <PageHeading
        title={t("Accept workspace invitation", "قبول دعوة مساحة العمل")}
        description={t(
          "Verify your HIRZEXA Flow identity before joining an organization.",
          "تحقق من هويتك في هيرزيكسا فلو قبل الانضمام إلى المؤسسة.",
        )}
        actions={
          <Badge>
            {phase === "ready"
              ? t("Verified", "تم التحقق")
              : phase === "accepted"
                ? t("Joined", "تم الانضمام")
                : t("Verification required", "يلزم التحقق")}
          </Badge>
        }
      />
      <Panel
        title={t("Invitation verification", "التحقق من الدعوة")}
        description={t(
          "Organization membership, recipient identity matching, and one-time invitation tokens are verified exclusively by the Flow backend.",
          "يتم التحقق من العضوية وتطابق بريد المستلم ورمز الدعوة لمرة واحدة حصريًا عبر خادم فلو.",
        )}
      >
        {phase === "initializing" || phase === "inspecting" || phase === "submitting" ? (
          <DataState state="loading" />
        ) : phase === "missing_token" ? (
          <>
            <DataState
              state="empty"
              title={t("No invitation token present", "لا يوجد رمز دعوة")}
              description={t(
                "Open the invitation link directly from your HIRZEXA Flow invitation email. Tokens are read from the URL fragment and cleared immediately for security.",
                "افتح رابط الدعوة مباشرة من رسالة البريد الإلكتروني الخاصة بدعوة هيرزيكسا فلو. تُقرأ الرموز من جزء الرابط وتُزال فورًا للأمان.",
              )}
            />
            <div className="panel-bottom">
              <p>
                {t(
                  "Corporate dashboard accounts cannot accept Flow customer invitations.",
                  "لا يمكن لحسابات لوحة الشركة قبول دعوات عملاء فلو.",
                )}
              </p>
              <div className="actions">
                <Link href="/access" className="button">
                  {t("Account access", "الوصول إلى الحساب")}
                </Link>
                <UnavailableButton>
                  {t("Accept invitation", "قبول الدعوة")}
                </UnavailableButton>
              </div>
            </div>
          </>
        ) : phase === "unauthenticated" ? (
          <>
            <DataState
              state="unauthorized"
              title={t(
                "Sign in to HIRZEXA Flow to inspect this invitation",
                "سجّل الدخول إلى هيرزيكسا فلو لمعاينة هذه الدعوة",
              )}
              description={t(
                "Your invitation token has been removed from the address bar. Sign in with the invited Flow account to verify recipient email ownership before joining.",
                "تمت إزالة رمز الدعوة من شريط العنوان. سجّل الدخول بحساب فلو المدعو للتحقق من ملكية البريد قبل الانضمام.",
              )}
            />
            <div className="panel-bottom">
              <p>
                <LockKeyhole size={15} aria-hidden="true" />{" "}
                {t(
                  "Authentication uses Flow OAuth2 PKCE with strict /admin.flow cookie isolation.",
                  "تستخدم المصادقة Flow OAuth2 PKCE مع عزل صارم لملفات الارتباط ضمن /admin.flow.",
                )}
              </p>
              <div className="actions">
                <Button primary onClick={beginSignIn}>
                  {t("Sign in with HIRZEXA Flow", "تسجيل الدخول عبر هيرزيكسا فلو")}
                </Button>
              </div>
            </div>
          </>
        ) : phase === "email_mismatch" && preview ? (
          <>
            <DataState
              state="unauthorized"
              title={t(
                "Signed-in email does not match this invitation",
                "البريد المسجّل به لا يطابق هذه الدعوة",
              )}
              description={t(
                `This invitation for ${preview.organization_name} was sent to ${preview.invited_email}, while you are signed in as ${session?.user?.email || "another account"}.`,
                `أُرسلت هذه الدعوة لمؤسسة ${preview.organization_name} إلى ${preview.invited_email}، بينما سجّلت الدخول بحساب ${session?.user?.email || "آخر"}.`,
              )}
            />
            <div className="panel-bottom">
              <p>
                <AlertCircle size={15} aria-hidden="true" />{" "}
                {t(
                  "Sign out and sign in with the invited email address to join.",
                  "سجّل الخروج ثم سجّل الدخول بالبريد المدعو للانضمام.",
                )}
              </p>
              <div className="actions">
                <Button primary onClick={handleSignOutAndSwitch}>
                  <LogOut size={15} />
                  {t("Switch Flow account", "تبديل حساب فلو")}
                </Button>
              </div>
            </div>
          </>
        ) : phase === "inactive_invitation" && preview ? (
          <>
            <DataState
              state="empty"
              title={t(
                `Invitation is ${preview.status}`,
                `حالة الدعوة: ${preview.status}`,
              )}
              description={t(
                `This invitation for ${preview.organization_name} can no longer be accepted. Contact an organization administrator if you need a new invitation.`,
                `لم يعد بالإمكان قبول هذه الدعوة لمؤسسة ${preview.organization_name}. تواصل مع مسؤول المؤسسة لطلب دعوة جديدة.`,
              )}
            />
            <div className="panel-bottom">
              <p>{t("No membership changes were made.", "لم يتم إجراء أي تغيير على العضوية.")}</p>
              <div className="actions">
                <Link href="/" className="button">
                  {t("Back to Home", "العودة للرئيسية")}
                </Link>
              </div>
            </div>
          </>
        ) : phase === "ready" && preview ? (
          <>
            <ul
              className="invite-checklist"
              aria-label={t("Invitation details", "تفاصيل الدعوة")}
            >
              <li className="invite-check-item">
                <span className="invite-check-icon" aria-hidden="true">
                  <ShieldCheck size={18} />
                </span>
                <div className="invite-check-copy">
                  <h3>{preview.organization_name}</h3>
                  <p>
                    {t("Assigned role:", "الدور المعيّن:")} {preview.role}
                  </p>
                </div>
                <Badge>{t("Pending", "معلقة")}</Badge>
              </li>
              <li className="invite-check-item">
                <span className="invite-check-icon" aria-hidden="true">
                  <MailCheck size={18} />
                </span>
                <div className="invite-check-copy">
                  <h3>{t("Verified recipient match", "تطابق المستلم الموثّق")}</h3>
                  <p>
                    <bdi>{preview.invited_email}</bdi>
                  </p>
                </div>
                <Badge>{t("Matched", "متطابق")}</Badge>
              </li>
            </ul>
            <div className="panel-bottom">
              <p>
                <CheckCircle2 size={15} aria-hidden="true" />{" "}
                {t(
                  "Confirm below to join this organization.",
                  "أكّد أدناه للانضمام إلى هذه المؤسسة.",
                )}
              </p>
              <div className="actions">
                <Button onClick={() => handleRespond("reject")}>
                  {t("Decline", "رفض")}
                </Button>
                <Button primary onClick={() => handleRespond("accept")}>
                  {t("Accept invitation", "قبول الدعوة")}
                </Button>
              </div>
            </div>
          </>
        ) : phase === "accepted" ? (
          <>
            <DataState
              state="empty"
              title={t(
                `Welcome to ${acceptedOrgName || "your organization"}`,
                `مرحبًا بك في ${acceptedOrgName || "مؤسستك"}`,
              )}
              description={t(
                "Your membership is now active. Continue to the organization workspace.",
                "أصبحت عضويتك نشطة الآن. انتقل إلى مساحة عمل المؤسسة.",
              )}
            />
            <div className="panel-bottom">
              <p>{t("Invitation token cleared.", "تم مسح رمز الدعوة.")}</p>
              <div className="actions">
                <Link href={targetOrgHref} className="button primary">
                  {t("Open workspace", "فتح مساحة العمل")}
                </Link>
              </div>
            </div>
          </>
        ) : phase === "rejected" ? (
          <>
            <DataState
              state="empty"
              title={t("Invitation declined", "تم رفض الدعوة")}
              description={t(
                "You declined this invitation. No organization membership was added.",
                "تم رفض هذه الدعوة ولم تتم إضافة عضوية.",
              )}
            />
            <div className="panel-bottom">
              <p>{t("Invitation token cleared.", "تم مسح رمز الدعوة.")}</p>
              <div className="actions">
                <Link href="/" className="button">
                  {t("Back to Home", "العودة للرئيسية")}
                </Link>
              </div>
            </div>
          </>
        ) : (
          <>
            <DataState
              state="error"
              title={t("Unable to verify invitation", "تعذّر التحقق من الدعوة")}
              description={
                errorMessage ||
                t(
                  "This invitation link may be invalid, expired, or revoked.",
                  "قد يكون رابط الدعوة غير صالح أو منتهي الصلاحية أو ملغى.",
                )
              }
            />
            <div className="panel-bottom">
              <p>{t("No membership changes were made.", "لم يتم إجراء أي تغيير على العضوية.")}</p>
              <div className="actions">
                <Link href="/" className="button">
                  {t("Back to Home", "العودة للرئيسية")}
                </Link>
              </div>
            </div>
          </>
        )}
      </Panel>
    </>
  );
}
