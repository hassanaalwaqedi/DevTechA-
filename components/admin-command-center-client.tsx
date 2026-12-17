"use client";

import Link from "next/link";
import { Award, BriefcaseBusiness, ShieldCheck, Users } from "lucide-react";
import {
  EmptyState,
  MetricCard,
  PageHeader,
  StatusBadge,
} from "@/components/admin-ui/primitives";

interface OverviewKpis {
  openRoles: number;
  totalRoles: number;
  candidatesInReview: number;
  totalApplications: number;
  certificatesIssued: number;
  certificatesValid: number;
  certificatesThisMonth: number;
  teamActive: number;
  teamInvited: number;
}

interface ApplicationItem {
  id: string;
  name: string;
  jobTitle: string;
  status: string;
  country: string;
  createdAt: string;
}

interface CertificateItem {
  id: string;
  certificateNumber: string;
  internName: string;
  department: string | null;
  status: "valid" | "revoked";
  issueDate: string;
}

interface ActivityItem {
  id: string;
  module: string;
  action: string;
  summary: string;
  createdAt: string;
}

interface OverviewPermissions {
  recruitment: boolean;
  jobs: boolean;
  jobsCreate: boolean;
  certificates: boolean;
  certificatesCreate: boolean;
  team: boolean;
  audit: boolean;
}

export function AdminCommandCenterClient({
  actorName,
  kpis,
  recentApplications,
  recentCertificates,
  recentActivity,
  permissions,
}: {
  actorName: string;
  kpis: OverviewKpis;
  recentApplications: ApplicationItem[];
  recentCertificates: CertificateItem[];
  recentActivity: ActivityItem[];
  permissions: OverviewPermissions;
}) {
  return (
    <>
      <PageHeader
        eyebrow={`HIRZEXA · ${actorName}`}
        title="Overview"
        description="HIRZEXA operations, hiring, certificates, and team."
        actions={
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {permissions.certificatesCreate ? (
              <Link href="/admin/certificates" className="hz-btn hz-btn-primary">
                <Award size={14} /> Issue Certificate
              </Link>
            ) : null}
            {permissions.jobsCreate ? (
              <Link href="/admin/jobs" className="hz-btn hz-btn-secondary">
                <BriefcaseBusiness size={14} /> Post Job
              </Link>
            ) : null}
          </div>
        }
      />

      {/* KPI Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 14,
          marginBottom: 22,
        }}
      >
        {permissions.jobs ? (
          <MetricCard
            label="Open Roles"
            value={kpis.openRoles}
            sublabel={`${kpis.totalRoles} total published`}
            icon={<BriefcaseBusiness size={15} />}
            tone="neutral"
          />
        ) : null}
        {permissions.recruitment ? (
          <MetricCard
            label="Candidates in Review"
            value={kpis.candidatesInReview}
            sublabel={`${kpis.totalApplications} total applications`}
            icon={<Users size={15} />}
            tone="blue"
          />
        ) : null}
        {permissions.certificates ? (
          <MetricCard
            label="Certificates Issued"
            value={kpis.certificatesIssued}
            sublabel={`${kpis.certificatesValid} valid · ${kpis.certificatesThisMonth} this month`}
            icon={<Award size={15} />}
            tone="emerald"
          />
        ) : null}
        {permissions.team ? (
          <MetricCard
            label="Team"
            value={kpis.teamActive}
            sublabel={`${kpis.teamInvited} pending invites`}
            icon={<ShieldCheck size={15} />}
            tone="neutral"
          />
        ) : null}
      </div>

      {/* Dual Operational Panels */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
          gap: 16,
          marginBottom: 20,
        }}
      >
        {permissions.recruitment ? (
          <section className="hz-card" style={{ padding: 18 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 14,
              }}
            >
              <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>Recent Applications</h2>
              <Link
                href="/admin/applications"
                style={{ fontSize: 12.5, opacity: 0.75, textDecoration: "none" }}
              >
                View all →
              </Link>
            </div>
            {recentApplications.length === 0 ? (
              <EmptyState
                title="No applications yet"
                description="Incoming job and internship candidates appear here."
              />
            ) : (
              <div style={{ display: "grid", gap: 10 }}>
                {recentApplications.map((app) => (
                  <Link
                    key={app.id}
                    href={`/admin/applications?q=${encodeURIComponent(app.id)}`}
                    className="hz-list-row"
                    style={{ textDecoration: "none" }}
                  >
                    <div>
                      <strong style={{ display: "block", fontSize: 13.5 }}>{app.name}</strong>
                      <small style={{ opacity: 0.7 }}>
                        {app.jobTitle} · {app.country}
                      </small>
                    </div>
                    <StatusBadge tone="neutral">{app.status}</StatusBadge>
                  </Link>
                ))}
              </div>
            )}
          </section>
        ) : null}

        {permissions.certificates ? (
          <section className="hz-card" style={{ padding: 18 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 14,
              }}
            >
              <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>Recent Certificates</h2>
              <Link
                href="/admin/certificates"
                style={{ fontSize: 12.5, opacity: 0.75, textDecoration: "none" }}
              >
                Manage →
              </Link>
            </div>
            {recentCertificates.length === 0 ? (
              <EmptyState
                title="No certificates issued"
                description="Use HR & Talent → Certificates to issue a verified credential."
              />
            ) : (
              <div style={{ display: "grid", gap: 10 }}>
                {recentCertificates.map((cert) => (
                  <Link
                    key={cert.id}
                    href="/admin/certificates"
                    className="hz-list-row"
                    style={{ textDecoration: "none" }}
                  >
                    <div>
                      <strong style={{ display: "block", fontSize: 13.5 }}>
                        {cert.internName}
                      </strong>
                      <small style={{ opacity: 0.7, fontFamily: "monospace" }}>
                        {cert.certificateNumber}
                        {cert.department ? ` · ${cert.department}` : ""}
                      </small>
                    </div>
                    <StatusBadge tone={cert.status === "valid" ? "emerald" : "rose"}>
                      {cert.status === "valid" ? "Valid" : "Revoked"}
                    </StatusBadge>
                  </Link>
                ))}
              </div>
            )}
          </section>
        ) : null}
      </div>

      {/* Compact Recent Activity */}
      {permissions.audit && recentActivity.length > 0 ? (
        <section className="hz-card" style={{ padding: 18 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>Recent Activity</h2>
            <Link href="/admin/audit" style={{ fontSize: 12.5, opacity: 0.75, textDecoration: "none" }}>
              Audit log →
            </Link>
          </div>
          <div style={{ display: "grid", gap: 8 }}>
            {recentActivity.map((item) => (
              <div
                key={item.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                  fontSize: 12.5,
                  paddingBottom: 8,
                  borderBottom: "1px solid var(--hz-border-subtle, #e5e5e522)",
                }}
              >
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  <strong>{item.module}</strong> · {item.summary}
                </span>
                <span style={{ opacity: 0.6, whiteSpace: "nowrap", fontSize: 11.5 }}>
                  {item.createdAt.slice(0, 16).replace("T", " ")}
                </span>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
