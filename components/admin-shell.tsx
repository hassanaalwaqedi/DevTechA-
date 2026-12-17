import { requireAdmin } from "@/lib/auth";
import { listAuditLogs } from "@/lib/intelligence/audit";
import { hasPermission } from "@/lib/rbac";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import {
  AdminShellChrome,
  type ShellNavGroup,
  type ShellNotification,
} from "@/components/admin-shell-chrome";

export async function AdminShell({
  children,
  active,
}: {
  children: React.ReactNode;
  active: string;
}) {
  const { actor } = await requireAdmin();

  const overview: ShellNavGroup["items"] = [];
  if (hasPermission(actor, "dashboard", "view")) {
    overview.push({
      id: "overview",
      label: "Overview",
      href: "/admin",
      icon: "overview",
    });
  }

  const hrTalent: ShellNavGroup["items"] = [];
  if (hasPermission(actor, "recruitment", "view")) {
    hrTalent.push({
      id: "applications",
      label: "Recruitment",
      href: "/admin/applications",
      icon: "applications",
    });
  }
  if (hasPermission(actor, "interviews", "view")) {
    hrTalent.push({
      id: "interviews",
      label: "Interviews",
      href: "/admin/interviews",
      icon: "interviews",
    });
  }
  if (hasPermission(actor, "certificates", "view") || hasPermission(actor, "recruitment", "view")) {
    hrTalent.push({
      id: "offers",
      label: "Offers & Agreements",
      href: "/admin/offers",
      icon: "offers",
    });
  }
  if (hasPermission(actor, "jobs", "view")) {
    hrTalent.push({ id: "jobs", label: "Jobs", href: "/admin/jobs", icon: "jobs" });
  }
  if (hasPermission(actor, "certificates", "view")) {
    hrTalent.push({
      id: "certificates",
      label: "Certificates",
      href: "/admin/certificates",
      icon: "certificates",
    });
  }

  const operations: ShellNavGroup["items"] = [];
  if (hasPermission(actor, "team", "view")) {
    operations.push({
      id: "team",
      label: "Team & RBAC",
      href: "/admin/team",
      icon: "team",
    });
  }
  if (hasPermission(actor, "audit", "view")) {
    operations.push({
      id: "audit",
      label: "Audit Logs",
      href: "/admin/audit",
      icon: "audit",
    });
  }
  if (hasPermission(actor, "settings", "view")) {
    operations.push({
      id: "settings",
      label: "Settings",
      href: "/admin/settings",
      icon: "settings",
    });
  }

  const navGroups: ShellNavGroup[] = [
    ...(overview.length > 0 ? [{ label: "Overview", items: overview }] : []),
    ...(hrTalent.length > 0 ? [{ label: "HR & Talent", items: hrTalent }] : []),
    ...(operations.length > 0 ? [{ label: "Operations", items: operations }] : []),
  ];

  // Lightweight operational activity for the top-bar notification popover
  const recentAudit = hasPermission(actor, "audit", "view")
    ? await listAuditLogs({ limit: 8 }).catch(() => [])
    : [];
  const notifications: ShellNotification[] = recentAudit.map((evt) => ({
    id: evt.id,
    title: `${evt.module} · ${evt.action}`,
    summary: evt.summary,
    href:
      evt.module === "certificates"
        ? "/admin/certificates"
        : evt.module === "offers"
        ? "/admin/offers"
        : "/admin/audit",
    severity: evt.outcome === "denied" || evt.outcome === "error" ? "attention" : "info",
    module: evt.module,
    createdAt: evt.createdAt,
  }));

  const envStatus = isSupabaseConfigured()
    ? process.env.NODE_ENV === "production"
      ? "Production"
      : "Supabase Live"
    : "Local Mode";

  return (
    <AdminShellChrome
      active={active}
      navGroups={navGroups}
      notifications={notifications}
      canUseAgent={false}
      canViewCrm={false}
      canViewAudit={hasPermission(actor, "audit", "view")}
      canViewSettings={hasPermission(actor, "settings", "view")}
      canManageTeam={hasPermission(actor, "team", "manage")}
      searchPlaceholder="Search candidates, jobs, certificates, team…"
      agentTools={[]}
      envStatus={envStatus}
      actor={{
        fullName: actor.fullName,
        email: actor.email,
        roleLabel: actor.roleLabel,
        scope: actor.scope,
        mfaEnrolled: actor.mfaEnrolled,
      }}
    >
      {children}
    </AdminShellChrome>
  );
}
