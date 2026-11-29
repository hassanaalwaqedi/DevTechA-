"use client";
import { useState } from "react";
import { LockKeyhole } from "lucide-react";
import { usePortal } from "../context";
import { Badge, PageHeading, Panel, UnavailableButton } from "../ui";

const sections = [
  {
    id: "general",
    en: "General",
    ar: "عام",
    items: [
      ["Organization name", "اسم المؤسسة"],
      ["Organization website", "موقع المؤسسة"],
      ["Reporting timezone", "المنطقة الزمنية للتقارير"],
    ],
  },
  {
    id: "security",
    en: "Security",
    ar: "الأمان",
    items: [
      ["Authentication requirements", "متطلبات المصادقة"],
      ["Session controls", "ضوابط الجلسات"],
      ["Approved access methods", "طرق الوصول المعتمدة"],
    ],
  },
  {
    id: "members",
    en: "Member policies",
    ar: "سياسات الأعضاء",
    items: [
      ["Membership and invitations", "العضوية والدعوات"],
      ["Role assignment", "تعيين الأدوار"],
      ["Seat assignment", "تخصيص المقاعد"],
    ],
  },
  {
    id: "dictation",
    en: "Dictation",
    ar: "الإملاء",
    items: [
      ["Organization dictation policies", "سياسات الإملاء للمؤسسة"],
      ["Shared vocabulary and resources", "المفردات والموارد المشتركة"],
    ],
  },
  {
    id: "notetaker",
    en: "Notetaker",
    ar: "تدوين الاجتماعات",
    items: [
      ["Meeting policies", "سياسات الاجتماعات"],
      ["Recording permissions", "أذونات التسجيل"],
    ],
  },
  {
    id: "sharing",
    en: "Sharing",
    ar: "المشاركة",
    items: [
      ["External sharing restrictions", "قيود المشاركة الخارجية"],
      ["Shared resource access", "الوصول إلى الموارد المشتركة"],
    ],
  },
  {
    id: "integrations",
    en: "Integrations",
    ar: "التكاملات",
    items: [
      ["Allowed integrations", "التكاملات المسموح بها"],
      ["Organization integration access", "وصول المؤسسة إلى التكاملات"],
    ],
  },
  {
    id: "retention",
    en: "Data retention",
    ar: "الاحتفاظ بالبيانات",
    items: [
      ["Organization retention policy", "سياسة الاحتفاظ للمؤسسة"],
      ["Individual retention preferences", "تفضيلات الاحتفاظ الفردية"],
    ],
  },
];
export default function Settings() {
  const { t } = usePortal();
  const [active, setActive] = useState("general");
  const section = sections.find((s) => s.id === active)!;
  return (
    <>
      <PageHeading
        title={t("Settings", "الإعدادات")}
        description={t(
          "Organization-wide controls, clearly separated from personal preferences.",
          "ضوابط المؤسسة منفصلة بوضوح عن التفضيلات الشخصية.",
        )}
      />
      <div className="settings-layout">
        <nav
          className="settings-nav"
          aria-label={t("Settings sections", "أقسام الإعدادات")}
        >
          {sections.map((s) => (
            <button
              key={s.id}
              aria-current={active === s.id ? "page" : undefined}
              onClick={() => setActive(s.id)}
            >
              {t(s.en, s.ar)}
            </button>
          ))}
        </nav>
        <div>
          <Panel
            title={t(section.en, section.ar)}
            description={t(
              "Effective settings will be provided by your organization.",
              "ستُعرض الإعدادات الفعلية التي تحددها مؤسستك.",
            )}
          >
            <div className="setting-rows">
              {section.items.map(([en, ar]) => (
                <div className="setting-row" key={en}>
                  <div>
                    <h3>{t(en, ar)}</h3>
                    <p>
                      {active === "retention" && en.startsWith("Individual")
                        ? t(
                            "Personal preference, subject to enforced organization policy.",
                            "تفضيل شخصي يخضع لسياسة المؤسسة الملزمة.",
                          )
                        : t(
                            "Organization control. Enforcement and availability are not connected yet.",
                            "ضابط مؤسسي. الإنفاذ والإتاحة غير متصلين بعد.",
                          )}
                    </p>
                  </div>
                  {active === "general" ? (
                    <input
                      aria-label={t(en, ar)}
                      disabled
                      placeholder={t("Not connected", "غير متصل")}
                    />
                  ) : (
                    <Badge>
                      <LockKeyhole size={13} />
                      {t("Unavailable", "غير متاح")}
                    </Badge>
                  )}
                </div>
              ))}
            </div>
            <div className="panel-bottom">
              <p>
                {t(
                  "No changes can be saved until these controls are supported and connected.",
                  "لا يمكن حفظ تغييرات حتى تكون هذه الضوابط مدعومة ومتصلة.",
                )}
              </p>
              <UnavailableButton>
                {t("Save changes", "حفظ التغييرات")}
              </UnavailableButton>
            </div>
          </Panel>
          <div className="policy-note">
            <LockKeyhole size={18} />
            <div>
              <strong>
                {t(
                  "Organization policy takes precedence",
                  "الأولوية لسياسة المؤسسة",
                )}
              </strong>
              <p>
                {t(
                  "Mandatory rules and individual preferences will be labeled separately. These controls do not currently change product behavior.",
                  "ستُميّز القواعد الإلزامية عن التفضيلات الفردية. هذه الضوابط لا تغيّر سلوك المنتج حاليًا.",
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
