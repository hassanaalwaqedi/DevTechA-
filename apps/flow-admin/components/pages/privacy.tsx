"use client";
import { FileText, LockKeyhole, ShieldCheck } from "lucide-react";
import { usePortal } from "../context";
import { Badge, DataState, PageHeading, Panel, UnavailableButton } from "../ui";

export default function Privacy() {
  const { t, locale } = usePortal();
  return (
    <>
      <PageHeading
        title={t("Privacy", "الخصوصية")}
        description={t(
          "Understand your data, policies and organization controls.",
          "تعرّف على بياناتك وسياساتك وضوابط مؤسستك.",
        )}
      />
      <div className="notice">
        <ShieldCheck size={22} />
        <div>
          <strong>
            {t("Administrative visibility has limits", "للرؤية الإدارية حدود")}
          </strong>
          <p>
            {t(
              "Usage reporting does not expose private emails, dictated text, recordings or meeting transcripts.",
              "لا تكشف تقارير الاستخدام الرسائل الخاصة أو النصوص المُملاة أو التسجيلات أو نصوص الاجتماعات.",
            )}
          </p>
        </div>
      </div>
      <div className="two-columns">
        {[
          {
            title: t("Privacy Policy", "سياسة الخصوصية"),
            text: t(
              "Read how HIRZEXA describes its data practices.",
              "اطّلع على ممارسات البيانات لدى هيرزيكسا.",
            ),
            path: "privacy",
          },
          {
            title: t("Terms of Service", "شروط الخدمة"),
            text: t(
              "Review the official terms for HIRZEXA Flow.",
              "راجع الشروط الرسمية لهيرزيكسا فلو.",
            ),
            path: "terms",
          },
        ].map((item) => (
          <Panel key={item.path}>
            <div className="legal-card">
              <FileText size={23} />
              <h2>{item.title}</h2>
              <p>{item.text}</p>
              <a
                className="button"
                href={`https://hirzexa.com/${item.path}?lang=${locale}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("Read document", "قراءة المستند")}
                <span className="sr-only">
                  {t(" (opens in a new tab)", " (يفتح في علامة تبويب جديدة)")}
                </span>
              </a>
            </div>
          </Panel>
        ))}
      </div>
      <Panel title={t("Organization data controls", "ضوابط بيانات المؤسسة")}>
        <div className="setting-rows">
          {[
            [
              "Data requests",
              "طلبات البيانات",
              "Supported request workflows will appear after connection.",
              "ستظهر إجراءات الطلبات المدعومة بعد الاتصال.",
            ],
            [
              "Retention policy",
              "سياسة الاحتفاظ",
              "The effective organization policy is not connected.",
              "سياسة المؤسسة الفعلية غير متصلة.",
            ],
            [
              "Organization privacy settings",
              "إعدادات خصوصية المؤسسة",
              "No privacy setting can be changed from this shell.",
              "لا يمكن تغيير أي إعداد خصوصية من هذه الواجهة حاليًا.",
            ],
          ].map(([en, ar, subEn, subAr]) => (
            <div key={en} className="setting-row">
              <div>
                <h3>{t(en, ar)}</h3>
                <p>{t(subEn, subAr)}</p>
              </div>
              <UnavailableButton>
                <LockKeyhole size={14} />
                {t("Unavailable", "غير متاح")}
              </UnavailableButton>
            </div>
          ))}
        </div>
      </Panel>
      <Panel
        title={t("Legal documents", "المستندات القانونية")}
        action={<Badge>{t("Verification required", "يلزم التحقق")}</Badge>}
      >
        <DataState
          title={t(
            "No verified organization agreements connected",
            "لم تُربط اتفاقيات مؤسسة موثقة",
          )}
          description={t(
            "Only approved, applicable legal documents will be listed. No compliance certifications are claimed here.",
            "ستُدرج المستندات القانونية المعتمدة والمنطبقة فقط. لا يتم الادعاء بأي شهادات امتثال هنا.",
          )}
        />
      </Panel>
    </>
  );
}
