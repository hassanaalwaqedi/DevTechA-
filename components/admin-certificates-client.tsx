"use client";

import { useMemo, useState } from "react";
import {
  Award,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileCheck2,
  QrCode,
  RefreshCw,
  Settings,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { EmptyState, PageHeader, StatusBadge } from "@/components/admin-ui/primitives";
import type { AuditLogEntry } from "@/lib/intelligence/types";
import type {
  CertificateDashboardStats,
  CertificatePreviewPayload,
  CertificateRecord,
  CertificateSettings,
  CertificateType,
} from "@/lib/certificates/types";

interface PermissionsProp {
  canCreate: boolean;
  canExport: boolean;
  canManage: boolean;
}

const TYPE_LABELS: Record<CertificateType, string> = {
  completion: "Certificate of Internship Completion",
  experience_letter: "Internship Experience Letter",
  achievement: "Certificate of Achievement",
  recommendation: "Letter of Recommendation",
};

export function AdminCertificatesClient({
  initialItems,
  initialStats,
  initialSettings,
  initialActivity,
  initialPrefill,
  permissions,
}: {
  initialItems: CertificateRecord[];
  initialStats: CertificateDashboardStats;
  initialSettings: CertificateSettings;
  initialActivity: AuditLogEntry[];
  initialPrefill?: {
    internFullName?: string;
    startDate?: string;
    endDate?: string;
  };
  permissions: PermissionsProp;
}) {
  const hasPrefill = Boolean(initialPrefill?.internFullName && permissions.canCreate);
  const [tab, setTab] = useState<"registry" | "issue" | "settings">(
    hasPrefill ? "issue" : "registry"
  );
  const [items, setItems] = useState<CertificateRecord[]>(initialItems);
  const [stats, setStats] = useState<CertificateDashboardStats>(initialStats);
  const [settings, setSettings] = useState<CertificateSettings>(initialSettings);
  const [activity, setActivity] = useState<AuditLogEntry[]>(initialActivity);

  // Registry filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "valid" | "revoked">("all");
  const [deptFilter, setDeptFilter] = useState("all");

  // 3-Input Generator State
  const [internFullName, setInternFullName] = useState(initialPrefill?.internFullName || "");
  const [startDate, setStartDate] = useState(initialPrefill?.startDate || "");
  const [endDate, setEndDate] = useState(initialPrefill?.endDate || "");
  const [selectedCandidateKey, setSelectedCandidateKey] = useState<string>("");
  const [certificateType, setCertificateType] = useState<CertificateType | "">("");
  const [manualRecommendationApproved, setManualRecommendationApproved] = useState(false);
  const [preview, setPreview] = useState<CertificatePreviewPayload | null>(null);
  const [previewConfirmed, setPreviewConfirmed] = useState(false);
  const [busyPreview, setBusyPreview] = useState(false);
  const [busyIssue, setBusyIssue] = useState(false);
  const [banner, setBanner] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  // Detail / Revoke / Replace modal state
  const [selectedCert, setSelectedCert] = useState<CertificateRecord | null>(null);
  const [revokeReason, setRevokeReason] = useState("");
  const [busyRevoke, setBusyRevoke] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Settings form state
  const [settingsDraft, setSettingsDraft] = useState<CertificateSettings>(initialSettings);
  const [busySettings, setBusySettings] = useState(false);

  const departments = useMemo(
    () =>
      Array.from(
        new Set(items.map((c) => c.departmentSnapshot).filter((d): d is string => Boolean(d)))
      ).sort(),
    [items]
  );

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (deptFilter !== "all" && (item.departmentSnapshot || "") !== deptFilter) return false;
      if (q) {
        const hay = `${item.certificateNumber} ${item.internNameSnapshot} ${item.departmentSnapshot || ""} ${item.positionSnapshot || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, search, statusFilter, deptFilter]);

  async function refreshRegistry() {
    const res = await fetch("/api/admin/certificates", { cache: "no-store" });
    const data = await res.json();
    if (res.ok && data.ok) {
      setItems(data.items);
      setStats(data.stats);
      setSettings(data.settings);
      setSettingsDraft(data.settings);
      setActivity(data.recentActivity || []);
    }
  }

  async function handlePreview(overrideCandidateKey?: string, overrideType?: CertificateType) {
    setBanner(null);
    setPreviewConfirmed(false);
    if (!internFullName.trim() || !startDate || !endDate) {
      setBanner({
        kind: "err",
        text: "Please enter the intern's full legal name, start date, and end date.",
      });
      return;
    }
    setBusyPreview(true);
    try {
      const res = await fetch("/api/admin/certificates/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          internFullName: internFullName.trim(),
          startDate,
          endDate,
          selectedCandidateKey: overrideCandidateKey ?? (selectedCandidateKey || null),
          certificateType: overrideType || certificateType || undefined,
          includePdfPreview: true,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setBanner({ kind: "err", text: data.error || "Could not generate preview." });
        return;
      }
      const prev = data.preview as CertificatePreviewPayload;
      setPreview(prev);
      setCertificateType(prev.certificateType);
      if (prev.selectedCandidate) {
        setSelectedCandidateKey(prev.selectedCandidate.candidateKey);
      }
    } catch {
      setBanner({ kind: "err", text: "Network error while generating certificate preview." });
    } finally {
      setBusyPreview(false);
    }
  }

  async function handleIssue() {
    if (!preview || !previewConfirmed) return;
    setBanner(null);
    setBusyIssue(true);
    try {
      const res = await fetch("/api/admin/certificates/issue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          internFullName: internFullName.trim(),
          startDate,
          endDate,
          selectedCandidateKey: selectedCandidateKey || null,
          certificateType: preview.certificateType,
          manualRecommendationApproved,
          confirmedPreview: true,
          sendEmail: true,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setBanner({ kind: "err", text: data.error || "Certificate issuance failed." });
        return;
      }
      const issued = data.certificate as CertificateRecord;
      setBanner({
        kind: "ok",
        text: `Issued ${issued.certificateNumber} for ${issued.internNameSnapshot}. Verification URL is now live.`,
      });
      setPreview(null);
      setPreviewConfirmed(false);
      setInternFullName("");
      setStartDate("");
      setEndDate("");
      setSelectedCandidateKey("");
      setCertificateType("");
      setManualRecommendationApproved(false);
      setSelectedCert(issued);
      setTab("registry");
      await refreshRegistry();
    } catch {
      setBanner({ kind: "err", text: "Network error while issuing certificate." });
    } finally {
      setBusyIssue(false);
    }
  }

  async function handleRevoke(cert: CertificateRecord) {
    if (revokeReason.trim().length < 5) {
      setBanner({ kind: "err", text: "Enter a revocation reason (minimum 5 characters)." });
      return;
    }
    setBusyRevoke(true);
    setBanner(null);
    try {
      const res = await fetch(`/api/admin/certificates/${encodeURIComponent(cert.id)}/revoke`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: revokeReason.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setBanner({ kind: "err", text: data.error || "Could not revoke certificate." });
        return;
      }
      setBanner({
        kind: "ok",
        text: `Certificate ${cert.certificateNumber} has been permanently revoked.`,
      });
      setRevokeReason("");
      setSelectedCert(data.certificate);
      await refreshRegistry();
    } finally {
      setBusyRevoke(false);
    }
  }

  async function handleSaveSettings() {
    setBusySettings(true);
    setBanner(null);
    try {
      const res = await fetch("/api/admin/certificates/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyDisplayName: settingsDraft.companyDisplayName,
          companyTagline: settingsDraft.companyTagline,
          websiteUrl: settingsDraft.websiteUrl,
          issuerName: settingsDraft.issuerName,
          founderName: settingsDraft.founderName,
          founderTitle: settingsDraft.founderTitle,
          signatureAssetPath: settingsDraft.signatureAssetPath || null,
          defaultTemplate: settingsDraft.defaultTemplate,
          verificationBaseUrl: settingsDraft.verificationBaseUrl,
          defaultProgramName: settingsDraft.defaultProgramName,
          defaultProgramDescription: settingsDraft.defaultProgramDescription,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setBanner({ kind: "err", text: data.error || "Could not update certificate settings." });
        return;
      }
      setSettings(data.settings);
      setSettingsDraft(data.settings);
      setBanner({ kind: "ok", text: "Certificate issuer settings saved." });
    } finally {
      setBusySettings(false);
    }
  }

  async function copyVerificationUrl(cert: CertificateRecord) {
    try {
      await navigator.clipboard.writeText(cert.verificationUrl);
      setCopiedId(cert.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // clipboard unavailable
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="HR & Talent"
        title="Certificates"
        description="Issue, preview, and verify official HIRZEXA internship credentials."
        actions={
          permissions.canCreate ? (
            <button
              type="button"
              className="hz-btn hz-btn-primary"
              onClick={() => {
                setBanner(null);
                setTab("issue");
              }}
            >
              <Award size={15} />
              Issue Certificate
            </button>
          ) : undefined
        }
      />

      {banner ? (
        <div
          role="status"
          style={{
            padding: "12px 16px",
            borderRadius: 10,
            marginBottom: 16,
            border: `1px solid ${banner.kind === "ok" ? "#16a34a55" : "#dc262655"}`,
            background: banner.kind === "ok" ? "#16a34a14" : "#dc262614",
            fontSize: 13,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
          }}
        >
          <span>{banner.text}</span>
          <button
            type="button"
            onClick={() => setBanner(null)}
            style={{ background: "transparent", border: 0, cursor: "pointer", fontSize: 12 }}
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {/* Dashboard KPI Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
          gap: 14,
          marginBottom: 20,
        }}
      >
        {[
          { label: "Total Issued", value: stats.totalIssued },
          { label: "Valid Certificates", value: stats.validCount },
          { label: "Revoked", value: stats.revokedCount },
          { label: "Issued This Month", value: stats.issuedThisMonth },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="hz-card"
            style={{ padding: "16px 18px", display: "flex", flexDirection: "column", gap: 6 }}
          >
            <span style={{ fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.06em", opacity: 0.65 }}>
              {kpi.label}
            </span>
            <strong style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.1 }}>{kpi.value}</strong>
          </div>
        ))}
      </div>

      {/* Section Tabs */}
      <div className="hz-toolbar" style={{ marginBottom: 18 }}>
        <div className="hz-filter-group">
          <button
            type="button"
            className={`hz-btn ${tab === "registry" ? "hz-btn-primary" : "hz-btn-secondary"}`}
            onClick={() => setTab("registry")}
          >
            <FileCheck2 size={14} /> Registry ({stats.totalIssued})
          </button>
          {permissions.canCreate ? (
            <button
              type="button"
              className={`hz-btn ${tab === "issue" ? "hz-btn-primary" : "hz-btn-secondary"}`}
              onClick={() => setTab("issue")}
            >
              <Award size={14} /> 3-Input Generator
            </button>
          ) : null}
          {permissions.canManage ? (
            <button
              type="button"
              className={`hz-btn ${tab === "settings" ? "hz-btn-primary" : "hz-btn-secondary"}`}
              onClick={() => setTab("settings")}
            >
              <Settings size={14} /> Company Settings
            </button>
          ) : null}
        </div>
      </div>

      {/* TAB 1: CERTIFICATES REGISTRY */}
      {tab === "registry" ? (
        <div style={{ display: "grid", gap: 20 }}>
          <div className="hz-toolbar">
            <div className="hz-filter-group">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Certificate ID, intern, department…"
                aria-label="Search certificates"
                style={{ minWidth: 260 }}
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as "all" | "valid" | "revoked")}
                aria-label="Filter by status"
              >
                <option value="all">All statuses</option>
                <option value="valid">Valid</option>
                <option value="revoked">Revoked</option>
              </select>
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                aria-label="Filter by department"
              >
                <option value="all">All departments</option>
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <button type="button" className="hz-btn hz-btn-secondary" onClick={refreshRegistry}>
                <RefreshCw size={14} /> Refresh
              </button>
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <EmptyState
              icon={<Award size={28} />}
              title="No certificates found"
              description="Use the 3-Input Generator to issue your first official HIRZEXA internship certificate."
            />
          ) : (
            <div className="hz-card" style={{ overflowX: "auto", padding: 0 }}>
              <table className="hz-table" style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    <th>Certificate ID</th>
                    <th>Intern</th>
                    <th>Department</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th>Issue Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.map((cert) => (
                    <tr key={cert.id}>
                      <td style={{ fontFamily: "monospace", fontWeight: 600 }}>
                        {cert.certificateNumber}
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{cert.internNameSnapshot}</div>
                        <div style={{ fontSize: 11.5, opacity: 0.65 }}>
                          {TYPE_LABELS[cert.certificateType]}
                        </div>
                      </td>
                      <td>{cert.departmentSnapshot || "—"}</td>
                      <td>{cert.internshipStartDate}</td>
                      <td>{cert.internshipEndDate}</td>
                      <td>{cert.issueDate}</td>
                      <td>
                        <StatusBadge tone={cert.status === "valid" ? "emerald" : "rose"}>
                          {cert.status === "valid" ? "Valid" : "Revoked"}
                        </StatusBadge>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                          <button
                            type="button"
                            className="hz-btn hz-btn-secondary"
                            onClick={() => setSelectedCert(cert)}
                            title="View details"
                          >
                            <Eye size={13} /> View
                          </button>
                          {permissions.canExport ? (
                            <a
                              className="hz-btn hz-btn-secondary"
                              href={`/api/admin/certificates/${encodeURIComponent(cert.id)}/pdf`}
                              title="Download issued PDF"
                            >
                              <Download size={13} /> PDF
                            </a>
                          ) : null}
                          <button
                            type="button"
                            className="hz-btn hz-btn-secondary"
                            onClick={() => copyVerificationUrl(cert)}
                            title="Copy public verification URL"
                          >
                            <Copy size={13} /> {copiedId === cert.id ? "Copied" : "Link"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Selected Certificate Drawer / Inspector */}
          {selectedCert ? (
            <div className="hz-card" style={{ padding: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 14 }}>
                <div>
                  <div style={{ fontSize: 11.5, opacity: 0.65, fontFamily: "monospace" }}>
                    {selectedCert.certificateNumber} · SHA-256: {selectedCert.pdfSha256.slice(0, 16)}…
                  </div>
                  <h3 style={{ margin: "4px 0", fontSize: 18 }}>{selectedCert.internNameSnapshot}</h3>
                  <div style={{ fontSize: 13, opacity: 0.75 }}>
                    {TYPE_LABELS[selectedCert.certificateType]}
                    {selectedCert.departmentSnapshot ? ` · ${selectedCert.departmentSnapshot}` : ""}
                  </div>
                </div>
                <button
                  type="button"
                  className="hz-btn hz-btn-secondary"
                  onClick={() => setSelectedCert(null)}
                >
                  Close
                </button>
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
                {permissions.canExport ? (
                  <>
                    <a
                      className="hz-btn hz-btn-primary"
                      href={`/api/admin/certificates/${encodeURIComponent(selectedCert.id)}/pdf`}
                    >
                      <Download size={14} /> Download PDF
                    </a>
                    <a
                      className="hz-btn hz-btn-secondary"
                      href={`/api/admin/certificates/${encodeURIComponent(selectedCert.id)}/qr`}
                    >
                      <QrCode size={14} /> Download QR PNG
                    </a>
                  </>
                ) : null}
                <a
                  className="hz-btn hz-btn-secondary"
                  href={`/verify/${encodeURIComponent(selectedCert.certificateNumber)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink size={14} /> Public Verification Page
                </a>
                <button
                  type="button"
                  className="hz-btn hz-btn-secondary"
                  onClick={() => copyVerificationUrl(selectedCert)}
                >
                  <Copy size={14} /> {copiedId === selectedCert.id ? "Copied URL" : "Copy Verification URL"}
                </button>
              </div>

              <div style={{ fontSize: 12.5, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10, marginBottom: 16 }}>
                <div><strong>Period:</strong> {selectedCert.internshipStartDate} → {selectedCert.internshipEndDate} ({selectedCert.durationDays} days)</div>
                <div><strong>Issued by:</strong> {selectedCert.issuedByEmail}</div>
                <div><strong>Email delivery:</strong> {selectedCert.deliveryStatus}</div>
                <div><strong>Competencies:</strong> {selectedCert.competenciesSnapshot.length > 0 ? selectedCert.competenciesSnapshot.join(", ") : "Omitted (none recorded)"}</div>
                <div><strong>Final Project:</strong> {selectedCert.finalProjectSnapshot || "Omitted (none recorded)"}</div>
              </div>

              {selectedCert.status === "valid" && permissions.canManage ? (
                <div style={{ borderTop: "1px solid var(--hz-border, #e5e5e5)", paddingTop: 14 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 8 }}>
                    Revoke Certificate (Immutable — issued records are never deleted)
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <input
                      value={revokeReason}
                      onChange={(e) => setRevokeReason(e.target.value)}
                      placeholder="Reason for revocation (e.g., typo in legal name — issuing replacement)"
                      style={{ flex: 1, minWidth: 260 }}
                    />
                    <button
                      type="button"
                      className="hz-btn hz-btn-secondary"
                      disabled={busyRevoke}
                      onClick={() => handleRevoke(selectedCert)}
                      style={{ color: "#dc2626", borderColor: "#dc262655" }}
                    >
                      <XCircle size={14} /> {busyRevoke ? "Revoking…" : "Revoke Certificate"}
                    </button>
                  </div>
                </div>
              ) : selectedCert.status === "revoked" ? (
                <div style={{ padding: 12, borderRadius: 8, background: "#dc262612", fontSize: 12.5 }}>
                  <strong>Revoked</strong> on {selectedCert.revokedAt?.slice(0, 10)} by {selectedCert.revokedBy}: {selectedCert.revocationReason}
                </div>
              ) : null}
            </div>
          ) : null}

          {/* Recent Certificate Activity */}
          {activity.length > 0 ? (
            <div className="hz-card" style={{ padding: 18 }}>
              <h3 style={{ margin: "0 0 12px", fontSize: 15 }}>Recent Certificate Activity</h3>
              <div style={{ display: "grid", gap: 8 }}>
                {activity.slice(0, 8).map((entry) => (
                  <div
                    key={entry.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 12,
                      fontSize: 12.5,
                      paddingBottom: 8,
                      borderBottom: "1px solid var(--hz-border, #e5e5e522)",
                    }}
                  >
                    <span>
                      <strong>{entry.action}</strong> — {entry.summary}
                    </span>
                    <span style={{ opacity: 0.6, whiteSpace: "nowrap" }}>
                      {entry.createdAt.slice(0, 16).replace("T", " ")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* TAB 2: THREE-INPUT CERTIFICATE GENERATOR */}
      {tab === "issue" && permissions.canCreate ? (
        <div style={{ display: "grid", gridTemplateColumns: "minmax(320px, 430px) 1fr", gap: 20, alignItems: "start" }}>
          <div className="hz-card" style={{ padding: 20, display: "grid", gap: 14 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 17 }}>Issue Certificate</h3>
              <p style={{ margin: "6px 0 0", fontSize: 12.5, opacity: 0.7 }}>
                Enter the intern&apos;s name and dates. Track details are retrieved automatically.
              </p>
            </div>

            <label style={{ display: "grid", gap: 5, fontSize: 13 }}>
              <span>1. Intern Full Legal Name *</span>
              <input
                value={internFullName}
                onChange={(e) => {
                  setInternFullName(e.target.value);
                  setSelectedCandidateKey("");
                  setPreview(null);
                  setPreviewConfirmed(false);
                }}
                placeholder="e.g., Layla Al-Mansoor"
              />
            </label>

            <label style={{ display: "grid", gap: 5, fontSize: 13 }}>
              <span>2. Internship Start Date *</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setPreview(null);
                  setPreviewConfirmed(false);
                }}
              />
            </label>

            <label style={{ display: "grid", gap: 5, fontSize: 13 }}>
              <span>3. Internship End Date *</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setPreview(null);
                  setPreviewConfirmed(false);
                }}
              />
            </label>

            <button
              type="button"
              className="hz-btn hz-btn-primary"
              disabled={busyPreview}
              onClick={() => handlePreview()}
            >
              <Eye size={15} /> {busyPreview ? "Retrieving Records & Rendering…" : "Generate Preview"}
            </button>

            {/* Disambiguation picker ONLY if duplicate names exist */}
            {preview?.lookupStatus === "ambiguous" ? (
              <div style={{ padding: 12, borderRadius: 8, border: "1px solid #d9770655", background: "#d9770614", display: "grid", gap: 8 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600 }}>
                  Multiple records match &ldquo;{internFullName}&rdquo;. Select the exact intern:
                </div>
                {preview.candidates.map((cand) => (
                  <button
                    key={cand.candidateKey}
                    type="button"
                    className="hz-btn hz-btn-secondary"
                    style={{ justifyContent: "flex-start", textAlign: "left" }}
                    onClick={() => {
                      setSelectedCandidateKey(cand.candidateKey);
                      void handlePreview(cand.candidateKey);
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600 }}>{cand.fullName}</div>
                      <div style={{ fontSize: 11.5, opacity: 0.7 }}>
                        {cand.department || "General"} · {cand.position || cand.sourceType}
                        {cand.email ? ` · ${cand.email}` : ""}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : null}

            {/* Document Type & Eligibility summary once previewed */}
            {preview && preview.lookupStatus !== "ambiguous" ? (
              <div style={{ display: "grid", gap: 10, borderTop: "1px solid var(--hz-border, #e5e5e5)", paddingTop: 12 }}>
                <label style={{ display: "grid", gap: 5, fontSize: 12.5 }}>
                  <span>Document Type (auto-selected from eligibility)</span>
                  <select
                    value={preview.certificateType}
                    onChange={(e) => {
                      const nextType = e.target.value as CertificateType;
                      setCertificateType(nextType);
                      void handlePreview(selectedCandidateKey || undefined, nextType);
                    }}
                  >
                    <option value="completion" disabled={!preview.eligibility.eligibleForCompletion}>
                      Certificate of Internship Completion {!preview.eligibility.eligibleForCompletion ? "(Criteria unmet)" : ""}
                    </option>
                    <option value="experience_letter">Internship Experience Letter</option>
                    <option value="achievement" disabled={!preview.eligibility.eligibleForAchievement}>
                      Certificate of Achievement {!preview.eligibility.eligibleForAchievement ? "(No assessment records)" : ""}
                    </option>
                    <option value="recommendation">Letter of Recommendation (Manual approval)</option>
                  </select>
                </label>

                {!preview.eligibility.eligibleForCompletion ? (
                  <div style={{ padding: 10, borderRadius: 8, background: "#f59e0b14", fontSize: 12, display: "grid", gap: 4 }}>
                    <div style={{ fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
                      <ShieldAlert size={14} /> Completion criteria not met — Experience Letter selected
                    </div>
                    {preview.eligibility.missingCriteria.map((reason) => (
                      <div key={reason} style={{ opacity: 0.85 }}>• {reason}</div>
                    ))}
                  </div>
                ) : (
                  <div style={{ padding: 10, borderRadius: 8, background: "#16a34a14", fontSize: 12, display: "flex", alignItems: "center", gap: 6 }}>
                    <CheckCircle2 size={14} /> Verified eligible for Certificate of Internship Completion.
                  </div>
                )}

                {preview.certificateType === "recommendation" ? (
                  <label style={{ display: "flex", gap: 8, alignItems: "flex-start", fontSize: 12.5 }}>
                    <input
                      type="checkbox"
                      checked={manualRecommendationApproved}
                      onChange={(e) => setManualRecommendationApproved(e.target.checked)}
                    />
                    <span>I confirm leadership has manually reviewed and approved this Letter of Recommendation.</span>
                  </label>
                ) : null}

                <label style={{ display: "flex", gap: 8, alignItems: "flex-start", fontSize: 12.5 }}>
                  <input
                    type="checkbox"
                    checked={previewConfirmed}
                    onChange={(e) => setPreviewConfirmed(e.target.checked)}
                  />
                  <span>I have reviewed the final preview and confirm issuance. Issued certificates become immutable.</span>
                </label>

                <button
                  type="button"
                  className="hz-btn hz-btn-primary"
                  disabled={!previewConfirmed || busyIssue || (preview.certificateType === "recommendation" && !manualRecommendationApproved)}
                  onClick={handleIssue}
                  style={{ width: "100%", justifyContent: "center", fontWeight: 700 }}
                >
                  <Award size={15} /> {busyIssue ? "Issuing Certificate…" : "ISSUE CERTIFICATE"}
                </button>
              </div>
            ) : null}
          </div>

          {/* Right Pane: Live A4 PDF Preview */}
          <div className="hz-card" style={{ padding: 18, minHeight: 540 }}>
            {preview?.previewPdfBase64 ? (
              <div style={{ display: "grid", gap: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                  <div>
                    <strong style={{ fontSize: 14 }}>{preview.certificateTitle}</strong>
                    <div style={{ fontSize: 12, opacity: 0.65 }}>
                      Duration: {preview.durationLabel} · Profile: {preview.lookupStatus === "matched" ? "Matched automatically" : "3-input direct issuance"}
                    </div>
                  </div>
                  <StatusBadge tone="blue">A4 Landscape Preview</StatusBadge>
                </div>
                <iframe
                  title="HIRZEXA Certificate Preview"
                  src={`data:application/pdf;base64,${preview.previewPdfBase64}#toolbar=0&navpanes=0`}
                  style={{ width: "100%", height: 520, border: "1px solid var(--hz-border, #e5e5e5)", borderRadius: 8 }}
                />
              </div>
            ) : (
              <EmptyState
                icon={<FileCheck2 size={28} />}
                title="Certificate Preview"
                description="Enter name and dates to preview the A4 PDF before issuing."
              />
            )}
          </div>
        </div>
      ) : null}

      {/* TAB 3: COMPANY CERTIFICATE SETTINGS */}
      {tab === "settings" && permissions.canManage ? (
        <div className="hz-card" style={{ padding: 22, maxWidth: 740, display: "grid", gap: 14 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 17 }}>Issuer Settings</h3>
            <p style={{ margin: "4px 0 0", fontSize: 12.5, opacity: 0.7 }}>
              Configured once and embedded into every newly issued certificate.
            </p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <label style={{ display: "grid", gap: 4, fontSize: 12.5 }}>
              <span>Company Display Name</span>
              <input
                value={settingsDraft.companyDisplayName}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, companyDisplayName: e.target.value })}
              />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: 12.5 }}>
              <span>Company Tagline</span>
              <input
                value={settingsDraft.companyTagline}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, companyTagline: e.target.value })}
              />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: 12.5 }}>
              <span>Founder / Signatory Name</span>
              <input
                value={settingsDraft.founderName}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, founderName: e.target.value })}
              />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: 12.5 }}>
              <span>Signatory Title</span>
              <input
                value={settingsDraft.founderTitle}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, founderTitle: e.target.value })}
              />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: 12.5 }}>
              <span>Issuer Name</span>
              <input
                value={settingsDraft.issuerName}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, issuerName: e.target.value })}
              />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: 12.5 }}>
              <span>Website URL</span>
              <input
                value={settingsDraft.websiteUrl}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, websiteUrl: e.target.value })}
              />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: 12.5 }}>
              <span>Verification Base URL</span>
              <input
                value={settingsDraft.verificationBaseUrl}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, verificationBaseUrl: e.target.value })}
              />
            </label>
            <label style={{ display: "grid", gap: 4, fontSize: 12.5 }}>
              <span>Program Name</span>
              <input
                value={settingsDraft.defaultProgramName}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, defaultProgramName: e.target.value })}
              />
            </label>
          </div>
          <label style={{ display: "grid", gap: 4, fontSize: 12.5 }}>
            <span>Authorized Signature Asset Path (optional, relative to /public)</span>
            <input
              value={settingsDraft.signatureAssetPath || ""}
              onChange={(e) =>
                setSettingsDraft({ ...settingsDraft, signatureAssetPath: e.target.value || null })
              }
              placeholder="/brand/v2/founder-signature.png"
            />
          </label>
          <label style={{ display: "grid", gap: 4, fontSize: 12.5 }}>
            <span>Default Program Description</span>
            <textarea
              rows={3}
              value={settingsDraft.defaultProgramDescription}
              onChange={(e) =>
                setSettingsDraft({ ...settingsDraft, defaultProgramDescription: e.target.value })
              }
            />
          </label>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 12, opacity: 0.65 }}>
              Last updated: {settings.updatedBy ? `${settings.updatedBy} (${settings.updatedAt.slice(0, 10)})` : "Default configuration"}
            </span>
            <button
              type="button"
              className="hz-btn hz-btn-primary"
              disabled={busySettings}
              onClick={handleSaveSettings}
            >
              {busySettings ? "Saving…" : "Save Settings"}
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
