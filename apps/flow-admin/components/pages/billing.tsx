"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  CreditCard,
  ExternalLink,
  Minus,
  Plus,
  ReceiptText,
  Sparkles,
  Users,
} from "lucide-react";
import {
  createTeamBillingCheckout,
  createTeamBillingPortal,
  fetchBillingPlans,
} from "@/lib/integration/bff-adapter";
import type { FlowBillingPlanCatalog } from "@/lib/integration/types";
import { usePortal } from "../context";
import {
  formatCurrencyAmount,
  formatNumber,
  formatPlanDisplay,
  formatShortDate,
} from "../format";
import { Badge, Button, DataState, PageHeading, Panel } from "../ui";

export default function Billing() {
  const { t, locale, integration } = usePortal();
  const org = integration.activeOrganization;
  const ent = integration.entitlement;

  const [catalog, setCatalog] = useState<FlowBillingPlanCatalog | null>(null);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [interval, setInterval] = useState<"annual" | "monthly">("annual");
  const [seats, setSeats] = useState(5);
  const [busyAction, setBusyAction] = useState<"checkout" | "portal" | null>(
    null,
  );
  const [feedback, setFeedback] = useState<{
    text: string;
    isError?: boolean;
  } | null>(null);

  // Sync default seat stepper to current org entitlement
  useEffect(() => {
    if (ent) {
      setSeats((prev) => Math.max(prev, ent.seatsAssigned || 1, ent.seatLimit || 5));
    }
  }, [ent]);

  // Fetch live Polar pricing catalog (currency strictly resolved server-side by region)
  useEffect(() => {
    const controller = new AbortController();
    setCatalogLoading(true);
    void fetchBillingPlans(controller.signal).then((res) => {
      if (controller.signal.aborted) return;
      setCatalogLoading(false);
      if (res.ok) setCatalog(res.data);
    });
    return () => controller.abort();
  }, []);

  const teamPlan = catalog?.plans.find((p) => p.planCode === "team") || null;
  const minSeats = Math.max(1, ent?.seatsAssigned || 1);
  const seatPct =
    ent && ent.seatLimit > 0
      ? Math.min(100, Math.round((ent.seatsAssigned / ent.seatLimit) * 100))
      : 0;

  const planDisplay = formatPlanDisplay(
    ent?.planCode || org?.planCode,
    ent?.accessState || org?.accessState,
    ent?.trialEndsAt,
    locale,
    t,
  );

  const unitPrice = teamPlan
    ? interval === "annual"
      ? teamPlan.displayAnnualMonthlyPrice
      : teamPlan.displayMonthlyPrice
    : 0;
  const totalCharge = teamPlan
    ? interval === "annual"
      ? teamPlan.displayAnnualTotal * seats
      : teamPlan.displayMonthlyPrice * seats
    : 0;
  const currency = teamPlan?.currency || catalog?.selectedCurrency || "USD";

  async function handleCheckout() {
    if (!org?.id) return;
    setBusyAction("checkout");
    setFeedback(null);
    const res = await createTeamBillingCheckout({
      organizationId: org.id,
      billingInterval: interval,
      seats: Math.max(minSeats, seats),
    });
    setBusyAction(null);
    if (!res.ok) {
      setFeedback({ text: res.error.message, isError: true });
      return;
    }
    if (res.data.checkout_url) {
      window.location.assign(res.data.checkout_url);
    }
  }

  async function handleOpenPortal() {
    if (!org?.id) return;
    setBusyAction("portal");
    setFeedback(null);
    const res = await createTeamBillingPortal(org.id);
    setBusyAction(null);
    if (!res.ok) {
      setFeedback({ text: res.error.message, isError: true });
      return;
    }
    if (res.data.portal_url) {
      window.open(res.data.portal_url, "_blank", "noopener,noreferrer");
    }
  }

  const sectionHref = (path: string) =>
    org?.slug ? `/orgs/${org.slug}${path}` : path;

  return (
    <>
      <PageHeading
        title={t("Billing & Seats", "الفوترة والمقاعد")}
        description={t(
          "Manage your organization subscription, seat capacity, and invoices via Polar.",
          "إدارة اشتراك مؤسستك وسعة المقاعد والفواتير عبر Polar.",
        )}
        actions={
          ent?.hasActiveSubscription ? (
            <Button
              primary
              disabled={busyAction !== null}
              onClick={handleOpenPortal}
            >
              <ExternalLink size={16} />
              {busyAction === "portal"
                ? t("Opening portal…", "جارٍ فتح البوابة…")
                : t("Manage subscription & invoices", "إدارة الاشتراك والفواتير")}
            </Button>
          ) : null
        }
      />

      {feedback ? (
        <div
          className={`toast-banner${feedback.isError ? " is-error" : ""}`}
          role={feedback.isError ? "alert" : "status"}
        >
          <span>{feedback.text}</span>
          <Button small onClick={() => setFeedback(null)}>
            {t("Dismiss", "إغلاق")}
          </Button>
        </div>
      ) : null}

      <div className="two-columns">
        <Panel
          title={t("Current subscription", "الاشتراك الحالي")}
          action={
            org ? (
              <Badge variant={planDisplay.variant}>{planDisplay.stateLabel}</Badge>
            ) : undefined
          }
        >
          <div className="subscription-main">
            <span className="large-icon">
              <CreditCard size={24} />
            </span>
            <div>
              <h3>{org ? planDisplay.planName : t("Not connected", "غير متصل")}</h3>
              <p>
                {planDisplay.detail ||
                  (ent?.hasActiveSubscription
                    ? ent.cancelAtPeriodEnd
                      ? t(
                          "Scheduled to cancel at the end of the current billing period.",
                          "مجدول للإلغاء بنهاية فترة الفوترة الحالية.",
                        )
                      : t(
                          "Your team workspace subscription is active and billing via Polar.",
                          "اشتراك مساحة عمل فريقك نشط وتتم الفوترة عبر Polar.",
                        )
                    : t(
                        "Activate the Team Plan below to unlock full quotas for all assigned seats.",
                        "فعّل خطة الفريق أدناه لإتاحة كامل الحصص لجميع المقاعد المخصصة.",
                      ))}
              </p>
            </div>
          </div>
          <dl className="detail-list">
            <div>
              <dt>{t("Billing cycle", "دورة الفوترة")}</dt>
              <dd>
                {ent?.billingInterval === "annual"
                  ? t("Annual", "سنوي")
                  : ent?.billingInterval === "monthly"
                    ? t("Monthly", "شهري")
                    : t("Not billed yet", "غير مفوتر بعد")}
              </dd>
            </div>
            <div>
              <dt>
                {ent?.accessState === "trial"
                  ? t("Trial ends", "نهاية التجربة")
                  : t("Current period ends", "نهاية الفترة الحالية")}
              </dt>
              <dd>
                {formatShortDate(
                  ent?.accessState === "trial" ? ent.trialEndsAt : ent?.periodEndAt,
                  locale,
                )}
              </dd>
            </div>
            <div>
              <dt>{t("Per-seat quota", "الحصة لكل مقعد")}</dt>
              <dd>
                {ent?.monthlyAudioMinutesPerSeat
                  ? t(
                      `${formatNumber(ent.monthlyAudioMinutesPerSeat, locale)} min/mo · ${formatNumber(ent.dailyAudioMinutesPerSeat || 180, locale)} min/day`,
                      `${formatNumber(ent.monthlyAudioMinutesPerSeat, locale)} د/شهر · ${formatNumber(ent.dailyAudioMinutesPerSeat || 180, locale)} د/يوم`,
                    )
                  : "—"}
              </dd>
            </div>
            <div>
              <dt>{t("Billing email", "بريد الفوترة")}</dt>
              <dd>
                <bdi>{org?.billingEmail || integration.identity?.email || "—"}</bdi>
              </dd>
            </div>
          </dl>
        </Panel>

        <Panel
          title={t("Seat allocation", "توزيع المقاعد")}
          action={
            <Link className="text-link" href={sectionHref("/team")}>
              {t("Manage members", "إدارة الأعضاء")}
            </Link>
          }
        >
          <div className="seat-summary">
            <Users size={24} />
            <strong>
              {ent ? formatNumber(ent.seatsAssigned, locale) : "—"}
              <span> / {ent ? formatNumber(ent.seatLimit, locale) : "—"}</span>
            </strong>
            <p>
              {ent
                ? t(
                    `${formatNumber(ent.seatsAvailable, locale)} of ${formatNumber(ent.seatLimit, locale)} seats available`,
                    `${formatNumber(ent.seatsAvailable, locale)} من أصل ${formatNumber(ent.seatLimit, locale)} مقاعد متاحة`,
                  )
                : t("Seat data unavailable", "بيانات المقاعد غير متاحة")}
            </p>
          </div>
          <div
            className="seat-track"
            role="progressbar"
            aria-valuenow={seatPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={t("Seat utilization", "نسبة استخدام المقاعد")}
          >
            <div
              className={`seat-track-fill${seatPct >= 100 ? " is-full" : seatPct >= 80 ? " is-warn" : ""}`}
              style={{ width: `${seatPct}%` }}
            />
          </div>
          <dl className="detail-list">
            <div>
              <dt>{t("Active members", "الأعضاء النشطون")}</dt>
              <dd>
                {org && typeof org.memberCount === "number"
                  ? formatNumber(org.memberCount, locale)
                  : "—"}
              </dd>
            </div>
            <div>
              <dt>{t("Pending invitations", "الدعوات المعلقة")}</dt>
              <dd>
                {org && typeof org.pendingInvitationCount === "number"
                  ? formatNumber(org.pendingInvitationCount, locale)
                  : "—"}
              </dd>
            </div>
          </dl>
        </Panel>
      </div>

      {/* Live Team Plan Checkout Panel */}
      <Panel
        title={t("HIRZEXA Flow Team Plan", "خطة فريق هيرزيكسا فلو")}
        description={t(
          "Centralized seats, shared dictionary & styles, team analytics, and Polar invoicing.",
          "مقاعد مركزية، قاموس وأساليب مشتركة، تحليلات الفريق، وفواتير رسمية عبر Polar.",
        )}
        action={
          <div className="interval-toggle" role="group" aria-label={t("Billing interval", "فترة الفوترة")}>
            <button
              type="button"
              aria-pressed={interval === "annual"}
              onClick={() => setInterval("annual")}
            >
              {t("Annual", "سنوي")}
              {teamPlan?.annualSavingsPercent
                ? ` (-${teamPlan.annualSavingsPercent}%)`
                : ""}
            </button>
            <button
              type="button"
              aria-pressed={interval === "monthly"}
              onClick={() => setInterval("monthly")}
            >
              {t("Monthly", "شهري")}
            </button>
          </div>
        }
      >
        {catalogLoading ? (
          <DataState state="loading" />
        ) : !teamPlan ? (
          <DataState
            state="unavailable"
            title={t("Pricing catalog unavailable", "كتالوج الأسعار غير متاح مؤقتًا")}
            description={t(
              "Could not load live Team Plan pricing right now. Try refreshing in a moment.",
              "تعذّر تحميل أسعار خطة الفريق حاليًا. جرّب التحديث بعد قليل.",
            )}
          />
        ) : (
          <div className="billing-plan-box">
            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "space-between",
                gap: 20,
                flexWrap: "wrap",
              }}
            >
              <div>
                <div className="billing-price-line">
                  <strong>
                    {formatCurrencyAmount(unitPrice, currency, locale)}
                  </strong>
                  <span>
                    {t("per seat / month", "لكل مقعد / شهريًا")}
                    {interval === "annual"
                      ? ` (${t("billed annually", "تُفوتر سنويًا")})`
                      : ""}
                  </span>
                </div>
                <p style={{ marginTop: 6, color: "var(--muted)", fontSize: "0.78rem" }}>
                  {t(
                    `Currency (${currency}) is automatically localized based on your region.`,
                    `تم تحديد العملة (${currency}) تلقائيًا بناءً على منطقتك الجغرافية.`,
                  )}
                </p>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
                <div>
                  <span
                    style={{
                      display: "block",
                      fontSize: "0.75rem",
                      color: "var(--muted)",
                      marginBottom: 4,
                    }}
                  >
                    {t("Team seats", "عدد المقاعد")}
                  </span>
                  <div className="seat-stepper">
                    <button
                      type="button"
                      aria-label={t("Decrease seats", "تقليل المقاعد")}
                      disabled={seats <= minSeats}
                      onClick={() => setSeats(Math.max(minSeats, seats - 1))}
                    >
                      <Minus size={14} />
                    </button>
                    <input
                      type="number"
                      min={minSeats}
                      max={500}
                      value={seats}
                      onChange={(e) => {
                        const v = Number.parseInt(e.target.value, 10);
                        if (Number.isFinite(v)) {
                          setSeats(Math.max(minSeats, Math.min(500, v)));
                        }
                      }}
                      aria-label={t("Number of seats", "عدد المقاعد")}
                    />
                    <button
                      type="button"
                      aria-label={t("Increase seats", "زيادة المقاعد")}
                      disabled={seats >= 500}
                      onClick={() => setSeats(Math.min(500, seats + 1))}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                <div>
                  <span
                    style={{
                      display: "block",
                      fontSize: "0.75rem",
                      color: "var(--muted)",
                      marginBottom: 4,
                    }}
                  >
                    {interval === "annual"
                      ? t("Estimated annual total", "الإجمالي السنوي التقديري")
                      : t("Estimated monthly total", "الإجمالي الشهري التقديري")}
                  </span>
                  <strong style={{ fontSize: "1.15rem", fontVariantNumeric: "tabular-nums" }}>
                    {formatCurrencyAmount(totalCharge, currency, locale)}
                  </strong>
                </div>
              </div>
            </div>

            {teamPlan.highlights.length > 0 ? (
              <ul className="billing-highlights">
                {teamPlan.highlights.map((item) => (
                  <li key={item}>
                    <Check size={15} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : null}

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 14,
                flexWrap: "wrap",
                paddingTop: 14,
                borderTop: "1px solid var(--line)",
              }}
            >
              <p style={{ fontSize: "0.78rem", color: "var(--muted)" }}>
                {t(
                  `Secured by Polar · ${catalog?.refundPolicyDays ?? 14}-day refund policy.`,
                  `الدفع مؤمّن عبر Polar · سياسة استرداد خلال ${catalog?.refundPolicyDays ?? 14} يومًا.`,
                )}{" "}
                <a
                  href={catalog?.termsUrl || "https://hirzexa.com/terms#billing"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link"
                >
                  {t("Billing terms", "شروط الفوترة")}
                </a>
              </p>
              <div className="actions">
                {ent?.hasActiveSubscription ? (
                  <Button
                    primary
                    disabled={busyAction !== null}
                    onClick={handleOpenPortal}
                  >
                    <ExternalLink size={15} />
                    {t("Change seats or plan in Polar", "تعديل المقاعد أو الخطة عبر Polar")}
                  </Button>
                ) : (
                  <Button
                    primary
                    disabled={
                      !integration.connected ||
                      !catalog?.billingEnabled ||
                      busyAction !== null
                    }
                    onClick={handleCheckout}
                  >
                    <Sparkles size={15} />
                    {busyAction === "checkout"
                      ? t("Redirecting to Polar…", "جارٍ التوجيه إلى Polar…")
                      : t("Subscribe with Polar", "الاشتراك عبر Polar")}
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </Panel>

      <Panel
        title={t("Invoices & billing receipts", "الفواتير وإيصالات الدفع")}
        description={t(
          "Download official tax-compliant PDF receipts and update payment methods in the Polar Customer Portal.",
          "حمّل فواتير PDF الرسمية الضريبية وحدّث وسائل الدفع عبر بوابة عملاء Polar.",
        )}
      >
        <div
          style={{
            padding: "20px 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <ReceiptText size={20} style={{ color: "var(--muted)" }} />
            <div>
              <strong style={{ display: "block", fontSize: "0.9rem" }}>
                {ent?.hasActiveSubscription
                  ? t("Polar Customer Portal is active", "بوابة عملاء Polar جاهزة")
                  : t("No invoices generated yet", "لا توجد فواتير صادرة بعد")}
              </strong>
              <p style={{ fontSize: "0.78rem", color: "var(--muted)", marginTop: 3 }}>
                {ent?.hasActiveSubscription
                  ? t(
                      "Access all historical PDF invoices, VAT details, and card updates directly in Polar.",
                      "اطّلع على جميع فواتير PDF السابقة وبيانات الضريبة وتحديث البطاقة مباشرة عبر Polar.",
                    )
                  : t(
                      "Invoices will become downloadable here as soon as your first Team Plan payment completes.",
                      "ستتوفر الفواتير للتحميل هنا فور إتمام أول دفعة لخطة الفريق.",
                    )}
              </p>
            </div>
          </div>
          <Button
            disabled={!ent?.hasActiveSubscription || busyAction !== null}
            onClick={handleOpenPortal}
          >
            <ExternalLink size={15} />
            {t("Open Polar Billing Portal", "فتح بوابة فواتير Polar")}
          </Button>
        </div>
      </Panel>
    </>
  );
}
