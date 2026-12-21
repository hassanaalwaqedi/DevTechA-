"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import {
  AlertCircle,
  ChevronDown,
  CircleOff,
  Inbox,
  LockKeyhole,
  X,
  type LucideIcon,
} from "lucide-react";
import { usePortal } from "./context";

export function Button({
  children,
  onClick,
  disabled,
  primary = false,
  danger = false,
  small = false,
  title,
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  primary?: boolean;
  danger?: boolean;
  small?: boolean;
  title?: string;
  type?: "button" | "submit";
}) {
  const classes = [
    "button",
    primary ? "primary" : "",
    danger ? "danger" : "",
    small ? "small" : "",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <button
      type={type}
      className={classes}
      onClick={onClick}
      disabled={disabled}
      title={title}
    >
      {children}
    </button>
  );
}
export function UnavailableButton({ children }: { children: ReactNode }) {
  const { t } = usePortal();
  return (
    <Button
      disabled
      title={t(
        "Available after your Flow organization is connected.",
        "متاح بعد ربط مؤسسة فلو.",
      )}
    >
      {children}
    </Button>
  );
}
export function PageHeading({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <header className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {actions ? <div className="actions">{actions}</div> : null}
    </header>
  );
}
export function Panel({
  title,
  description,
  action,
  children,
  className = "",
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`panel ${className}`}>
      {title ? (
        <div className="panel-heading">
          <div>
            <h2>{title}</h2>
            {description ? <p>{description}</p> : null}
          </div>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}
export function Badge({
  children,
  variant = "default",
}: {
  children: ReactNode;
  variant?: "default" | "success" | "warning" | "danger";
}) {
  const cls = variant === "default" ? "badge" : `badge is-${variant}`;
  return <span className={cls}>{children}</span>;
}

export function SwitchToggle({
  checked,
  onChange,
  disabled = false,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      className={`switch-toggle${checked ? " is-on" : ""}`}
      onClick={() => onChange(!checked)}
    >
      <span className="switch-thumb" />
    </button>
  );
}
export function Metric({
  label,
  icon: Icon,
  value,
  hint,
}: {
  label: string;
  icon: LucideIcon;
  value?: string | number | null;
  hint?: string;
}) {
  const { t } = usePortal();
  const hasValue = value !== undefined && value !== null && value !== "";
  return (
    <div className="metric">
      <div className="metric-label">
        <span>{label}</span>
        <Icon size={17} aria-hidden="true" />
      </div>
      <strong aria-label={hasValue ? String(value) : t("Unavailable", "غير متاح")}>
        {hasValue ? value : "—"}
      </strong>
      <small>
        {hint ||
          (hasValue
            ? t("Live organization total", "إجمالي المؤسسة الحالي")
            : t("Sign in to view live totals", "سجّل الدخول لعرض الإجماليات"))}
      </small>
    </div>
  );
}
export type ViewState =
  | "unavailable"
  | "empty"
  | "error"
  | "unauthorized"
  | "loading";
export function DataState({
  state = "unavailable",
  title,
  description,
  compact = false,
  retry,
}: {
  state?: ViewState;
  title?: string;
  description?: string;
  compact?: boolean;
  retry?: () => void;
}) {
  const { t } = usePortal();
  if (state === "loading")
    return (
      <div className="loading-state" role="status" aria-busy="true">
        <span className="sr-only">
          {t("Loading workspace", "جارٍ تحميل مساحة العمل")}
        </span>
        <div className="skeleton wide" />
        <div className="skeleton" />
        <div className="skeleton short" />
      </div>
    );
  const Icon =
    state === "error"
      ? AlertCircle
      : state === "unauthorized"
        ? LockKeyhole
        : state === "empty"
          ? Inbox
          : CircleOff;
  const labels = {
    unavailable: [
      t("Organization not connected", "المؤسسة غير متصلة"),
      t(
        "Your organization’s data will appear here when Flow is connected.",
        "ستظهر بيانات مؤسستك هنا بعد ربط فلو.",
      ),
    ],
    empty: [
      t("Nothing here yet", "لا توجد بيانات بعد"),
      t(
        "No results match the selected filters.",
        "لا توجد نتائج مطابقة لعوامل التصفية.",
      ),
    ],
    error: [
      t("Unable to load this section", "تعذّر تحميل هذا القسم"),
      t(
        "Please try again. Your changes have not been submitted.",
        "يرجى المحاولة مجددًا. لم يتم إرسال تغييراتك.",
      ),
    ],
    unauthorized: [
      t("Access restricted", "الوصول مقيّد"),
      t(
        "A verified Flow membership with the appropriate permissions is required.",
        "يلزم توفر عضوية فلو موثقة بالصلاحيات المناسبة.",
      ),
    ],
  };
  return (
    <div
      className={`data-state${compact ? " compact" : ""}`}
      role={state === "error" ? "alert" : "status"}
    >
      <span className="state-icon">
        <Icon size={22} />
      </span>
      <h3>{title || labels[state][0]}</h3>
      <p>{description || labels[state][1]}</p>
      {retry ? (
        <Button onClick={retry}>{t("Try again", "حاول مجددًا")}</Button>
      ) : null}
    </div>
  );
}
export function Select({
  label,
  value,
  onChange,
  options,
  disabled = false,
}: {
  label: string;
  value: string;
  onChange?: (value: string) => void;
  options: { value: string; label: string }[];
  disabled?: boolean;
}) {
  return (
    <label className="filter">
      <span>{label}</span>
      <span className="select-wrap">
        <select
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          disabled={disabled}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown size={14} aria-hidden="true" />
      </span>
    </label>
  );
}
export function Tabs({
  items,
  value,
  onChange,
  label,
}: {
  items: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  const id = useId();
  return (
    <div className="tabs" role="tablist" aria-label={label}>
      {items.map((item, i) => (
        <button
          key={item.value}
          id={`${id}-${item.value}`}
          role="tab"
          aria-controls="portal-tab-panel"
          aria-selected={value === item.value}
          tabIndex={value === item.value ? 0 : -1}
          onClick={() => onChange(item.value)}
          onKeyDown={(e) => {
            if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key))
              return;
            e.preventDefault();
            const rtl =
              e.currentTarget.closest('[dir="rtl"]') !== null ||
              document.documentElement.dir === "rtl";
            const step = (e.key === "ArrowRight" ? 1 : -1) * (rtl ? -1 : 1);
            const index =
              e.key === "Home"
                ? 0
                : e.key === "End"
                  ? items.length - 1
                  : (i + step + items.length) % items.length;
            onChange(items[index].value);
            document.getElementById(`${id}-${items[index].value}`)?.focus();
          }}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const { t } = usePortal();
  useEffect(() => {
    const node = dialog.current;
    const previous = document.activeElement as HTMLElement | null;
    node?.showModal();
    return () => {
      node?.close();
      previous?.focus();
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      className="modal"
      aria-labelledby={id}
      onKeyDown={(e) => {
        if (e.key !== "Tab") return;
        const nodes = Array.from(e.currentTarget.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        )).filter(node => node.getClientRects().length > 0);
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const r = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            onClose();
        }
      }}
    >
      <div className="modal-heading">
        <h2 id={id}>{title}</h2>
        <button
          className="icon-button"
          onClick={onClose}
          aria-label={t("Close", "إغلاق")}
        >
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function EmptyTable({
  columns,
  title,
  description,
}: {
  columns: string[];
  title?: string;
  description?: string;
}) {
  const { t } = usePortal();
  return (
    <div
      className="table-scroll"
      tabIndex={0}
      role="region"
      aria-label={title || t("Organization records", "سجلات المؤسسة")}
    >
      <table>
        <thead>
          <tr>
            {columns.map((c) => (
              <th scope="col" key={c}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td colSpan={columns.length}>
              <DataState title={title} description={description} />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
