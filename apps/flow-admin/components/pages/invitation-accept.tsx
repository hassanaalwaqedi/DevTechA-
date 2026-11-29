"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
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
import { Badge, Button, DataState, Panel } from "../ui";

const EPHEMERAL_STORAGE_KEY = "hirzexa_flow_pending_invite_token";

interface SessionPayload {
  authenticated: boolean;
  user: {
    id: string;
    email: string;
    display_name: string;
  } | null;
  portal_config?: {
    supabase_email_auth_enabled?: boolean;
    auth_provider_mode?: string;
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
  email_matches_current_user?: boolean;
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

function formatRoleLabel(
  role: string,
  t: (en: string, ar: string) => string,
): string {
  switch (role.toLowerCase()) {
    case "owner":
      return t("Owner", "مالك");
    case "admin":
      return t("Admin", "مسؤول");
    case "member":
      return t("Member", "عضو");
    default:
      return role;
  }
}

export function InvitationAcceptFlow() {
  const { t, locale } = usePortal();
  const [phase, setPhase] = useState<FlowPhase>("initializing");
  const [token, setToken] = useState<string | null>(null);
  const [session, setSession] = useState<SessionPayload | null>(null);
  const [preview, setPreview] = useState<InspectPayload | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [acceptedOrgName, setAcceptedOrgName] = useState<string | null>(null);
  const [acceptedOrgSlug, setAcceptedOrgSlug] = useState<string | null>(null);

  // Streamlined inline Email sign-in / account creation state
  const [authMode, setAuthMode] = useState<"sign_in" | "sign_up">("sign_in");
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [displayNameInput, setDisplayNameInput] = useState("");
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const runAuthenticatedInspect = useCallback(
    async (activeToken: string) => {
      setPhase("inspecting");
      setErrorMessage(null);
      const inspectRes = await fetch("/admin.flow/api/invitations/inspect", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: activeToken }),
      });
      const inspectBody = await inspectRes.json();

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
      if (inspected.invited_email) {
        setEmailInput(inspected.invited_email);
      }

      if (inspected.status !== "pending") {
        setPhase("inactive_invitation");
      } else if (!inspected.email_matches_current_user) {
        setPhase("email_mismatch");
      } else {
        setPhase("ready");
      }
    },
    [t],
  );

  useEffect(() => {
    let active = true;

    // 1. Extract token strictly from URL fragment (#token=...) and strip immediately.
    // Opening via GET never consumes or accepts the invitation (scanner-safe).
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
          // Attempt optional unauthenticated preview (does not consume the token).
          try {
            const previewRes = await fetch("/admin.flow/api/invitations/inspect", {
              method: "POST",
              credentials: "same-origin",
              cache: "no-store",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ token: extracted }),
            });
            if (previewRes.ok) {
              const body = (await previewRes.json()) as {
                preview_available?: boolean;
                preview?: InspectPayload;
              };
              if (active && body.preview_available && body.preview) {
                setPreview(body.preview);
                if (body.preview.invited_email) {
                  setEmailInput(body.preview.invited_email);
                }
                if (body.preview.status && body.preview.status !== "pending") {
                  setPhase("inactive_invitation");
                  return;
                }
              }
            }
          } catch {
            // Fall through cleanly to sign-in.
          }
          if (active) setPhase("unauthenticated");
          return;
        }

        await runAuthenticatedInspect(extracted);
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
  }, [runAuthenticatedInspect, t]);

  function beginGoogleSignIn(hintEmail?: string | null) {
    if (token && typeof window !== "undefined") {
      try {
        window.sessionStorage.setItem(EPHEMERAL_STORAGE_KEY, token);
      } catch {
        // Ignore storage errors.
      }
    }
    const qs = new URLSearchParams({
      returnTo: "/admin.flow/invitations/accept",
    });
    const hint = (hintEmail || preview?.invited_email || emailInput || "").trim();
    if (hint && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(hint)) {
      qs.set("loginHint", hint);
    }
    window.location.assign(`/admin.flow/api/auth/login?${qs.toString()}`);
  }

  async function handleEmailAuth(e: React.FormEvent) {
    e.preventDefault();
    if (!token || authSubmitting) return;
    setAuthSubmitting(true);
    setAuthError(null);
    setAuthNotice(null);

    try {
      const res = await fetch("/admin.flow/api/auth/email", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: authMode,
          email: emailInput.trim().toLowerCase(),
          password: passwordInput,
          display_name:
            authMode === "sign_up" && displayNameInput.trim()
              ? displayNameInput.trim()
              : undefined,
        }),
      });
      const body = await res.json();
      setAuthSubmitting(false);

      if (!res.ok) {
        setAuthError(
          body?.error?.message ||
            t(
              "Unable to verify your credentials. Please check your email and password.",
              "تعذّر التحقق من بيانات الدخول. يرجى التحقق من البريد وكلمة المرور.",
            ),
        );
        return;
      }

      if (body?.status === "confirmation_required") {
        setAuthNotice(
          body?.message ||
            t(
              "Account created. Check your inbox to confirm your email address, then return here to sign in and accept your invitation.",
              "تم إنشاء الحساب. تحقق من بريدك الإلكتروني لتأكيد العنوان، ثم عد إلى هنا لتسجيل الدخول وقبول الدعوة.",
            ),
        );
        setAuthMode("sign_in");
        setPasswordInput("");
        return;
      }

      if (body?.status === "authenticated" && body?.user) {
        setPasswordInput("");
        setSession({
          authenticated: true,
          user: body.user,
          portal_config: session?.portal_config || null,
        });
        await runAuthenticatedInspect(token);
      }
    } catch {
      setAuthSubmitting(false);
      setAuthError(
        t(
          "Network error while authenticating with HIRZEXA Flow.",
          "حدث خطأ في الشبكة أثناء المصادقة مع هيرزيكسا فلو.",
        ),
      );
    }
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
    setSession({ authenticated: false, user: null, portal_config: session?.portal_config || null });
    if (preview?.invited_email) {
      setEmailInput(preview.invited_email);
    }
    setPhase("unauthenticated");
  }

  async function handleRespond(action: "accept" | "reject") {
    if (!token || !preview || phase === "submitting") return;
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
        if (
          res.status === 409 &&
          data?.error?.code === "invitation_already_used"
        ) {
          setErrorMessage(
            t(
              "This invitation has already been accepted.",
              "تم قبول هذه الدعوة مسبقًا.",
            ),
          );
          setPhase("inactive_invitation");
          return;
        }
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
        setAcceptedOrgSlug(data?.organization_slug || preview.organization_slug || null);
        // Never redirect ordinary members into the Admin Portal dashboard.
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

  const expiryDisplay =
    preview?.expires_at && !Number.isNaN(Date.parse(preview.expires_at))
      ? new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(
          new Date(preview.expires_at),
        )
      : null;

  const targetOrgHref = acceptedOrgSlug
    ? `/orgs/${encodeURIComponent(acceptedOrgSlug)}`
    : "/";

  return (
    <div className="member-card-wrap">
      <Panel className="member-card">
        <div className="member-card-brand">
          <Image
            src="/admin.flow/brand/hirzexa-mark.svg"
            width={40}
            height={40}
            alt="HIRZEXA Flow"
            priority
          />
          <div>
            <span className="eyebrow">HIRZEXA FLOW</span>
            <h1>{t("Workspace invitation", "دعوة مساحة عمل")}</h1>
          </div>
          <div style={{ marginInlineStart: "auto" }}>
            <Badge>
              {phase === "ready"
                ? t("Ready to accept", "جاهزة للقبول")
                : phase === "accepted"
                  ? t("Joined", "تم الانضمام")
                  : phase === "rejected"
                    ? t("Declined", "تم الرفض")
                    : t("Verification", "التحقق")}
            </Badge>
          </div>
        </div>

        {preview ? (
          <dl className="member-summary-grid">
            <div>
              <dt>{t("Organization", "المؤسسة")}</dt>
              <dd>{preview.organization_name}</dd>
            </div>
            <div>
              <dt>{t("Assigned role", "الدور المعيّن")}</dt>
              <dd>{formatRoleLabel(preview.role, t)}</dd>
            </div>
            <div>
              <dt>{t("Invited email", "البريد المدعو")}</dt>
              <dd>
                <bdi>{preview.invited_email}</bdi>
              </dd>
            </div>
            <div>
              <dt>{t("Status", "الحالة")}</dt>
              <dd>
                {preview.status === "pending"
                  ? expiryDisplay
                    ? t(`Pending · Expires ${expiryDisplay}`, `معلقة · تنتهي ${expiryDisplay}`)
                    : t("Pending", "معلقة")
                  : preview.status}
              </dd>
            </div>
          </dl>
        ) : null}

        {phase === "initializing" ||
        phase === "inspecting" ||
        phase === "submitting" ? (
          <DataState state="loading" />
        ) : phase === "missing_token" ? (
          <>
            <DataState
              state="empty"
              title={t("No invitation link found", "لم يتم العثور على رابط دعوة")}
              description={t(
                "Open the invitation button directly from your HIRZEXA Flow email. Invitation tokens are cleared from your browser address bar immediately for security.",
                "افتح زر الدعوة مباشرة من رسالة البريد الإلكتروني الخاصة بهيرزيكسا فلو. تُمسح رموز الدعوة من شريط العنوان فورًا للأمان.",
              )}
            />
            <div className="member-card-footer">
              <span className="field-help">
                {t(
                  "Opening a link never activates membership without your confirmation.",
                  "فتح الرابط لا يفعّل العضوية أبدًا دون تأكيدك الصريح.",
                )}
              </span>
              <Link href="/access" className="button">
                {t("Account access", "الوصول إلى الحساب")}
              </Link>
            </div>
          </>
        ) : phase === "unauthenticated" ? (
          <>
            <p className="member-card-lead">
              {preview
                ? t(
                    `Confirm your identity as ${preview.invited_email} to accept or decline your invitation to ${preview.organization_name}.`,
                    `أكّد هويتك عبر ${preview.invited_email} لقبول أو رفض دعوتك إلى ${preview.organization_name}.`,
                  )
                : t(
                    "Verify your HIRZEXA Flow account to inspect this invitation and choose whether to accept or decline.",
                    "تحقق من حساب هيرزيكسا فلو الخاص بك لمعاينة هذه الدعوة واختيار قبولها أو رفضها.",
                  )}
            </p>

            <div className="invite-auth-box">
              <Button
                primary
                onClick={() => beginGoogleSignIn(preview?.invited_email)}
              >
                {preview?.invited_email
                  ? t(
                      `Continue with Google (${preview.invited_email})`,
                      `المتابعة عبر Google (${preview.invited_email})`,
                    )
                  : t("Continue with Google", "المتابعة عبر Google")}
              </Button>

              <div className="invite-auth-divider">
                <span>
                  {t(
                    "Or continue with Flow email",
                    "أو المتابعة ببريد فلو الإلكتروني",
                  )}
                </span>
              </div>

              <div className="invite-auth-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={authMode === "sign_in"}
                  className={authMode === "sign_in" ? "is-active" : ""}
                  onClick={() => {
                    setAuthMode("sign_in");
                    setAuthError(null);
                  }}
                >
                  {t("Sign in", "تسجيل الدخول")}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={authMode === "sign_up"}
                  className={authMode === "sign_up" ? "is-active" : ""}
                  onClick={() => {
                    setAuthMode("sign_up");
                    setAuthError(null);
                  }}
                >
                  {t("Create Flow account", "إنشاء حساب فلو")}
                </button>
              </div>

              <form className="invite-auth-form" onSubmit={handleEmailAuth}>
                <label className="field-label" htmlFor="invite-auth-email">
                  {t("Invited email address", "البريد الإلكتروني المدعو")}
                </label>
                <input
                  id="invite-auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="name@company.com"
                />

                {authMode === "sign_up" ? (
                  <>
                    <label className="field-label" htmlFor="invite-auth-name">
                      {t("Full name (optional)", "الاسم الكامل (اختياري)")}
                    </label>
                    <input
                      id="invite-auth-name"
                      type="text"
                      maxLength={160}
                      autoComplete="name"
                      value={displayNameInput}
                      onChange={(e) => setDisplayNameInput(e.target.value)}
                      placeholder={t("Your name", "اسمك")}
                    />
                  </>
                ) : null}

                <label className="field-label" htmlFor="invite-auth-password">
                  {authMode === "sign_up"
                    ? t("Choose a password (8+ characters)", "اختر كلمة مرور (8 أحرف على الأقل)")
                    : t("Password", "كلمة المرور")}
                </label>
                <input
                  id="invite-auth-password"
                  type="password"
                  required
                  minLength={8}
                  maxLength={128}
                  autoComplete={
                    authMode === "sign_up" ? "new-password" : "current-password"
                  }
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                />

                {authError ? (
                  <div className="draft-result" role="alert">
                    {authError}
                  </div>
                ) : null}
                {authNotice ? (
                  <div className="draft-result" role="status">
                    {authNotice}
                  </div>
                ) : null}

                <Button type="submit" disabled={authSubmitting}>
                  {authSubmitting
                    ? t("Verifying…", "جارٍ التحقق…")
                    : authMode === "sign_up"
                      ? t("Create account & continue", "إنشاء الحساب والمتابعة")
                      : t("Sign in & continue", "تسجيل الدخول والمتابعة")}
                </Button>
              </form>
            </div>

            <div className="member-signin-note">
              <LockKeyhole size={16} aria-hidden="true" />
              <p>
                {t(
                  "Your invitation token is held safely in this tab and cleared on completion. Membership is never activated until you click Accept.",
                  "يُحفظ رمز الدعوة بأمان في هذه الصفحة ويُمسح عند الاكتمال. لا تُفعّل العضوية أبدًا قبل النقر على قبول.",
                )}
              </p>
            </div>
          </>
        ) : phase === "email_mismatch" && preview ? (
          <>
            <DataState
              state="unauthorized"
              title={t(
                "Switch account to accept this invitation",
                "بدّل الحساب لقبول هذه الدعوة",
              )}
              description={t(
                `You are currently signed in as ${session?.user?.email || "another account"}, but this invitation was issued specifically for ${preview.invited_email}.`,
                `أنت مسجّل الدخول حاليًا بحساب ${session?.user?.email || "آخر"}، بينما أُرسلت هذه الدعوة خصيصًا إلى ${preview.invited_email}.`,
              )}
            />
            <div className="member-card-footer">
              <span className="field-help">
                <AlertCircle size={14} aria-hidden="true" />{" "}
                {t(
                  "Forwarded invitations cannot be accepted by a different email.",
                  "لا يمكن قبول الدعوات المُعاد توجيهها ببريد مختلف.",
                )}
              </span>
              <div className="actions">
                <Button onClick={handleSignOutAndSwitch}>
                  <LogOut size={15} />
                  {t("Switch account", "تبديل الحساب")}
                </Button>
                <Button
                  primary
                  onClick={async () => {
                    await handleSignOutAndSwitch();
                    beginGoogleSignIn(preview.invited_email);
                  }}
                >
                  {t(
                    `Continue with Google as ${preview.invited_email}`,
                    `المتابعة عبر Google بحساب ${preview.invited_email}`,
                  )}
                </Button>
              </div>
            </div>
          </>
        ) : phase === "inactive_invitation" ? (
          <>
            <DataState
              state="empty"
              title={t(
                preview
                  ? `Invitation is ${preview.status}`
                  : "Invitation is no longer active",
                preview
                  ? `حالة الدعوة: ${preview.status}`
                  : "لم تعد الدعوة نشطة",
              )}
              description={
                errorMessage ||
                t(
                  "This invitation has expired, been revoked, or already been used. Ask your organization administrator for a fresh invitation if needed.",
                  "انتهت صلاحية هذه الدعوة أو تم إلغاؤها أو استخدامها مسبقًا. اطلب دعوة جديدة من مسؤول المؤسسة إذا لزم الأمر.",
                )
              }
            />
            <div className="member-card-footer">
              <span className="field-help">
                {t("No membership changes were made.", "لم يتم إجراء أي تغيير على العضوية.")}
              </span>
              <Link href="/access" className="button">
                {t("Account access", "الوصول إلى الحساب")}
              </Link>
            </div>
          </>
        ) : phase === "ready" && preview ? (
          <>
            <div className="member-signin-note">
              <MailCheck size={16} aria-hidden="true" />
              <p>
                {t(
                  `Signed in and verified as ${session?.user?.email || preview.invited_email}. Click Accept invitation below to join ${preview.organization_name}.`,
                  `تم التحقق من هويتك عبر ${session?.user?.email || preview.invited_email}. انقر على قبول الدعوة أدناه للانضمام إلى ${preview.organization_name}.`,
                )}
              </p>
            </div>
            <div className="member-card-footer">
              <span className="field-help">
                <ShieldCheck size={14} aria-hidden="true" />{" "}
                {t(
                  "One-time secure confirmation",
                  "تأكيد آمن لمرة واحدة",
                )}
              </span>
              <div className="actions">
                <Button onClick={() => handleRespond("reject")}>
                  {t("Decline invitation", "رفض الدعوة")}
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
                "Your administrator membership is active. Continue to the organization workspace.",
                "أصبحت عضويتك الإدارية نشطة. انتقل إلى مساحة عمل المؤسسة.",
              )}
            />
            <div className="member-card-footer">
              <span className="field-help">
                <CheckCircle2 size={14} aria-hidden="true" />{" "}
                {t("Invitation token cleared.", "تم مسح رمز الدعوة.")}
              </span>
              <Link href={targetOrgHref} className="button primary">
                {t("Open Admin Portal", "فتح بوابة الإدارة")}
              </Link>
            </div>
          </>
        ) : phase === "rejected" ? (
          <>
            <DataState
              state="empty"
              title={t("Invitation declined", "تم رفض الدعوة")}
              description={t(
                "You declined this invitation. No organization membership was added to your account.",
                "تم رفض هذه الدعوة ولم تتم إضافة أي عضوية مؤسسة إلى حسابك.",
              )}
            />
            <div className="member-card-footer">
              <span className="field-help">
                {t("Invitation token cleared.", "تم مسح رمز الدعوة.")}
              </span>
              <a
                href="https://hirzexa.com"
                className="button"
                rel="noopener noreferrer"
              >
                {t("Return to HIRZEXA", "العودة إلى هيرزيكسا")}
              </a>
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
            <div className="member-card-footer">
              <span className="field-help">
                {t("No membership changes were made.", "لم يتم إجراء أي تغيير على العضوية.")}
              </span>
              <Link href="/access" className="button">
                {t("Account access", "الوصول إلى الحساب")}
              </Link>
            </div>
          </>
        )}
      </Panel>
    </div>
  );
}
