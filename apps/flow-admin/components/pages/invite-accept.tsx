"use client";

import Link from "next/link";
import { CheckCircle2, LockKeyhole, MailCheck, ShieldCheck } from "lucide-react";
import { resolveInvitationAcceptanceGate } from "@/lib/integration/adapter";
import { usePortal } from "../context";
import {
  Badge,
  DataState,
  PageHeading,
  Panel,
  UnavailableButton,
} from "../ui";

export function InviteAcceptPage() {
  const { t, integration } = usePortal();

  // Fail closed until the approved authentication and invitation contracts are connected.
  // Never auto-accept on page load and never transport auth tokens in URL query parameters.
  const gate = resolveInvitationAcceptanceGate({
    connected: integration.connected,
    identity: integration.identity,
    preview: null,
  });

  const requirements = [
    {
      id: "auth",
      icon: LockKeyhole,
      title: t("Flow account authentication", "مصادقة حساب فلو"),
      description: t(
        "Sign in with a verified HIRZEXA Flow account. Corporate dashboard accounts cannot accept customer workspace invitations.",
        "سجّل الدخول بحساب هيرزيكسا فلو موثق. حسابات لوحة الشركة لا تمنح قبول دعوات مساحات عمل العملاء.",
      ),
      status: integration.identity
        ? t("Verified", "تم التحقق")
        : t("Required", "مطلوب"),
    },
    {
      id: "identity",
      icon: MailCheck,
      title: t("Verified recipient email match", "تطابق البريد الموثق للمستلم"),
      description: t(
        "Your verified email address must match the invited recipient before membership can be granted.",
        "يجب أن يتطابق بريدك الإلكتروني الموثق مع البريد المدعو قبل منح العضوية.",
      ),
      status:
        integration.identity?.emailVerified && gate === "ready_to_accept"
          ? t("Matched", "متطابق")
          : t("Pending verification", "بانتظار التحقق"),
    },
    {
      id: "confirm",
      icon: ShieldCheck,
      title: t("Explicit organization confirmation", "تأكيد الانضمام الصريح"),
      description: t(
        "Invitations are one-time, time-limited, and never accepted automatically on page load.",
        "الدعوات صالحة لمرة واحدة ومحددة المدة، ولا تُقبل تلقائيًا عند فتح الصفحة.",
      ),
      status:
        gate === "ready_to_accept"
          ? t("Ready", "جاهز")
          : t("Awaiting contract", "بانتظار العقد"),
    },
  ];

  return (
    <>
      <PageHeading
        title={t("Accept workspace invitation", "قبول دعوة مساحة العمل")}
        description={t(
          "Verify your HIRZEXA Flow identity before joining an organization.",
          "تحقق من هويتك في هيرزيكسا فلو قبل الانضمام إلى المؤسسة.",
        )}
        actions={
          <Badge>
            {gate === "ready_to_accept"
              ? t("Ready to confirm", "جاهز للتأكيد")
              : t("Verification required", "يلزم التحقق")}
          </Badge>
        }
      />
      <Panel
        title={t("Invitation verification", "التحقق من الدعوة")}
        description={t(
          "Organization membership and invitation validation are enforced exclusively by the Flow backend.",
          "يفرض خادم فلو وحده قواعد عضوية المؤسسة والتحقق من صلاحية الدعوة.",
        )}
      >
        <DataState
          state={gate === "unauthenticated" ? "unauthorized" : "unavailable"}
          title={t(
            "Invitation acceptance is awaiting backend connection",
            "قبول الدعوة بانتظار ربط الخادم",
          )}
          description={t(
            "This secure acceptance route is reserved for the approved Flow authentication and invitation contract. No membership changes have been made.",
            "هذا المسار الآمن مخصص لعقد المصادقة والدعوات المعتمد في فلو. لم يتم إجراء أي تغيير على العضوية.",
          )}
        />
        <ul
          className="invite-checklist"
          aria-label={t(
            "Invitation acceptance requirements",
            "متطلبات قبول الدعوة",
          )}
        >
          {requirements.map(({ id, icon: Icon, title, description, status }) => (
            <li key={id} className="invite-check-item">
              <span className="invite-check-icon" aria-hidden="true">
                <Icon size={18} />
              </span>
              <div className="invite-check-copy">
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
              <Badge>{status}</Badge>
            </li>
          ))}
        </ul>
        <div className="panel-bottom">
          <p>
            <CheckCircle2 size={15} aria-hidden="true" />{" "}
            {t(
              "Flow backend owns invitation issuance, one-time expiry, and email delivery.",
              "يتولى خادم فلو إصدار الدعوات وانتهاء صلاحيتها لمرة واحدة وإرسال البريد الإلكتروني.",
            )}
          </p>
          <div className="actions">
            <Link href="/access" className="button">
              {t("Account access", "الوصول إلى الحساب")}
            </Link>
            <UnavailableButton>
              {t("Accept invitation", "قبول الدعوة")}
            </UnavailableButton>
          </div>
        </div>
      </Panel>
    </>
  );
}
