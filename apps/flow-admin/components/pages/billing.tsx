"use client";
import { useState } from "react";
import { CreditCard, Download, Users } from "lucide-react";
import { usePortal } from "../context";
import {
  Badge,
  DataState,
  EmptyTable,
  PageHeading,
  Panel,
  Tabs,
  UnavailableButton,
} from "../ui";

export default function Billing() {
  const { t } = usePortal();
  const [cycle, setCycle] = useState("monthly");
  return (
    <>
      <PageHeading
        title={t("Billing", "الفوترة")}
        description={t(
          "Your subscription, seats and invoices, in one place.",
          "اشتراكك ومقاعدك وفواتيرك في مكان واحد.",
        )}
      />
      <div className="two-columns">
        <Panel
          title={t("Current subscription", "الاشتراك الحالي")}
          action={<Badge>{t("Not connected", "غير متصل")}</Badge>}
        >
          <div className="subscription-main">
            <span className="large-icon">
              <CreditCard size={25} />
            </span>
            <div>
              <h3>{t("Subscription unavailable", "الاشتراك غير متاح")}</h3>
              <p>
                {t(
                  "Your actual plan and status will appear after connection.",
                  "ستظهر خطتك الفعلية وحالتها بعد الاتصال.",
                )}
              </p>
            </div>
          </div>
          <dl className="detail-list">
            <div>
              <dt>{t("Billing cycle", "دورة الفوترة")}</dt>
              <dd>—</dd>
            </div>
            <div>
              <dt>{t("Renewal date", "تاريخ التجديد")}</dt>
              <dd>—</dd>
            </div>
            <div>
              <dt>{t("Trial status", "حالة التجربة")}</dt>
              <dd>—</dd>
            </div>
            <div>
              <dt>{t("Trial expires", "انتهاء التجربة")}</dt>
              <dd>—</dd>
            </div>
          </dl>
        </Panel>
        <Panel title={t("Seat allocation", "تخصيص المقاعد")}>
          <div className="seat-summary">
            <Users size={23} />
            <strong>
              — <span>/ —</span>
            </strong>
            <p>
              {t("Assigned / purchased seats", "المقاعد المخصصة / المشتراة")}
            </p>
          </div>
          <div className="seat-track" aria-hidden="true" />
          <div className="panel-bottom">
            <p>
              {t(
                "Seat availability has not been received.",
                "لم يتم استلام بيانات إتاحة المقاعد.",
              )}
            </p>
            <UnavailableButton>
              {t("Manage seats", "إدارة المقاعد")}
            </UnavailableButton>
          </div>
        </Panel>
      </div>
      <Panel
        title={t("Plan comparison", "مقارنة الخطط")}
        description={t(
          "Commercial details will use approved plan information only.",
          "ستستخدم التفاصيل التجارية معلومات الخطط المعتمدة فقط.",
        )}
      >
        <Tabs
          label={t("Billing presentation", "عرض الفوترة")}
          value={cycle}
          onChange={setCycle}
          items={[
            { value: "monthly", label: t("Monthly", "شهري") },
            { value: "annual", label: t("Annual", "سنوي") },
          ]}
        />
        <div
          role="tabpanel"
          id="portal-tab-panel"
          aria-label={t(
            cycle === "monthly" ? "Monthly plans" : "Annual plans",
            cycle === "monthly" ? "الخطط الشهرية" : "الخطط السنوية",
          )}
        >
          <DataState
            title={t(
              cycle === "monthly"
                ? "Monthly plan details unavailable"
                : "Annual plan details unavailable",
              cycle === "monthly"
                ? "تفاصيل الخطط الشهرية غير متاحة"
                : "تفاصيل الخطط السنوية غير متاحة",
            )}
            description={t(
              "Plan benefits, limits and prices are awaiting approved commercial information. Payments are not enabled.",
              "مزايا الخطط وحدودها وأسعارها بانتظار المعلومات التجارية المعتمدة. المدفوعات غير مفعّلة.",
            )}
          />
        </div>
      </Panel>
      <Panel
        title={t("Invoices", "الفواتير")}
        action={
          <UnavailableButton>
            <Download size={16} />
            {t("Download", "تنزيل")}
          </UnavailableButton>
        }
      >
        <EmptyTable
          columns={[
            t("Invoice", "الفاتورة"),
            t("Date", "التاريخ"),
            t("Amount", "المبلغ"),
            t("Status", "الحالة"),
            t("Download", "التنزيل"),
          ]}
          title={t("Invoices are not connected", "الفواتير غير متصلة")}
          description={t(
            "Only actual invoices from your subscription will appear here.",
            "ستظهر هنا الفواتير الفعلية لاشتراكك فقط.",
          )}
        />
      </Panel>
    </>
  );
}
