"use client";
import Link from "next/link";
import { usePortal } from "../context";
import { DataState, PageHeading, Panel } from "../ui";

export function AccessPage() {
  const { t } = usePortal();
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
          state="unauthorized"
          description={t(
            "Flow sign-in is not connected yet. Corporate dashboard accounts do not grant access to customer organizations.",
            "تسجيل الدخول إلى فلو غير متصل بعد. حسابات لوحة الشركة لا تمنح الوصول إلى مؤسسات العملاء.",
          )}
        />
        <div className="center-action">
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
