"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { usePortal } from "../context";
import { DataState, PageHeading, Panel } from "../ui";

function describeAuthError(
  code: string | null,
  t: (en: string, ar: string) => string,
): string | null {
  if (!code) return null;
  switch (code) {
    case "portal_auth_unavailable":
      return t(
        "The Flow authentication service was waking up or temporarily unreachable. Please try signing in again.",
        "كانت خدمة مصادقة فلو قيد الاستيقاظ أو غير متاحة مؤقتًا. يرجى محاولة تسجيل الدخول مرة أخرى.",
      );
    case "invalid_oauth_state":
      return t(
        "Your sign-in session expired before completion. Please start sign-in again.",
        "انتهت صلاحية جلسة تسجيل الدخول قبل اكتمالها. يرجى المحاولة مرة أخرى.",
      );
    case "provider_denied":
      return t(
        "Sign-in was cancelled before authorization completed.",
        "تم إلغاء تسجيل الدخول قبل اكتمال التفويض.",
      );
    case "missing_callback_parameters":
      return t(
        "The sign-in callback did not include a valid authorization code. Please try again.",
        "لم تتضمن استجابة تسجيل الدخول رمز تفويض صالحًا. يرجى المحاولة مجددًا.",
      );
    default:
      return t(
        `Sign-in could not be completed (${code}). Please try again.`,
        `تعذّر إكمال تسجيل الدخول (${code}). يرجى المحاولة مرة أخرى.`,
      );
  }
}

export function AccessPage() {
  const { t, integration } = usePortal();
  const searchParams = useSearchParams();
  const authError = describeAuthError(searchParams.get("auth_error"), t);
  return (
    <>
      <PageHeading
        title={t("Account access", "الوصول إلى الحساب")}
        description={t(
          "Your Flow membership controls access to organization data.",
          "تحدد عضويتك في فلو الوصول إلى بيانات المؤسسة.",
        )}
      />
      <Panel>
        <DataState
          state={authError ? "error" : integration.identity ? "empty" : "unauthorized"}
          title={
            authError
              ? t("Sign-in interrupted", "تعذّر إكمال تسجيل الدخول")
              : integration.identity
                ? t("Signed in to HIRZEXA Flow", "تم تسجيل الدخول إلى هيرزيكسا فلو")
                : undefined
          }
          description={
            authError ||
            (integration.identity
              ? t(
                  `Signed in as ${integration.identity.displayName || integration.identity.email} (${integration.identity.email}).`,
                  `تم تسجيل الدخول بحساب ${integration.identity.displayName || integration.identity.email} (${integration.identity.email}).`,
                )
              : t(
                  "Sign in with your HIRZEXA Flow account via OAuth2 PKCE. Corporate dashboard accounts do not grant access to customer organizations.",
                  "سجّل الدخول بحساب هيرزيكسا فلو عبر OAuth2 PKCE. حسابات لوحة الشركة لا تمنح الوصول إلى مؤسسات العملاء.",
                ))
          }
        />
        <div className="center-action actions">
          {!integration.identity ? (
            <a href="/admin.flow/api/auth/login" className="button primary">
              {t("Sign in with HIRZEXA Flow", "تسجيل الدخول عبر هيرزيكسا فلو")}
            </a>
          ) : null}
          <Link href="/" className="button">
            {t("Back to Home", "العودة للرئيسية")}
          </Link>
        </div>
      </Panel>
    </>
  );
}
export function MissingPage() {
  const { t } = usePortal();
  return (
    <Panel>
      <DataState
        state="empty"
        title={t("Page not found", "الصفحة غير موجودة")}
        description={t(
          "This page is not part of your Flow workspace.",
          "هذه الصفحة ليست جزءًا من مساحة عمل فلو.",
        )}
      />
      <div className="center-action">
        <Link href="/" className="button">
          {t("Back to Home", "العودة للرئيسية")}
        </Link>
      </div>
    </Panel>
  );
}
export function StatePreview() {
  const { t } = usePortal();
  return (
    <>
      <PageHeading
        title={t("Interface state review", "مراجعة حالات الواجهة")}
        description={t(
          "Local development review only. These examples are not organization data or backend responses.",
          "مراجعة تطوير محلية فقط. هذه أمثلة وليست بيانات مؤسسة أو استجابات خادم.",
        )}
      />
      {(
        ["loading", "empty", "error", "unauthorized", "unavailable"] as const
      ).map((state) => (
        <Panel key={state}>
          <DataState state={state} />
        </Panel>
      ))}
    </>
  );
}
