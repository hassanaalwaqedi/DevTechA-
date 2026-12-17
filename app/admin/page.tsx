import { AdminCommandCenterClient } from "@/components/admin-command-center-client";
import { AdminShell } from "@/components/admin-shell";
import { requirePermission } from "@/lib/auth";
import { listCertificates } from "@/lib/certificates/service";
import { getAdminJobs, getApplications } from "@/lib/db";
import { listAuditLogs } from "@/lib/intelligence/audit";
import { listEmployees } from "@/lib/intelligence/employees";
import { listInternshipOffers } from "@/lib/offers/service";
import { hasPermission } from "@/lib/rbac";

export const dynamic = "force-dynamic";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ denied?: string }>;
}) {
  const [{ actor }, resolvedSearch] = await Promise.all([
    requirePermission("dashboard", "view"),
    searchParams,
  ]);

  const canRecruitment = hasPermission(actor, "recruitment", "view");
  const canJobs = hasPermission(actor, "jobs", "view");
  const canCertificates = hasPermission(actor, "certificates", "view");
  const canTeam = hasPermission(actor, "team", "view");
  const canAudit = hasPermission(actor, "audit", "view");

  const [applications, jobs, certData, offerData, employees, auditLogs] = await Promise.all([
    canRecruitment ? getApplications().catch(() => []) : Promise.resolve([]),
    canJobs ? getAdminJobs().catch(() => []) : Promise.resolve([]),
    canCertificates
      ? listCertificates().catch(() => ({
          items: [],
          stats: { totalIssued: 0, validCount: 0, revokedCount: 0, issuedThisMonth: 0 },
        }))
      : Promise.resolve({
          items: [],
          stats: { totalIssued: 0, validCount: 0, revokedCount: 0, issuedThisMonth: 0 },
        }),
    canCertificates || canRecruitment
      ? listInternshipOffers().catch(() => ({
          items: [],
          stats: {
            totalOffers: 0,
            awaitingSignature: 0,
            signedCount: 0,
            universityStudentsCount: 0,
          },
        }))
      : Promise.resolve({
          items: [],
          stats: {
            totalOffers: 0,
            awaitingSignature: 0,
            signedCount: 0,
            universityStudentsCount: 0,
          },
        }),
    canTeam ? listEmployees().catch(() => []) : Promise.resolve([]),
    canAudit ? listAuditLogs({ limit: 6 }).catch(() => []) : Promise.resolve([]),
  ]);

  const recentApplications = applications.slice(0, 5).map((app) => ({
    id: app.id,
    name: app.name,
    jobTitle: app.jobTitle,
    status: app.status,
    country: app.country,
    createdAt: app.createdAt,
  }));

  const recentCertificates = certData.items.slice(0, 5).map((cert) => ({
    id: cert.id,
    certificateNumber: cert.certificateNumber,
    internName: cert.internNameSnapshot,
    department: cert.departmentSnapshot,
    status: cert.status,
    issueDate: cert.issueDate,
  }));

  const recentOffers = offerData.items.slice(0, 5).map((o) => ({
    id: o.id,
    offerNumber: o.offerNumber,
    internName: o.internFullName,
    positionTitle: o.positionTitle,
    compensationType: o.compensationType,
    status: o.status,
  }));

  const recentActivity = auditLogs.slice(0, 6).map((entry) => ({
    id: entry.id,
    module: entry.module,
    action: entry.action,
    summary: entry.summary,
    createdAt: entry.createdAt,
  }));

  const deniedParam = resolvedSearch.denied?.trim();
  const deniedModuleLabel =
    deniedParam && deniedParam !== "1" ? deniedParam.replace(/[^a-z0-9_-]/gi, "") : null;

  return (
    <AdminShell active="overview">
      {deniedParam ? (
        <div
          className="hz-alert-error"
          role="alert"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: 16,
          }}
        >
          <span>
            <strong>Access Denied:</strong> Your role ({actor.roleLabel}, {actor.scope} scope) does
            not have permission to access{" "}
            {deniedModuleLabel ? `the "${deniedModuleLabel}" module` : "that workspace"}. This
            attempt was logged.
          </span>
        </div>
      ) : null}

      <AdminCommandCenterClient
        actorName={actor.fullName}
        kpis={{
          openRoles: jobs.filter((j) => j.status === "open").length,
          totalRoles: jobs.length,
          candidatesInReview: applications.filter((a) =>
            ["new", "reviewing", "shortlisted", "interview"].includes(a.status)
          ).length,
          totalApplications: applications.length,
          interviewsScheduled: applications.filter((a) => a.status === "interview").length,
          offersTotal: offerData.stats.totalOffers,
          offersAwaitingSignature: offerData.stats.awaitingSignature,
          offersSigned: offerData.stats.signedCount,
          certificatesIssued: certData.stats.totalIssued,
          certificatesValid: certData.stats.validCount,
          certificatesThisMonth: certData.stats.issuedThisMonth,
          teamActive: employees.filter((e) => e.status === "active").length,
          teamInvited: employees.filter((e) => e.status === "invited").length,
        }}
        recentApplications={recentApplications}
        recentOffers={recentOffers}
        recentCertificates={recentCertificates}
        recentActivity={recentActivity}
        permissions={{
          recruitment: canRecruitment,
          jobs: canJobs,
          jobsCreate: hasPermission(actor, "jobs", "create"),
          offers: canCertificates || canRecruitment,
          offersCreate: hasPermission(actor, "certificates", "create"),
          certificates: canCertificates,
          certificatesCreate: hasPermission(actor, "certificates", "create"),
          team: canTeam,
          audit: canAudit,
        }}
      />
    </AdminShell>
  );
}
