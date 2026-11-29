"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  LockKeyhole,
  LogOut,
  ShieldAlert,
} from "lucide-react";
import { logoutFlowPortal } from "@/lib/integration/bff-adapter";
import { usePortal } from "../context";
import { Badge, Button, Panel } from "../ui";

type DetectedOS = "windows" | "macos" | "android" | "ios" | "other";

function detectClientOS(): DetectedOS {
  if (typeof navigator === "undefined") return "other";
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes("android")) return "android";
  if (ua.includes("iphone") || ua.includes("ipad") || ua.includes("ipod")) {
    return "ios";
  }
  if (ua.includes("win")) return "windows";
  if (ua.includes("mac")) return "macos";
  return "other";
}

function osGuidance(
  os: DetectedOS,
  t: (en: string, ar: string) => string,
): { platform: string; note: string } {
  switch (os) {
    case "windows":
      return {
        platform: t("Windows", "ويندوز"),
        note: t(
          "HIRZEXA Flow for Windows is in active development. Use the official download page for verified installers and updates.",
          "تطبيق هيرزيكسا فلو لنظام ويندوز قيد التطوير النشط. استخدم صفحة التحميل الرسمية للمثبّتات الموثقة والتحديثات.",
        ),
      };
    case "android":
      return {
        platform: t("Android", "أندرويد"),
        note: t(
          "HIRZEXA Flow for Android is in active development. Check the official download page for verified releases.",
          "تطبيق هيرزيكسا فلو لنظام أندرويد قيد التطوير النشط. راجع صفحة التحميل الرسمية للإصدارات الموثقة.",
        ),
      };
    case "macos":
      return {
        platform: t("macOS", "ماك أو إس"),
        note: t(
          "HIRZEXA Flow for macOS is planned. Visit the official download page for platform availability and updates.",
          "تطبيق هيرزيكسا فلو لنظام macOS مخطط لإطلاقه. تفضل بزيارة صفحة التحميل الرسمية لمعرفة التوفر والتحديثات.",
        ),
      };
    case "ios":
      return {
        platform: t("iOS", "آي أو إس"),
        note: t(
          "HIRZEXA Flow for iOS is planned. Visit the official download page for platform availability and updates.",
          "تطبيق هيرزيكسا فلو لنظام iOS مخطط لإطلاقه. تفضل بزيارة صفحة التحميل الرسمية لمعرفة التوفر والتحديثات.",
        ),
      };
    default:
      return {
        platform: t("Desktop & Mobile", "سطح المكتب والجوال"),
        note: t(
          "Visit the official HIRZEXA Flow download page for verified platform availability.",
          "تفضل بزيارة صفحة تحميل هيرزيكسا فلو الرسمية لمعرفة المنصات المتاحة.",
        ),
      };
  }
}

/**
 * Builds the approved Flow v1.3.0 Windows deep-link URI (`hirzexa-flow://team`).
 *
 * Security invariants (AUTH_CONTRACT.md §5.2 & INTEGRATION_GUIDE.md §3.1b):
 * - Strictly allowlists `hirzexa-flow://team` with optional `org` slug and untrusted
 *   `account` mismatch hint only.
 * - NEVER includes tokens, JWTs, refresh tokens, auth codes, roles, or URL fragments.
 */
function buildApprovedNativeDeepLink(options: {
  orgSlug?: string | null;
  accountEmail?: string | null;
  overrideUri?: string | null;
}): string {
  const override = (options.overrideUri || "").trim();
  if (
    override &&
    /^hirzexa-flow:\/\/team(?:\/[a-z0-9-]+)?$/i.test(override) &&
    !override.includes("?") &&
    !override.includes("#")
  ) {
    return override;
  }

  const params = new URLSearchParams();
  const slug = (options.orgSlug || "").trim();
  if (slug && /^[a-z0-9](?:[a-z0-9-]{0,78}[a-z0-9])?$/i.test(slug)) {
    params.set("org", slug);
  }
  const email = (options.accountEmail || "").trim().toLowerCase();
  if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    params.set("account", email);
  }
  const query = params.toString();
  return query ? `hirzexa-flow://team?${query}` : "hirzexa-flow://team";
}

function formatRoleDisplay(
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

const OFFICIAL_DOWNLOAD_URL = "https://hirzexa.com/download";

function AppLaunchActions({
  organizationSlug,
  accountEmail,
  approvedLaunchUri,
}: {
  organizationSlug?: string | null;
  accountEmail?: string | null;
  approvedLaunchUri?: string | null;
}) {
  const { t } = usePortal();
  const [os, setOs] = useState<DetectedOS>("other");
  const [launchNotice, setLaunchNotice] = useState<string | null>(null);

  useEffect(() => {
    setOs(detectClientOS());
  }, []);

  const deepLink = buildApprovedNativeDeepLink({
    orgSlug: organizationSlug,
    accountEmail,
    overrideUri: approvedLaunchUri,
  });
  const guidance = osGuidance(os, t);
  const supportsDirectProtocol = os === "windows" || os === "other";

  function handleOpenApp() {
    if (supportsDirectProtocol) {
      // Explicit user-initiated launch via approved v1.3.0 Windows protocol (zero tokens).
      // Never claim installation was detected; always present the download fallback.
      setLaunchNotice(
        t(
          "Attempted to open HIRZEXA Flow on your device. If the app did not open, install or update it from the official download page below.",
          "تمت محاولة فتح هيرزيكسا فلو على جهازك. إذا لم يفتح التطبيق، قم بتثبيته أو تحديثه من صفحة التحميل الرسمية أدناه.",
        ),
      );
      return;
    }

    setLaunchNotice(
      t(
        `Direct app launching is currently supported on Windows (${guidance.platform} support is planned). Use the official download page below for platform availability.`,
        `الفتح المباشر للتطبيق مدعوم حاليًا على ويندوز (دعم ${guidance.platform} قيد التخطيط). استخدم صفحة التحميل الرسمية أدناه لمعرفة التوفر.`,
      ),
    );
  }

  return (
    <div className="member-app-actions">
      <div className="actions">
        {supportsDirectProtocol ? (
          <a
            href={deepLink}
            className="button primary"
            data-launch-uri={deepLink}
            onClick={handleOpenApp}
          >
            <ExternalLink size={16} />
            {t("Open HIRZEXA Flow", "فتح هيرزيكسا فلو")}
          </a>
        ) : (
          <Button primary onClick={handleOpenApp}>
            <ExternalLink size={16} />
            {t("Open HIRZEXA Flow", "فتح هيرزيكسا فلو")}
          </Button>
        )}
        <a
          href={OFFICIAL_DOWNLOAD_URL}
          className="button"
          rel="noopener noreferrer"
        >
          <Download size={16} />
          {t("Download HIRZEXA Flow", "تحميل هيرزيكسا فلو")}
        </a>
      </div>
      {launchNotice ? (
        <div className="draft-result" role="status">
          {launchNotice}
        </div>
      ) : null}
      <p className="field-help">
        <strong>{guidance.platform}:</strong> {guidance.note}
      </p>
    </div>
  );
}

export function MemberOnboardingView({
  organizationName,
  organizationSlug,
  role,
  userEmail,
  approvedLaunchUri,
  adminOrgSlug,
}: {
  organizationName: string;
  organizationSlug?: string | null;
  role: string;
  userEmail: string;
  approvedLaunchUri?: string | null;
  adminOrgSlug?: string | null;
}) {
  const { t } = usePortal();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    await logoutFlowPortal();
    window.location.assign("/admin.flow/access");
  }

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
            <h1>{t("You’re part of the team", "أصبحت عضوًا في الفريق")}</h1>
          </div>
        </div>

        <p className="member-card-lead">
          {t(
            "Your organization membership has been confirmed by HIRZEXA Flow. Continue in the HIRZEXA Flow application using the same account.",
            "تم تأكيد عضويتك في المؤسسة عبر هيرزيكسا فلو. تابع العمل في تطبيق هيرزيكسا فلو باستخدام نفس الحساب.",
          )}
        </p>

        <dl className="member-summary-grid">
          <div>
            <dt>{t("Organization", "المؤسسة")}</dt>
            <dd>{organizationName}</dd>
          </div>
          <div>
            <dt>{t("Membership status", "حالة العضوية")}</dt>
            <dd>
              <Badge>
                <CheckCircle2 size={13} aria-hidden="true" />{" "}
                {t("Confirmed active member", "عضوية نشطة ومؤكدة")}
              </Badge>
            </dd>
          </div>
          <div>
            <dt>{t("Assigned role", "الدور المعيّن")}</dt>
            <dd>{formatRoleDisplay(role, t)}</dd>
          </div>
          <div>
            <dt>{t("Account email", "البريد الإلكتروني")}</dt>
            <dd>
              <bdi>{userEmail}</bdi>
            </dd>
          </div>
        </dl>

        <div className="member-signin-note">
          <LockKeyhole size={16} aria-hidden="true" />
          <p>
            {t(
              `Sign in to the HIRZEXA Flow app with ${userEmail} so your organization workspace and seat sync automatically.`,
              `سجّل الدخول إلى تطبيق هيرزيكسا فلو باستخدام ${userEmail} لمزامنة مساحة عمل المؤسسة ومقعدك تلقائيًا.`,
            )}
          </p>
        </div>

        <AppLaunchActions
          organizationSlug={organizationSlug}
          accountEmail={userEmail}
          approvedLaunchUri={approvedLaunchUri}
        />

        <div className="member-card-footer">
          {adminOrgSlug ? (
            <Link href={`/orgs/${encodeURIComponent(adminOrgSlug)}`} className="text-link">
              {t("Open organization administration", "فتح إدارة المؤسسة")}
            </Link>
          ) : (
            <span className="field-help">
              {t(
                "Organization administration is restricted to owners and administrators.",
                "إدارة المؤسسة مخصصة للمالكين والمسؤولين فقط.",
              )}
            </span>
          )}
          <Button onClick={handleSignOut} disabled={signingOut}>
            <LogOut size={15} />
            {t("Switch account / Sign out", "تبديل الحساب / تسجيل الخروج")}
          </Button>
        </div>
      </Panel>
    </div>
  );
}

export function MemberAccessDeniedView({
  reason,
  userEmail,
  requestedOrgName,
  requestedRole,
  firstAdminOrg,
  approvedLaunchUri,
}: {
  reason:
    | "member_only"
    | "org_not_admin"
    | "section_forbidden"
    | "membership_revoked"
    | "membership_suspended"
    | "session_expired"
    | "no_membership";
  userEmail?: string | null;
  requestedOrgName?: string | null;
  requestedRole?: string | null;
  firstAdminOrg?: { slug: string; name: string } | null;
  approvedLaunchUri?: string | null;
}) {
  const { t } = usePortal();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    await logoutFlowPortal();
    window.location.assign("/admin.flow/access");
  }

  const copy = (() => {
    switch (reason) {
      case "session_expired":
        return {
          badge: t("Session expired", "انتهت الجلسة"),
          title: t("Sign in again to continue", "سجّل الدخول مجددًا للمتابعة"),
          description: t(
            "Your HIRZEXA Flow session expired or was revoked. Sign in again to verify your workspace access.",
            "انتهت صلاحية جلستك في هيرزيكسا فلو أو تم إلغاؤها. سجّل الدخول مجددًا للتحقق من صلاحية الوصول.",
          ),
        };
      case "membership_suspended":
        return {
          badge: t("Membership suspended", "العضوية معلّقة"),
          title: t("Workspace access suspended", "تم تعليق الوصول إلى مساحة العمل"),
          description: t(
            "Your membership in this organization is currently suspended. Contact an organization administrator for assistance.",
            "عضويتك في هذه المؤسسة معلّقة حاليًا. تواصل مع مسؤول المؤسسة للمساعدة.",
          ),
        };
      case "membership_revoked":
        return {
          badge: t("Access unavailable", "الوصول غير متاح"),
          title: t("Organization access not available", "الوصول إلى المؤسسة غير متاح"),
          description: t(
            "Your account does not have active administrative access to this organization.",
            "لا يملك حسابك صلاحية إدارية نشطة لهذه المؤسسة.",
          ),
        };
      case "section_forbidden":
        return {
          badge: t("Permission required", "يلزم إذن إضافي"),
          title: t("Section restricted", "هذا القسم مقيّد"),
          description: t(
            "Your current permissions in this organization do not allow access to this administrative section.",
            "صلاحياتك الحالية في هذه المؤسسة لا تسمح بالوصول إلى هذا القسم الإداري.",
          ),
        };
      case "no_membership":
        return {
          badge: t("No active membership", "لا توجد عضوية نشطة"),
          title: t("No confirmed organization membership", "لا توجد عضوية مؤسسة مؤكدة"),
          description: t(
            "We could not confirm an active organization membership for your account. Open an invitation link from your email or sign in with the invited account.",
            "تعذّر تأكيد وجود عضوية نشطة في مؤسسة لحسابك. افتح رابط الدعوة من بريدك الإلكتروني أو سجّل الدخول بالحساب المدعو.",
          ),
        };
      default:
        return {
          badge: t("Admin access required", "يلزم صلاحية مسؤول"),
          title: t("Admin Portal access restricted", "الوصول إلى بوابة الإدارة مقيّد"),
          description: requestedOrgName
            ? t(
                `Your account (${userEmail || ""}) has the ${formatRoleDisplay(requestedRole || "member", t)} role in ${requestedOrgName}. The Admin Portal is exclusively for organization owners and administrators.`,
                `يمتلك حسابك (${userEmail || ""}) دور ${formatRoleDisplay(requestedRole || "member", t)} في ${requestedOrgName}. بوابة الإدارة مخصصة لمالكي المؤسسة ومسؤوليها فقط.`,
              )
            : t(
                "The HIRZEXA Flow Admin Portal is exclusively for users with organization administrator permissions. Continue using HIRZEXA Flow in the app.",
                "بوابة إدارة هيرزيكسا فلو مخصصة فقط للمستخدمين ذوي الصلاحيات الإدارية في المؤسسة. يمكنك متابعة استخدام هيرزيكسا فلو عبر التطبيق.",
              ),
        };
    }
  })();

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
            <Badge>
              <ShieldAlert size={13} aria-hidden="true" /> {copy.badge}
            </Badge>
            <h1 style={{ marginTop: 8 }}>{copy.title}</h1>
          </div>
        </div>

        <p className="member-card-lead">{copy.description}</p>

        {userEmail ? (
          <div className="member-signin-note">
            <LockKeyhole size={16} aria-hidden="true" />
            <p>
              {t("Signed in as:", "تم تسجيل الدخول بحساب:")}{" "}
              <strong>
                <bdi>{userEmail}</bdi>
              </strong>
            </p>
          </div>
        ) : null}

        {reason === "session_expired" ? (
          <div className="actions">
            <a href="/admin.flow/api/auth/login" className="button primary">
              {t("Sign in with HIRZEXA Flow", "تسجيل الدخول عبر هيرزيكسا فلو")}
            </a>
          </div>
        ) : (
          <AppLaunchActions
            organizationSlug={null}
            accountEmail={userEmail}
            approvedLaunchUri={approvedLaunchUri}
          />
        )}

        <div className="member-card-footer">
          {firstAdminOrg ? (
            <Link
              href={`/orgs/${encodeURIComponent(firstAdminOrg.slug)}`}
              className="button"
            >
              {t(`Go to ${firstAdminOrg.name}`, `الانتقال إلى ${firstAdminOrg.name}`)}
            </Link>
          ) : (
            <span className="field-help">
              {t(
                "Need admin access? Ask your organization owner to update your role.",
                "تحتاج صلاحية إدارة؟ اطلب من مالك المؤسسة تحديث دورك.",
              )}
            </span>
          )}
          {userEmail ? (
            <Button onClick={handleSignOut} disabled={signingOut}>
              <LogOut size={15} />
              {t("Switch account / Sign out", "تبديل الحساب / تسجيل الخروج")}
            </Button>
          ) : null}
        </div>
      </Panel>
    </div>
  );
}
