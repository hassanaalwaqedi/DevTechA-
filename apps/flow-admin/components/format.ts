import type { Locale } from "./context";

export type BadgeVariant = "default" | "success" | "warning" | "danger";

export function formatNumber(n: number, locale: Locale): string {
  return new Intl.NumberFormat(locale).format(Math.round(n));
}

export function formatDecimal(n: number, locale: Locale, digits = 1): string {
  return new Intl.NumberFormat(locale, {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  }).format(n);
}

export function formatDurationMinutes(
  minutes: number,
  locale: Locale,
  t: (en: string, ar: string) => string,
): string {
  const total = Math.max(0, Math.round(minutes));
  if (total === 0) return t("0 min", "0 د");
  if (total < 60) {
    return t(
      `${formatNumber(total, locale)} min`,
      `${formatNumber(total, locale)} د`,
    );
  }
  const hrs = Math.floor(total / 60);
  const mins = total % 60;
  if (mins === 0) {
    return t(
      `${formatNumber(hrs, locale)}h`,
      `${formatNumber(hrs, locale)} س`,
    );
  }
  return t(
    `${formatNumber(hrs, locale)}h ${formatNumber(mins, locale)}m`,
    `${formatNumber(hrs, locale)} س ${formatNumber(mins, locale)} د`,
  );
}

export function formatShortDate(
  iso: string | null | undefined,
  locale: Locale,
): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(
      new Date(iso),
    );
  } catch {
    return iso;
  }
}

export function formatDateTime(
  iso: string | null | undefined,
  locale: Locale,
): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function formatCurrencyAmount(
  amount: number,
  currency: string,
  locale: Locale,
): string {
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currency || "USD",
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency || "USD"} ${amount.toFixed(2)}`;
  }
}

export function formatPlanDisplay(
  planCode: string | null | undefined,
  accessState: string | null | undefined,
  trialEndsAt: string | null | undefined,
  locale: Locale,
  t: (en: string, ar: string) => string,
): {
  planName: string;
  stateLabel: string;
  variant: BadgeVariant;
  detail: string | null;
} {
  const code = (planCode || "").toLowerCase();
  const state = (accessState || "").toLowerCase();

  const planName =
    code === "team"
      ? t("Team Plan", "خطة الفريق")
      : code === "team_trial"
        ? t("Team Trial", "تجربة الفريق")
        : code === "enterprise"
          ? t("Enterprise", "المؤسسات")
          : planCode || t("Workspace Plan", "خطة مساحة العمل");

  let stateLabel = t("Active", "نشط");
  let variant: BadgeVariant = "success";
  let detail: string | null = null;

  if (state === "paid_active") {
    stateLabel = t("Active", "نشط");
    variant = "success";
  } else if (state === "trial") {
    stateLabel = t("Trial active", "تجربة نشطة");
    variant = "warning";
    if (trialEndsAt) {
      const msLeft = new Date(trialEndsAt).getTime() - Date.now();
      const daysLeft = Math.max(0, Math.ceil(msLeft / (1000 * 60 * 60 * 24)));
      detail = t(
        daysLeft === 1 ? "1 day remaining" : `${formatNumber(daysLeft, locale)} days remaining`,
        daysLeft === 1 ? "يوم واحد متبقٍ" : `${formatNumber(daysLeft, locale)} أيام متبقية`,
      );
    }
  } else if (state === "grace_period") {
    stateLabel = t("Grace period", "فترة سماح");
    variant = "warning";
  } else if (state === "expired") {
    stateLabel = t("Expired", "منتهية");
    variant = "danger";
    detail = t("Upgrade to restore team access", "قم بالترقية لاستعادة مزايا الفريق");
  } else if (state === "suspended") {
    stateLabel = t("Suspended", "موقوفة");
    variant = "danger";
  } else if (state) {
    stateLabel = state.replace(/_/g, " ");
    variant = "default";
  }

  return { planName, stateLabel, variant, detail };
}

export function computeDateRange(
  preset: "7d" | "30d" | "90d" | "all" | "custom",
  customFrom?: string,
  customTo?: string,
): { fromUtc?: string; toUtc?: string } {
  const now = new Date();
  if (preset === "all") {
    return {
      fromUtc: "2024-01-01T00:00:00Z",
      toUtc: now.toISOString(),
    };
  }
  if (preset === "custom") {
    const out: { fromUtc?: string; toUtc?: string } = {};
    if (customFrom) {
      const d = new Date(`${customFrom}T00:00:00Z`);
      if (!Number.isNaN(d.getTime())) out.fromUtc = d.toISOString();
    }
    if (customTo) {
      const d = new Date(`${customTo}T23:59:59Z`);
      if (!Number.isNaN(d.getTime())) out.toUtc = d.toISOString();
    }
    return out;
  }
  const days = preset === "7d" ? 7 : preset === "90d" ? 90 : 30;
  const from = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  return { fromUtc: from.toISOString(), toUtc: now.toISOString() };
}

export function getInitials(name?: string | null, email?: string | null): string {
  const src = (name || email || "?").trim();
  if (!src) return "?";
  const parts = src.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return src.slice(0, 2).toUpperCase();
}

export function formatRoleBadge(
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
