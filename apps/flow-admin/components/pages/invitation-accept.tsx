"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  LockKeyhole,
  LogOut,
  MailCheck,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { usePortal } from "../context";
import { Badge, Button, DataState, Panel } from "../ui";

interface SessionPayload {
  authenticated: boolean;
  user: {
    id: string;
    email: string;
    display_name: string;
  } | null;
  portal_config?: {
    supabase_email_auth_enabled?: boolean;
    supabase_email_otp_enabled?: boolean;
    supabase_magic_link_enabled?: boolean;
    magic_link_ui_enabled?: boolean;
    auth_provider_mode?: string;
  } | null;
}

interface InvitationAuthOptions {
  google_oauth_enabled?: boolean;
  google_authorize_url?: string | null;
  email_password_enabled?: boolean;
  magic_link_enabled?: boolean;
  email_otp_enabled?: boolean;
}

interface PreviewPayload {
  status: "pending" | "accepted" | "rejected" | "revoked" | "expired";
  is_actionable: boolean;
  organization_name: string;
  organization_slug: string;
  organization_status: string;
  invited_email: string;
  role: string;
  role_label: string;
  expires_at: string;
  auth_state: "authenticated_match" | "authenticated_mismatch" | "unauthenticated";
  current_user_email?: string | null;
  email_matches_current_user?: boolean;
  can_accept_directly?: boolean;
  recommended_auth_action:
    | "accept_directly"
    | "switch_account"
    | "sign_in"
    | "create_account"
    | "none";
  account_exists?: boolean | null;
  existing_auth_providers?: string[];
  auth_options?: InvitationAuthOptions;
  admin_portal_eligible_on_accept?: boolean;
  expected_post_accept_destination?: "admin_portal" | "member_onboarding";
  native_app_deep_link?: string;
  pending_intent?: "view" | "accept" | "decline";
  has_continuation_token?: boolean;
}

type FlowPhase =
  | "initializing"
  | "missing_token"
  | "unauthenticated"
  | "ready"
  | "email_mismatch"
  | "inactive_invitation"
  | "submitting"
  | "accepted"
  | "rejected"
  | "error";

type AuthMethod = "otp" | "password";

function extractTokenFromHash(hash: string): string | null {
  const cleaned = hash.startsWith("#") ? hash.slice(1) : hash;
  if (!cleaned) return null;
  const params = new URLSearchParams(cleaned);
  const token = (params.get("token") || "").trim();
  return token.length >= 8 ? token : null;
}

function formatRoleLabel(
  role: string,
  roleLabel: string | undefined,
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
      return roleLabel || role;
  }
}

function SixDigitOtpInput({
  value,
  onChange,
  disabled,
  ariaLabel,
}: {
  value: string;
  onChange: (next: string) => void;
  disabled?: boolean;
  ariaLabel: string;
}) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || "");

  function setAt(index: number, raw: string) {
    const cleaned = raw.replace(/[^0-9]/g, "");
    if (!cleaned) {
      const arr = [...digits];
      arr[index] = "";
      onChange(arr.join(""));
      return;
    }
    if (cleaned.length > 1) {
      const pasted = cleaned.slice(0, 6);
      onChange(pasted);
      const targetIdx = Math.min(pasted.length, 5);
      refs.current[targetIdx]?.focus();
      return;
    }
    const arr = [...digits];
    arr[index] = cleaned;
    onChange(arr.join(""));
    if (index < 5) {
      refs.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      refs.current[index - 1]?.focus();
    } else if (e.key === "ArrowLeft" && index > 0) {
      refs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      refs.current[index + 1]?.focus();
    }
  }

  return (
    <div className="otp-digit-grid" dir="ltr" role="group" aria-label={ariaLabel}>
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            refs.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          maxLength={6}
          value={digit}
          disabled={disabled}
          aria-label={`${ariaLabel} ${index + 1}`}
          className="otp-digit-box"
          onChange={(e) => setAt(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={(e) => {
            e.preventDefault();
            const text = e.clipboardData.getData("text");
            setAt(0, text);
          }}
        />
      ))}
    </div>
  );
}

export function InvitationAcceptFlow() {
  const { t, locale } = usePortal();
  const [phase, setPhase] = useState<FlowPhase>("initializing");
  const [session, setSession] = useState<SessionPayload | null>(null);
  const [preview, setPreview] = useState<PreviewPayload | null>(null);
  const [pendingIntent, setPendingIntent] = useState<"view" | "accept" | "decline">("view");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [acceptedOrgName, setAcceptedOrgName] = useState<string | null>(null);
  const [acceptedOrgSlug, setAcceptedOrgSlug] = useState<string | null>(null);

  // Auth panel state
  const [authPanelExpanded, setAuthPanelExpanded] = useState(false);
  const [authMethod, setAuthMethod] = useState<AuthMethod>("otp");

  // Inline 6-digit Email OTP state
  const [otpRequested, setOtpRequested] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [otpNotice, setOtpNotice] = useState<string | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);

  // Streamlined Email+Password state (secondary fallback)
  const [passwordMode, setPasswordMode] = useState<"sign_in" | "sign_up">("sign_in");
  const [passwordInput, setPasswordInput] = useState("");
  const [displayNameInput, setDisplayNameInput] = useState("");
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);
  const [passwordNotice, setPasswordNotice] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const authBoxRef = useRef<HTMLDivElement | null>(null);
  const autoResumedRef = useRef(false);
  const bootstrappedRef = useRef(false);
  const inMemoryTokenRef = useRef<string | null>(null);
  const previewRef = useRef<PreviewPayload | null>(null);
  const tRef = useRef(t);

  useEffect(() => {
    tRef.current = t;
  }, [t]);

  useEffect(() => {
    previewRef.current = preview;
  }, [preview]);

  useEffect(() => {
    return () => {
      inMemoryTokenRef.current = null;
    };
  }, []);

  // Cooldown timer for OTP resend & 429 rate-limit handling
  useEffect(() => {
    if (otpCooldown <= 0) return;
    const id = window.setInterval(() => {
      setOtpCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [otpCooldown]);

  const executeRespond = useCallback(async (action: "accept" | "reject") => {
    const tr = tRef.current;
    const currentPreview = previewRef.current;
    setPhase("submitting");
    setErrorMessage(null);
    try {
      const payload: Record<string, string> = {};
      if (inMemoryTokenRef.current) {
        payload.token = inMemoryTokenRef.current;
      }
      const res = await fetch(
        action === "accept"
          ? "/admin.flow/api/invitations/accept"
          : "/admin.flow/api/invitations/reject",
        {
          method: "POST",
          credentials: "same-origin",
          cache: "no-store",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const body = await res.json();
      if (!res.ok) {
        const code = body?.error?.code || "";
        if (code === "invitation_email_mismatch") {
          setPhase("email_mismatch");
          return;
        }
        if (
          code === "invitation_already_used" ||
          code === "invitation_expired" ||
          code === "invitation_revoked"
        ) {
          inMemoryTokenRef.current = null;
          setPreview((prev) =>
            prev
              ? {
                  ...prev,
                  is_actionable: false,
                  status:
                    code === "invitation_expired"
                      ? "expired"
                      : code === "invitation_revoked"
                        ? "revoked"
                        : "accepted",
                }
              : prev,
          );
          setPhase("inactive_invitation");
          return;
        }
        setErrorMessage(
          body?.error?.message ||
            tr(
              "Could not process this invitation. Please try again.",
              "تعذّرت معالجة هذه الدعوة. يرجى المحاولة مرة أخرى.",
            ),
        );
        setPhase("error");
        return;
      }

      inMemoryTokenRef.current = null;
      if (action === "accept") {
        const orgName =
          body.organization_name || currentPreview?.organization_name || "Organization";
        const destination =
          typeof body.post_accept_destination === "string"
            ? body.post_accept_destination
            : body.admin_portal_eligible
              ? body.organization_slug
                ? `/orgs/${encodeURIComponent(body.organization_slug)}`
                : "/"
              : "/member/welcome";
        setAcceptedOrgName(orgName);
        setAcceptedOrgSlug(body.organization_slug || currentPreview?.organization_slug || null);
        setPhase("accepted");
        window.location.assign(`/admin.flow${destination}`);
      } else {
        setPhase("rejected");
      }
    } catch {
      setErrorMessage(
        tr(
          "Unable to reach the HIRZEXA Flow service right now.",
          "تعذّر الاتصال بخدمة هيرزيكسا فلو حاليًا.",
        ),
      );
      setPhase("error");
    }
  }, []);

  const loadPreview = useCallback(
    async (options?: { token?: string | null; intent?: "view" | "accept" | "decline" }) => {
      const tr = tRef.current;
      const payload: Record<string, string> = {};
      const activeToken = options?.token || inMemoryTokenRef.current;
      if (activeToken) payload.token = activeToken;
      if (options?.intent) payload.intent = options.intent;

      const res = await fetch("/admin.flow/api/invitations/preview", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await res.json();

      if (!res.ok) {
        if (res.status === 400 && body?.error?.code === "missing_invitation_token") {
          setPhase("missing_token");
          return null;
        }
        if (res.status === 429) {
          const retry = Number(body?.retry_after_seconds) || 60;
          setErrorMessage(
            tr(
              `Too many requests. Please wait ${retry} seconds and reload this invitation link.`,
              `تم إرسال طلبات كثيرة. يرجى الانتظار ${retry} ثانية ثم إعادة تحميل رابط الدعوة.`,
            ),
          );
          setPhase("error");
          return null;
        }
        setErrorMessage(
          body?.error?.message ||
            tr(
              "This invitation link could not be verified or is no longer active.",
              "تعذّر التحقق من رابط الدعوة أو لم يعد نشطًا.",
            ),
        );
        setPhase("error");
        return null;
      }

      const data = body as PreviewPayload;
      previewRef.current = data;
      setPreview(data);
      const resolvedIntent = data.pending_intent || "view";
      setPendingIntent(resolvedIntent);

      if (data.recommended_auth_action === "create_account" || data.account_exists === false) {
        setPasswordMode("sign_up");
      } else {
        setPasswordMode("sign_in");
      }

      // Prioritize inline 6-digit OTP when enabled by backend
      if (data.auth_options?.email_otp_enabled === false && data.auth_options?.email_password_enabled) {
        setAuthMethod("password");
      } else {
        setAuthMethod("otp");
      }

      if (!data.is_actionable || data.status !== "pending") {
        inMemoryTokenRef.current = null;
        setPhase("inactive_invitation");
        return data;
      }

      if (data.auth_state === "authenticated_mismatch") {
        setPhase("email_mismatch");
        return data;
      }

      if (data.auth_state === "authenticated_match") {
        // Only auto-resume acceptance when the user already explicitly initiated acceptance.
        if (resolvedIntent === "accept" && !autoResumedRef.current) {
          autoResumedRef.current = true;
          await executeRespond("accept");
          return data;
        }
        if (resolvedIntent === "decline" && !autoResumedRef.current) {
          autoResumedRef.current = true;
          await executeRespond("reject");
          return data;
        }
        setPhase("ready");
        return data;
      }

      setPhase("unauthenticated");
      return data;
    },
    [executeRespond],
  );

  useEffect(() => {
    if (bootstrappedRef.current) return;
    bootstrappedRef.current = true;

    // 1. Extract token strictly from URL fragment (#token=...) and strip immediately.
    // Never persisted to browser storage or URL query strings; held in server HttpOnly
    // continuation cookie (and ephemeral JS memory ref during this page lifecycle only).
    let extracted: string | null = null;
    if (typeof window !== "undefined") {
      extracted = extractTokenFromHash(window.location.hash);
      if (extracted) {
        inMemoryTokenRef.current = extracted;
      }
      if (window.location.hash) {
        window.history.replaceState(null, "", window.location.pathname);
      }
    }

    async function bootstrap() {
      try {
        const sessionRes = await fetch("/admin.flow/api/auth/session", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        });
        const sessionData = (await sessionRes.json()) as SessionPayload;
        setSession(sessionData);

        await loadPreview({ token: extracted });
      } catch {
        setErrorMessage(
          tRef.current(
            "Unable to reach the HIRZEXA Flow service right now.",
            "تعذّر الاتصال بخدمة هيرزيكسا فلو حاليًا.",
          ),
        );
        setPhase("error");
      }
    }

    void bootstrap();
  }, [loadPreview]);

  async function recordExplicitIntent(intent: "accept" | "decline") {
    setPendingIntent(intent);
    setAuthPanelExpanded(true);
    try {
      const payload: Record<string, string> = { intent };
      if (inMemoryTokenRef.current) {
        payload.token = inMemoryTokenRef.current;
      }
      await fetch("/admin.flow/api/invitations/preview", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch {
      // Non-fatal; user can still verify and click Accept explicitly.
    }
    window.setTimeout(() => {
      authBoxRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 60);
  }

  function beginGoogleSignIn(options?: { selectAccount?: boolean }) {
    const qs = new URLSearchParams({
      returnTo: "/admin.flow/invitations/accept",
    });
    const hint = (preview?.invited_email || "").trim();
    if (hint && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(hint)) {
      qs.set("loginHint", hint);
    }
    if (options?.selectAccount) {
      qs.set("prompt", "select_account");
    }
    window.location.assign(`/admin.flow/api/auth/login?${qs.toString()}`);
  }

  async function handleSendOtp() {
    const email = (preview?.invited_email || "").trim().toLowerCase();
    if (!email || otpSending || otpCooldown > 0) return;

    setOtpSending(true);
    setOtpError(null);
    setOtpNotice(null);

    try {
      const res = await fetch("/admin.flow/api/auth/otp/start", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          create_user: true,
          display_name: displayNameInput.trim() || undefined,
        }),
      });
      const body = await res.json();
      setOtpSending(false);

      if (!res.ok) {
        if (res.status === 429) {
          const retry = Number(body?.retry_after_seconds) || 60;
          setOtpCooldown(retry);
          setOtpError(
            t(
              `Too many verification attempts. Wait ${retry}s before requesting another code.`,
              `محاولات تحقق كثيرة. انتظر ${retry} ثانية قبل طلب رمز جديد.`,
            ),
          );
          return;
        }
        setOtpError(
          body?.error?.message ||
            t(
              "Could not send the verification code right now. Try again or use Google sign-in.",
              "تعذّر إرسال رمز التحقق حاليًا. حاول مرة أخرى أو استخدم تسجيل الدخول عبر Google.",
            ),
        );
        return;
      }

      setOtpRequested(true);
      setOtpCooldown(Number(body?.cooldown_seconds) || 60);
      setOtpNotice("sent");
    } catch {
      setOtpSending(false);
      setOtpError(
        t(
          "Unable to reach the HIRZEXA Flow service right now.",
          "تعذّر الاتصال بخدمة هيرزيكسا فلو حاليًا.",
        ),
      );
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    const email = (preview?.invited_email || "").trim().toLowerCase();
    const cleanedCode = otpCode.replace(/\s+/g, "");
    if (!email || otpVerifying) return;
    if (cleanedCode.length < 6) {
      setOtpError(
        t(
          "Enter all 6 digits from your verification email.",
          "أدخل الأرقام الستة كاملة من بريد التحقق.",
        ),
      );
      return;
    }

    setOtpVerifying(true);
    setOtpError(null);

    try {
      const res = await fetch("/admin.flow/api/auth/otp/verify", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          otp_code: cleanedCode,
          otp_type: "email",
        }),
      });
      const body = await res.json();
      setOtpVerifying(false);

      if (!res.ok) {
        const code = body?.error?.code || "";
        if (res.status === 429) {
          const retry = Number(body?.retry_after_seconds) || 60;
          setOtpCooldown(retry);
          setOtpError(
            t(
              `Too many verification attempts. Please wait ${retry} seconds.`,
              `محاولات كثيرة جدًا. يرجى الانتظار ${retry} ثانية.`,
            ),
          );
          return;
        }
        if (code === "otp_expired" || code === "invalid_otp" || res.status === 401) {
          setOtpError(
            body?.error?.message ||
              t(
                "Invalid or expired verification code. Check the 6 digits or request a new code.",
                "رمز التحقق غير صالح أو منتهي الصلاحية. تأكد من الأرقام الستة أو اطلب رمزًا جديدًا.",
              ),
          );
          return;
        }
        setOtpError(
          body?.error?.message ||
            t(
              "Could not verify the code. Please try again.",
              "تعذّر التحقق من الرمز. يرجى المحاولة مرة أخرى.",
            ),
        );
        return;
      }

      setSession((prev) => ({
        authenticated: true,
        user: body.user,
        portal_config: prev?.portal_config || null,
      }));
      setOtpCode("");
      autoResumedRef.current = false;
      await loadPreview();
    } catch {
      setOtpVerifying(false);
      setOtpError(
        t(
          "Unable to reach the HIRZEXA Flow service right now.",
          "تعذّر الاتصال بخدمة هيرزيكسا فلو حاليًا.",
        ),
      );
    }
  }

  async function handlePasswordAuth(e: React.FormEvent) {
    e.preventDefault();
    const email = (preview?.invited_email || "").trim().toLowerCase();
    if (!email || passwordSubmitting) return;

    setPasswordSubmitting(true);
    setPasswordError(null);
    setPasswordNotice(null);

    try {
      const res = await fetch("/admin.flow/api/auth/email", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: passwordMode,
          email,
          password: passwordInput,
          display_name:
            passwordMode === "sign_up" && displayNameInput.trim()
              ? displayNameInput.trim()
              : undefined,
        }),
      });
      const body = await res.json();
      setPasswordSubmitting(false);

      if (!res.ok) {
        setPasswordError(
          body?.error?.message ||
            t(
              "Authentication failed. Verify your password and try again.",
              "فشلت المصادقة. تحقق من كلمة المرور وحاول مرة أخرى.",
            ),
        );
        return;
      }

      if (body.status === "confirmation_required") {
        setPasswordNotice(
          t(
            `Account created for ${body.email}. Confirm your email address from the message we sent, then return to this invitation.`,
            `تم إنشاء الحساب للبريد ${body.email}. أكّد بريدك الإلكتروني من الرسالة المرسلة ثم عُد إلى هذه الدعوة.`,
          ),
        );
        return;
      }

      setSession((prev) => ({
        authenticated: true,
        user: body.user,
        portal_config: prev?.portal_config || null,
      }));
      setPasswordInput("");
      autoResumedRef.current = false;
      await loadPreview();
    } catch {
      setPasswordSubmitting(false);
      setPasswordError(
        t(
          "Unable to reach the HIRZEXA Flow service right now.",
          "تعذّر الاتصال بخدمة هيرزيكسا فلو حاليًا.",
        ),
      );
    }
  }

  async function handleSwitchAccount() {
    // Sign out of current Flow session while preserving the server-side invitation continuation cookie.
    await fetch("/admin.flow/api/auth/logout", {
      method: "POST",
      credentials: "same-origin",
    });
    setSession((prev) => ({
      authenticated: false,
      user: null,
      portal_config: prev?.portal_config || null,
    }));
    setAuthPanelExpanded(true);
    setOtpRequested(false);
    setOtpCode("");
    setOtpError(null);
    setOtpNotice(null);
    await loadPreview();
  }

  const expiryText = preview?.expires_at
    ? new Date(preview.expires_at).toLocaleString(locale === "ar" ? "ar" : "en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : null;

  const googleEnabled = preview?.auth_options?.google_oauth_enabled !== false;
  const otpEnabled =
    preview?.auth_options?.email_otp_enabled !== false &&
    session?.portal_config?.supabase_email_otp_enabled !== false;
  const emailPasswordEnabled =
    preview?.auth_options?.email_password_enabled !== false &&
    session?.portal_config?.supabase_email_auth_enabled !== false;
  const isNewUser =
    preview?.recommended_auth_action === "create_account" ||
    preview?.account_exists === false;

  const inactiveCopy = (() => {
    switch (preview?.status) {
      case "expired":
        return {
          title: t("Invitation expired", "انتهت صلاحية الدعوة"),
          description: t(
            "This invitation link has expired and can no longer be accepted. Ask your organization administrator to send a new invitation.",
            "انتهت صلاحية رابط الدعوة ولم يعد بالإمكان قبولها. اطلب من مسؤول المؤسسة إرسال دعوة جديدة.",
          ),
        };
      case "revoked":
        return {
          title: t("Invitation revoked", "تم إلغاء الدعوة"),
          description: t(
            "This invitation was revoked by an organization administrator before it was accepted.",
            "تم إلغاء هذه الدعوة من قِبل مسؤول المؤسسة قبل قبولها.",
          ),
        };
      case "accepted":
        return {
          title: t("Invitation already accepted", "تم قبول الدعوة مسبقًا"),
          description: t(
            "This invitation has already been used. Open HIRZEXA Flow and sign in with your invited account to access your team workspace.",
            "تم استخدام هذه الدعوة مسبقًا. افتح تطبيق هيرزيكسا فلو وسجّل الدخول بحسابك المدعو للوصول إلى مساحة عمل فريقك.",
          ),
        };
      case "rejected":
        return {
          title: t("Invitation declined", "تم رفض الدعوة"),
          description: t(
            "This invitation was already declined. Ask your organization administrator to resend an invitation if you need access.",
            "تم رفض هذه الدعوة مسبقًا. اطلب من مسؤول المؤسسة إعادة إرسال دعوة إذا كنت بحاجة إلى الوصول.",
          ),
        };
      default:
        return {
          title: t("Invitation no longer active", "الدعوة لم تعد نشطة"),
          description: t(
            "This invitation can no longer be accepted because it is inactive or the organization is unavailable.",
            "لم يعد بالإمكان قبول هذه الدعوة لأنها غير نشطة أو أن المؤسسة غير متاحة.",
          ),
        };
    }
  })();

  const signedInEmail = preview?.current_user_email || session?.user?.email || null;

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
            <h1>
              {preview?.organization_name
                ? t(
                    `Join ${preview.organization_name}`,
                    `الانضمام إلى ${preview.organization_name}`,
                  )
                : t("Organization invitation", "دعوة للانضمام إلى مؤسسة")}
            </h1>
          </div>
        </div>

        {phase === "initializing" ? (
          <DataState
            state="loading"
            title={t("Loading invitation", "جارٍ تحميل الدعوة")}
            description={t(
              "Preparing your invitation details safely. Opening this link never activates membership automatically.",
              "جارٍ تجهيز تفاصيل دعوتك بأمان. فتح هذا الرابط لا يفعّل العضوية تلقائيًا.",
            )}
          />
        ) : null}

        {phase === "missing_token" ? (
          <>
            <DataState
              state="empty"
              title={t("Invitation link required", "يلزم رابط دعوة")}
              description={t(
                "Open the invitation link directly from your HIRZEXA Flow invitation email to review and accept membership.",
                "افتح رابط الدعوة مباشرة من رسالة البريد الإلكتروني الخاصة بهيرزيكسا فلو لمراجعة العضوية وقبولها.",
              )}
            />
            <div className="actions">
              <Link href="/access" className="button">
                {t("Go to sign in", "الانتقال إلى تسجيل الدخول")}
              </Link>
            </div>
          </>
        ) : null}

        {preview &&
        (phase === "unauthenticated" ||
          phase === "ready" ||
          phase === "submitting" ||
          phase === "email_mismatch") ? (
          <>
            <p className="member-card-lead">
              {t(
                "You have been invited to join this organization on HIRZEXA Flow. Review the details below before accepting.",
                "تمت دعوتك للانضمام إلى هذه المؤسسة على هيرزيكسا فلو. راجع التفاصيل أدناه قبل القبول.",
              )}
            </p>

            <dl className="member-summary-grid">
              <div>
                <dt>{t("Organization", "المؤسسة")}</dt>
                <dd>{preview.organization_name}</dd>
              </div>
              <div>
                <dt>{t("Assigned role", "الدور المعيّن")}</dt>
                <dd>
                  <Badge>
                    {formatRoleLabel(preview.role, preview.role_label, t)}
                  </Badge>
                </dd>
              </div>
              <div>
                <dt>{t("Invited email", "البريد المدعو")}</dt>
                <dd>
                  <bdi>{preview.invited_email}</bdi>
                </dd>
              </div>
              {expiryText ? (
                <div>
                  <dt>{t("Expires", "تاريخ الانتهاء")}</dt>
                  <dd>{expiryText}</dd>
                </div>
              ) : null}
            </dl>
          </>
        ) : null}

        {phase === "ready" || phase === "submitting" ? (
          <>
            {signedInEmail ? (
              <div className="member-signin-note">
                <ShieldCheck size={16} aria-hidden="true" />
                <p>
                  {t("Verified account:", "الحساب الموثّق:")}{" "}
                  <strong>
                    <bdi>{signedInEmail}</bdi>
                  </strong>
                </p>
              </div>
            ) : null}

            <div className="actions">
              <Button
                primary
                disabled={phase === "submitting"}
                onClick={() => void executeRespond("accept")}
              >
                <CheckCircle2 size={16} />
                {phase === "submitting"
                  ? t("Confirming membership…", "جارٍ تأكيد العضوية…")
                  : t("Accept invitation", "قبول الدعوة")}
              </Button>
              <Button
                disabled={phase === "submitting"}
                onClick={() => void executeRespond("reject")}
              >
                {t("Decline invitation", "رفض الدعوة")}
              </Button>
            </div>
          </>
        ) : null}

        {phase === "unauthenticated" && preview ? (
          <>
            <div className="actions">
              <Button
                primary
                onClick={() => void recordExplicitIntent("accept")}
              >
                <CheckCircle2 size={16} />
                {t("Accept invitation", "قبول الدعوة")}
              </Button>
              <Button onClick={() => void recordExplicitIntent("decline")}>
                {t("Decline invitation", "رفض الدعوة")}
              </Button>
            </div>

            <div
              ref={authBoxRef}
              className={`invite-auth-box${authPanelExpanded ? " active" : ""}`}
            >
              <div className="invite-auth-header">
                <span className="eyebrow">
                  {pendingIntent === "accept"
                    ? t("VERIFY TO ACCEPT INVITATION", "تحقّق لقبول الدعوة")
                    : pendingIntent === "decline"
                      ? t("VERIFY TO DECLINE INVITATION", "تحقّق لرفض الدعوة")
                      : isNewUser
                        ? t("VERIFY YOUR INVITED EMAIL", "تحقّق من بريدك المدعو")
                        : t("SIGN IN TO CONTINUE", "سجّل الدخول للمتابعة")}
                </span>
                <p className="field-help" style={{ margin: 0 }}>
                  {pendingIntent === "accept"
                    ? t(
                        `Confirm ownership of ${preview.invited_email} to automatically complete your acceptance.`,
                        `أكّد ملكية ${preview.invited_email} لإكمال قبول الدعوة تلقائيًا.`,
                      )
                    : isNewUser
                      ? t(
                          `No HIRZEXA Flow account found yet for ${preview.invited_email}. Verify with a 6-digit email code or continue with Google — no password required.`,
                          `لا يوجد حساب هيرزيكسا فلو بعد للبريد ${preview.invited_email}. تحقّق عبر رمز مكوّن من 6 أرقام أو تابع عبر Google دون الحاجة لكلمة مرور.`,
                        )
                      : t(
                          `Verify ${preview.invited_email} to accept or decline this invitation.`,
                          `تحقّق من ${preview.invited_email} لقبول هذه الدعوة أو رفضها.`,
                        )}
                </p>
              </div>

              <div className="invite-locked-email">
                <LockKeyhole size={15} aria-hidden="true" />
                <span>{t("Invited account:", "الحساب المدعو:")}</span>
                <strong>
                  <bdi>{preview.invited_email}</bdi>
                </strong>
              </div>

              {otpEnabled && emailPasswordEnabled ? (
                <div className="invite-auth-tabs" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={authMethod === "otp"}
                    className={authMethod === "otp" ? "active" : ""}
                    onClick={() => {
                      setAuthMethod("otp");
                      setPasswordError(null);
                    }}
                  >
                    <MailCheck size={14} aria-hidden="true" />{" "}
                    {t("6-digit email code", "رمز بريد من 6 أرقام")}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={authMethod === "password"}
                    className={authMethod === "password" ? "active" : ""}
                    onClick={() => {
                      setAuthMethod("password");
                      setOtpError(null);
                    }}
                  >
                    <KeyRound size={14} aria-hidden="true" />{" "}
                    {isNewUser
                      ? t("Email & password", "البريد وكلمة المرور")
                      : t("Use password", "استخدام كلمة المرور")}
                  </button>
                </div>
              ) : null}

              {authMethod === "otp" && otpEnabled ? (
                <div className="invite-otp-panel">
                  {isNewUser && !otpRequested ? (
                    <div className="field">
                      <label htmlFor="invite-otp-name">
                        {t("Full name (optional)", "الاسم الكامل (اختياري)")}
                      </label>
                      <input
                        id="invite-otp-name"
                        type="text"
                        autoComplete="name"
                        value={displayNameInput}
                        onChange={(e) => setDisplayNameInput(e.target.value)}
                        placeholder={t("Your name", "اسمك الكامل")}
                      />
                    </div>
                  ) : null}

                  {!otpRequested ? (
                    <div className="actions">
                      <Button
                        primary
                        disabled={otpSending || otpCooldown > 0}
                        onClick={() => void handleSendOtp()}
                      >
                        <MailCheck size={16} />
                        {otpSending
                          ? t("Sending 6-digit code…", "جارٍ إرسال الرمز…")
                          : t("Send 6-digit verification code", "إرسال رمز تحقق من 6 أرقام")}
                      </Button>
                    </div>
                  ) : (
                    <form onSubmit={handleVerifyOtp} className="invite-auth-form">
                      <div className="field">
                        <label>
                          {t("Enter 6-digit verification code", "أدخل رمز التحقق المكوّن من 6 أرقام")}
                        </label>
                        <SixDigitOtpInput
                          value={otpCode}
                          onChange={setOtpCode}
                          disabled={otpVerifying}
                          ariaLabel={t("Verification code digit", "رقم رمز التحقق")}
                        />
                      </div>

                      <div className="actions">
                        <Button
                          primary
                          type="submit"
                          disabled={otpVerifying || otpCode.length < 6}
                        >
                          <ShieldCheck size={16} />
                          {otpVerifying
                            ? t("Verifying code…", "جارٍ التحقق من الرمز…")
                            : pendingIntent === "accept"
                              ? t("Verify & accept invitation", "التحقق وقبول الدعوة")
                              : t("Verify code", "تأكيد الرمز")}
                        </Button>
                        <Button
                          type="button"
                          disabled={otpSending || otpCooldown > 0}
                          onClick={() => void handleSendOtp()}
                        >
                          <RefreshCw size={15} />
                          {otpCooldown > 0
                            ? t(`Resend in ${otpCooldown}s`, `إعادة الإرسال خلال ${otpCooldown} ث`)
                            : t("Resend code", "إعادة إرسال الرمز")}
                        </Button>
                      </div>
                    </form>
                  )}

                  {otpNotice ? (
                    <div className="draft-result" role="status">
                      {otpNotice === "sent"
                        ? t(
                            `We sent a 6-digit verification code to ${preview.invited_email}. Enter it below to verify your account.`,
                            `أرسلنا رمز تحقق مكوّنًا من 6 أرقام إلى ${preview.invited_email}. أدخله أدناه لتأكيد حسابك.`,
                          )
                        : otpNotice}
                    </div>
                  ) : null}
                  {otpError ? (
                    <div className="draft-result" role="alert">
                      <AlertCircle size={15} aria-hidden="true" /> {otpError}
                    </div>
                  ) : null}
                </div>
              ) : null}

              {authMethod === "password" && emailPasswordEnabled ? (
                <form onSubmit={handlePasswordAuth} className="invite-auth-form">
                  <div className="invite-submode-row">
                    <button
                      type="button"
                      className={`text-link${passwordMode === "sign_in" ? " active" : ""}`}
                      onClick={() => {
                        setPasswordMode("sign_in");
                        setPasswordError(null);
                      }}
                    >
                      {t("Sign in to existing account", "تسجيل الدخول لحساب حالي")}
                    </button>
                    <span>·</span>
                    <button
                      type="button"
                      className={`text-link${passwordMode === "sign_up" ? " active" : ""}`}
                      onClick={() => {
                        setPasswordMode("sign_up");
                        setPasswordError(null);
                      }}
                    >
                      {t("Create account with password", "إنشاء حساب بكلمة مرور")}
                    </button>
                  </div>

                  {passwordMode === "sign_up" ? (
                    <div className="field">
                      <label htmlFor="invite-name">{t("Full name", "الاسم الكامل")}</label>
                      <input
                        id="invite-name"
                        type="text"
                        autoComplete="name"
                        value={displayNameInput}
                        onChange={(e) => setDisplayNameInput(e.target.value)}
                        placeholder={t("Your name", "اسمك الكامل")}
                      />
                    </div>
                  ) : null}

                  <div className="field">
                    <label htmlFor="invite-password">{t("Password", "كلمة المرور")}</label>
                    <input
                      id="invite-password"
                      type="password"
                      required
                      minLength={8}
                      autoComplete={
                        passwordMode === "sign_up" ? "new-password" : "current-password"
                      }
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder={t("At least 8 characters", "8 أحرف على الأقل")}
                    />
                  </div>

                  {passwordError ? (
                    <div className="draft-result" role="alert">
                      <AlertCircle size={15} aria-hidden="true" /> {passwordError}
                    </div>
                  ) : null}
                  {passwordNotice ? (
                    <div className="draft-result" role="status">
                      {passwordNotice}
                    </div>
                  ) : null}

                  <div className="actions">
                    <Button primary type="submit" disabled={passwordSubmitting}>
                      <ShieldCheck size={16} />
                      {passwordSubmitting
                        ? t("Verifying…", "جارٍ التحقق…")
                        : passwordMode === "sign_up"
                          ? t("Create account & continue", "إنشاء الحساب والمتابعة")
                          : t("Sign in & continue", "تسجيل الدخول والمتابعة")}
                    </Button>
                  </div>
                </form>
              ) : null}

              {googleEnabled ? (
                <>
                  <div className="invite-auth-divider">
                    <span>{t("or continue with", "أو المتابعة باستخدام")}</span>
                  </div>
                  <div className="actions">
                    <Button onClick={() => beginGoogleSignIn()}>
                      <ShieldCheck size={16} />
                      {t("Continue with Google", "المتابعة باستخدام Google")}
                    </Button>
                  </div>
                </>
              ) : null}
            </div>
          </>
        ) : null}

        {phase === "email_mismatch" && preview ? (
          <>
            <div className="member-signin-note">
              <AlertCircle size={16} aria-hidden="true" />
              <p>
                {t(
                  `You are signed in as ${signedInEmail || ""}, but this invitation was issued for ${preview.invited_email}. Switch to the invited account to accept.`,
                  `أنت مسجّل الدخول بحساب ${signedInEmail || ""}، لكن هذه الدعوة مخصّصة للبريد ${preview.invited_email}. بدّل الحساب إلى البريد المدعو للقبول.`,
                )}
              </p>
            </div>
            <div className="actions">
              <Button primary onClick={() => void handleSwitchAccount()}>
                <LogOut size={16} />
                {t("Switch to invited account", "التبديل إلى الحساب المدعو")}
              </Button>
              {googleEnabled ? (
                <Button
                  onClick={async () => {
                    await fetch("/admin.flow/api/auth/logout", {
                      method: "POST",
                      credentials: "same-origin",
                    });
                    beginGoogleSignIn({ selectAccount: true });
                  }}
                >
                  {t("Choose Google account", "اختيار حساب Google")}
                </Button>
              ) : null}
            </div>
          </>
        ) : null}

        {phase === "inactive_invitation" ? (
          <>
            <DataState
              state="empty"
              title={inactiveCopy.title}
              description={inactiveCopy.description}
            />
            <div className="actions">
              {preview?.status === "accepted" ? (
                <Link href="/member/welcome" className="button primary">
                  {t("Open HIRZEXA Flow welcome", "فتح صفحة الترحيب")}
                </Link>
              ) : (
                <a href="https://hirzexa.com/download" className="button">
                  {t("Download HIRZEXA Flow", "تحميل هيرزيكسا فلو")}
                </a>
              )}
            </div>
          </>
        ) : null}

        {phase === "accepted" ? (
          <>
            <DataState
              state="empty"
              title={t("Membership confirmed", "تم تأكيد العضوية")}
              description={t(
                `You joined ${acceptedOrgName || preview?.organization_name || "the organization"}. Redirecting you now…`,
                `لقد انضممت إلى ${acceptedOrgName || preview?.organization_name || "المؤسسة"}. جارٍ توجيهك الآن…`,
              )}
            />
            <div className="actions">
              <Link
                href={
                  acceptedOrgSlug && preview?.admin_portal_eligible_on_accept
                    ? `/orgs/${encodeURIComponent(acceptedOrgSlug)}`
                    : "/member/welcome"
                }
                className="button primary"
              >
                {t("Continue", "متابعة")}
              </Link>
            </div>
          </>
        ) : null}

        {phase === "rejected" ? (
          <DataState
            state="empty"
            title={t("Invitation declined", "تم رفض الدعوة")}
            description={t(
              "You declined this organization invitation. No membership was created.",
              "لقد رفضت دعوة الانضمام إلى المؤسسة ولم يتم إنشاء أي عضوية.",
            )}
          />
        ) : null}

        {phase === "error" ? (
          <DataState
            state="error"
            title={t("Unable to verify invitation", "تعذّر التحقق من الدعوة")}
            description={
              errorMessage ||
              t(
                "The invitation token is invalid, expired, or revoked.",
                "رمز الدعوة غير صالح أو منتهي الصلاحية أو ملغى.",
              )
            }
          />
        ) : null}

        <div className="member-card-footer">
          <span className="field-help">
            {t(
              "Protected by HIRZEXA Flow identity verification. Opening an invitation never activates membership without your confirmation.",
              "محمية بالتحقق من الهوية عبر هيرزيكسا فلو. فتح الدعوة لا يفعّل العضوية أبدًا دون تأكيدك.",
            )}
          </span>
        </div>
      </Panel>
    </div>
  );
}
