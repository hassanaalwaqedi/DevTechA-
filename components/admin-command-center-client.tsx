"use client";

import Link from "next/link";
import {
  ArrowRight,
  Award,
  BriefcaseBusiness,
  FileSignature,
  Users,
} from "lucide-react";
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
  interviewsScheduled: number;
  offersTotal: number;
  offersAwaitingSignature: number;
  offersSigned: number;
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

interface OfferItem {
  id: string;
  offerNumber: string;
  internName: string;
  positionTitle: string;
  compensationType: string;
  status: string;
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
  offers: boolean;
  offersCreate: boolean;
  certificates: boolean;
  certificatesCreate: boolean;
  team: boolean;
  audit: boolean;
}

function appTone(status: string): "blue" | "violet" | "emerald" | "amber" | "rose" | "neutral" {
  switch (status) {
    case "accepted":
      return "emerald";
    case "rejected":
      return "rose";
    case "interview":
      return "violet";
    case "shortlisted":
      return "amber";
    case "new":
      return "blue";
    default:
      return "neutral";
  }
}

function offerTone(status: string): "blue" | "emerald" | "amber" | "rose" | "neutral" {
  switch (status) {
    case "signed":
      return "emerald";
    case "viewed":
      return "blue";
    case "sent":
      return "amber";
    case "revoked":
    case "expired":
    case "declined":
      return "rose";
    default:
      return "neutral";
  }
}

export function AdminCommandCenterClient({
  actorName,
  kpis,
  recentApplications,
  recentOffers,
  recentCertificates,
  recentActivity,
  permissions,
}: {
  actorName: string;
  kpis: OverviewKpis;
  recentApplications: ApplicationItem[];
  recentOffers: OfferItem[];
  recentCertificates: CertificateItem[];
  recentActivity: ActivityItem[];
  permissions: OverviewPermissions;
}) {
  return (
    <>
      <PageHeader
        eyebrow={`HIRZEXA Workspace · ${actorName}`}
        title="Overview"
        description="Unified operations across recruitment, internship agreements, verified credentials, and team."
        actions={
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {permissions.offersCreate ? (
              <Link href="/admin/offers?new=1" className="hz-btn hz-btn-primary">
                <FileSignature size={14} /> Send Offer
              </Link>
            ) : null}
            {permissions.certificatesCreate ? (
              <Link href="/admin/certificates" className="hz-btn hz-btn-secondary">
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

      {/* Intern & Candidate Lifecycle Strip */}
      <div className="hz-pipeline-strip" aria-label="Internship Lifecycle Pipeline">
        <Link href="/admin/applications" className="hz-pipeline-step">
          <div className="hz-pipeline-step-meta">
            <small>1 · Applications</small>
            <strong>In Review</strong>
          </div>
          <span className="hz-pipeline-step-count">{kpis.candidatesInReview}</span>
        </Link>
        <Link href="/admin/interviews" className="hz-pipeline-step">
          <div className="hz-pipeline-step-meta">
            <small>2 · Selection</small>
            <strong>Interviews</strong>
          </div>
          <span className="hz-pipeline-step-count">{kpis.interviewsScheduled}</span>
        </Link>
        <Link href="/admin/offers" className="hz-pipeline-step">
          <div className="hz-pipeline-step-meta">
            <small>3 · Onboarding</small>
            <strong>Offers &amp; Terms</strong>
          </div>
          <span className="hz-pipeline-step-count">{kpis.offersSigned}</span>
        </Link>
        <Link href="/admin/certificates" className="hz-pipeline-step">
          <div className="hz-pipeline-step-meta">
            <small>4 · Completion</small>
            <strong>Certificates</strong>
          </div>
          <span className="hz-pipeline-step-count">{kpis.certificatesIssued}</span>
        </Link>
      </div>

      {/* Executive KPI Grid */}
      <div className="hz-kpi-grid">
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
            label="Active Candidates"
            value={kpis.candidatesInReview}
            sublabel={`${kpis.totalApplications} total applications`}
            icon={<Users size={15} />}
            tone="blue"
          />
        ) : null}
        {permissions.offers ? (
          <MetricCard
            label="Offers & Agreements"
            value={kpis.offersTotal}
            sublabel={`${kpis.offersSigned} signed · ${kpis.offersAwaitingSignature} awaiting`}
            icon={<FileSignature size={15} />}
            tone="amber"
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
      </div>

      {/* Clean Hairline Operational Panels */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: 16,
          marginBottom: 18,
        }}
      >
        {permissions.recruitment ? (
          <section className="hz-card" style={{ padding: 18 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 10,
              }}
            >
              <h2 style={{ margin: 0, fontSize: 14.5, fontWeight: 600 }}>Recent Applications</h2>
              <Link
                href="/admin/applications"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  fontSize: 12,
                  color: "var(--hz-text-secondary)",
                  textDecoration: "none",
                }}
              >
                View all <ArrowRight size={12} />
              </Link>
            </div>
            {recentApplications.length === 0 ? (
              <EmptyState
                title="No applications yet"
                description="Incoming job and internship candidates appear here."
              />
            ) : (
              <div className="hz-clean-list">
                {recentApplications.map((app) => (
                  <Link
                    key={app.id}
                    href={`/admin/applications?q=${encodeURIComponent(app.id)}`}
                    className="hz-clean-row"
                  >
                    <div style={{ minWidth: 0 }}>
                      <strong
                        style={{
                          display: "block",
                          fontSize: 13,
                          fontWeight: 600,
                          color: "var(--hz-text-strong)",
                        }}
                      >
                        {app.name}
                      </strong>
                      <small style={{ color: "var(--hz-text-muted)", fontSize: 11.5 }}>
                        {app.jobTitle} · {app.country}
                      </small>
                    </div>
                    <StatusBadge tone={appTone(app.status)} dot>
                      {app.status}
                    </StatusBadge>
                  </Link>
                ))}
              </div>
            )}
          </section>
        ) : null}

        {permissions.offers ? (
          <section className="hz-card" style={{ padding: 18 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 10,
              }}
            >
              <h2 style={{ margin: 0, fontSize: 14.5, fontWeight: 600 }}>
                Offers &amp; Agreements
              </h2>
              <Link
                href="/admin/offers"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  fontSize: 12,
                  color: "var(--hz-text-secondary)",
                  textDecoration: "none",
                }}
              >
                Manage <ArrowRight size={12} />
              </Link>
            </div>
            {recentOffers.length === 0 ? (
              <EmptyState
                title="No offers sent yet"
                description="Send an Internship Acceptance & NDA/IP Agreement from HR & Talent → Offers."
              />
            ) : (
              <div className="hz-clean-list">
                {recentOffers.map((offer) => (
                  <Link key={offer.id} href="/admin/offers" className="hz-clean-row">
                    <div style={{ minWidth: 0 }}>
                      <strong
                        style={{
                          display: "block",
                          fontSize: 13,
                          fontWeight: 600,
                          color: "var(--hz-text-strong)",
                        }}
                      >
                        {offer.internName}
                      </strong>
                      <small style={{ color: "var(--hz-text-muted)", fontSize: 11.5 }}>
                        <span style={{ fontFamily: "monospace" }}>{offer.offerNumber}</span> ·{" "}
                        {offer.positionTitle} · {offer.compensationType}
                      </small>
                    </div>
                    <StatusBadge tone={offerTone(offer.status)} dot>
                      {offer.status}
                    </StatusBadge>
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
                marginBottom: 10,
              }}
            >
              <h2 style={{ margin: 0, fontSize: 14.5, fontWeight: 600 }}>Recent Certificates</h2>
              <Link
                href="/admin/certificates"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  fontSize: 12,
                  color: "var(--hz-text-secondary)",
                  textDecoration: "none",
                }}
              >
                Manage <ArrowRight size={12} />
              </Link>
            </div>
            {recentCertificates.length === 0 ? (
              <EmptyState
                title="No certificates issued"
                description="Use HR & Talent → Certificates to issue a verified credential."
              />
            ) : (
              <div className="hz-clean-list">
                {recentCertificates.map((cert) => (
                  <Link key={cert.id} href="/admin/certificates" className="hz-clean-row">
                    <div style={{ minWidth: 0 }}>
                      <strong
                        style={{
                          display: "block",
                          fontSize: 13,
                          fontWeight: 600,
                          color: "var(--hz-text-strong)",
                        }}
                      >
                        {cert.internName}
                      </strong>
                      <small style={{ color: "var(--hz-text-muted)", fontSize: 11.5 }}>
                        <span style={{ fontFamily: "monospace" }}>{cert.certificateNumber}</span>
                        {cert.department ? ` · ${cert.department}` : ""}
                      </small>
                    </div>
                    <StatusBadge tone={cert.status === "valid" ? "emerald" : "rose"} dot>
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
              marginBottom: 10,
            }}
          >
            <h2 style={{ margin: 0, fontSize: 14.5, fontWeight: 600 }}>Recent Activity</h2>
            <Link
              href="/admin/audit"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                fontSize: 12,
                color: "var(--hz-text-secondary)",
                textDecoration: "none",
              }}
            >
              Audit log <ArrowRight size={12} />
            </Link>
          </div>
          <div className="hz-clean-list">
            {recentActivity.map((item) => (
              <div key={item.id} className="hz-clean-row" style={{ fontSize: 12.5 }}>
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  <strong style={{ color: "var(--hz-text-strong)" }}>{item.module}</strong>{" "}
                  <span style={{ color: "var(--hz-text-secondary)" }}>· {item.summary}</span>
                </span>
                <span
                  style={{
                    color: "var(--hz-text-muted)",
                    whiteSpace: "nowrap",
                    fontSize: 11.5,
                    fontFamily: "monospace",
                  }}
                >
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
