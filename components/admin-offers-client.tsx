"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileSignature,
  GraduationCap,
  Link2,
  Mail,
  Plus,
  RefreshCw,
  Search,
  Send,
  XCircle,
} from "lucide-react";
import {
  EmptyState,
  MetricCard,
  PageHeader,
  SlideOver,
  StatusBadge,
} from "@/components/admin-ui/primitives";
import type {
  CompensationType,
  OfferDashboardStats,
  OfferRecord,
  WorkMode,
} from "@/lib/offers/types";

const DEPARTMENTS = [
  "AI & Software Engineering",
  "Product & Design",
  "Marketing & Growth",
  "Business Operations & Growth",
  "People & Talent Operations",
  "Other",
];

function offerStatusTone(
  status: string
): "blue" | "emerald" | "amber" | "rose" | "neutral" {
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

function calcDaysPreview(start: string, end: string): number {
  if (!start || !end || end < start) return 0;
  const s = Date.parse(`${start}T00:00:00Z`);
  const e = Date.parse(`${end}T00:00:00Z`);
  if (Number.isNaN(s) || Number.isNaN(e)) return 0;
  return Math.max(1, Math.round((e - s) / 86_400_000) + 1);
}

export function AdminOffersClient({
  initialItems,
  initialStats,
  migrationRequired,
  resendConfigured,
  prefill,
  permissions,
}: {
  initialItems: OfferRecord[];
  initialStats: OfferDashboardStats;
  migrationRequired: boolean;
  resendConfigured: boolean;
  prefill?: {
    openCreate?: boolean;
    internFullName?: string;
    internEmail?: string;
    positionTitle?: string;
    applicationId?: string;
  };
  permissions: { canCreate: boolean; canManage: boolean };
}) {
  const [tab, setTab] = useState<"registry" | "create">(
    prefill?.openCreate && permissions.canCreate ? "create" : "registry"
  );
  const [items, setItems] = useState<OfferRecord[]>(initialItems);
  const [stats, setStats] = useState<OfferDashboardStats>(initialStats);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<OfferRecord | null>(null);

  // Create form state
  const [internFullName, setInternFullName] = useState(prefill?.internFullName || "");
  const [internEmail, setInternEmail] = useState(prefill?.internEmail || "");
  const [departmentChoice, setDepartmentChoice] = useState("AI & Software Engineering");
  const [customDepartment, setCustomDepartment] = useState("");
  const [positionTitle, setPositionTitle] = useState(
    prefill?.positionTitle || "Software Engineering Intern"
  );
  const [applicationId] = useState(prefill?.applicationId || "");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [workMode, setWorkMode] = useState<WorkMode>("remote");
  const [weeklyHours, setWeeklyHours] = useState(20);
  const [compensationType, setCompensationType] = useState<CompensationType>("unpaid");
  const [compensationNote, setCompensationNote] = useState("");
  const [supervisorName, setSupervisorName] = useState("Hassan Alwaqedi");
  const [customNotes, setCustomNotes] = useState("");

  const [busyCreate, setBusyCreate] = useState(false);
  const [createdSigningUrl, setCreatedSigningUrl] = useState<string | null>(null);
  const [createdOfferNumber, setCreatedOfferNumber] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  // Selected drawer actions
  const [activeSigningLink, setActiveSigningLink] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState(false);
  const [revokeReason, setRevokeReason] = useState("");

  const durationDays = useMemo(() => calcDaysPreview(startDate, endDate), [startDate, endDate]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (q) {
        const hay =
          `${item.offerNumber} ${item.internFullName} ${item.internEmail} ${item.department} ${item.positionTitle} ${item.universityName || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, search, statusFilter]);

  async function refreshOffers() {
    const res = await fetch("/api/admin/offers", { cache: "no-store" });
    const data = await res.json();
    if (res.ok && data.ok) {
      setItems(data.items);
      setStats(data.stats);
    }
  }

  function copyValue(val: string, key: string) {
    navigator.clipboard?.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  }

  async function handleCreateOffer(e: React.FormEvent) {
    e.preventDefault();
    setBanner(null);
    setCreatedSigningUrl(null);
    const dept = departmentChoice === "Other" ? customDepartment.trim() : departmentChoice;
    if (!internFullName.trim() || !internEmail.trim() || !dept || !startDate || !endDate) {
      setBanner({
        kind: "err",
        text: "Complete candidate name, email, department, start date, and end date.",
      });
      return;
    }

    setBusyCreate(true);
    try {
      const uuidRe =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      const res = await fetch("/api/admin/offers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationId: uuidRe.test(applicationId) ? applicationId : null,
          internFullName: internFullName.trim(),
          internEmail: internEmail.trim(),
          department: dept,
          positionTitle: positionTitle.trim(),
          startDate,
          endDate,
          workMode,
          weeklyHours: Number(weeklyHours),
          compensationType,
          compensationNote: compensationNote.trim() || null,
          supervisorName: supervisorName.trim() || null,
          customNotes: customNotes.trim() || null,
          sendEmail: true,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setBanner({ kind: "err", text: data.error || "Could not create internship offer." });
        return;
      }

      const offer = data.offer as OfferRecord;
      setCreatedSigningUrl(data.signingUrl);
      setCreatedOfferNumber(offer.offerNumber);
      setBanner({
        kind: "ok",
        text:
          offer.deliveryStatus === "sent"
            ? `Created & emailed ${offer.offerNumber} to ${offer.internEmail}.`
            : `Created ${offer.offerNumber}. Copy the secure signing link below to share with ${offer.internFullName}.`,
      });
      await refreshOffers();
    } catch {
      setBanner({ kind: "err", text: "Network error while creating offer." });
    } finally {
      setBusyCreate(false);
    }
  }

  async function handleRegenerateLink(offer: OfferRecord, sendEmail: boolean) {
    setBusyAction(true);
    setBanner(null);
    try {
      const res = await fetch(
        `/api/admin/offers/${encodeURIComponent(offer.id)}/regenerate-link`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sendEmail }),
        }
      );
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setBanner({ kind: "err", text: data.error || "Could not generate link." });
        return;
      }
      setActiveSigningLink(data.signingUrl);
      setSelected(data.offer);
      setBanner({
        kind: "ok",
        text: `Generated fresh signing link for ${offer.offerNumber}.`,
      });
      await refreshOffers();
    } finally {
      setBusyAction(false);
    }
  }

  async function handleSendUniversityEmail(offer: OfferRecord) {
    setBusyAction(true);
    setBanner(null);
    try {
      const res = await fetch(
        `/api/admin/offers/${encodeURIComponent(offer.id)}/send-university`,
        { method: "POST" }
      );
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setBanner({ kind: "err", text: data.error || "Could not email university coordinator." });
        return;
      }
      setSelected(data.offer);
      setBanner({
        kind: "ok",
        text: `University confirmation letter emailed to ${offer.universityCoordinatorEmail}.`,
      });
      await refreshOffers();
    } finally {
      setBusyAction(false);
    }
  }

  async function handleRevokeOffer(offer: OfferRecord) {
    if (revokeReason.trim().length < 5) {
      setBanner({ kind: "err", text: "Provide a brief revocation reason (min 5 characters)." });
      return;
    }
    setBusyAction(true);
    setBanner(null);
    try {
      const res = await fetch(`/api/admin/offers/${encodeURIComponent(offer.id)}/revoke`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: revokeReason.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setBanner({ kind: "err", text: data.error || "Could not revoke offer." });
        return;
      }
      setSelected(data.offer);
      setRevokeReason("");
      setBanner({ kind: "ok", text: `Offer ${offer.offerNumber} revoked.` });
      await refreshOffers();
    } finally {
      setBusyAction(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="HR & Talent · Onboarding Documents"
        title="Internship Offers & Agreements"
        description="Issue acceptance offers with Unpaid Internship & NDA/IP terms, collect electronic signatures, and capture University Coordinator details automatically."
        actions={
          <div className="hz-tabs" role="tablist">
            <button
              type="button"
              className={`hz-tab ${tab === "registry" ? "active" : ""}`}
              onClick={() => setTab("registry")}
            >
              Offers Registry ({stats.totalOffers})
            </button>
            {permissions.canCreate ? (
              <button
                type="button"
                className={`hz-tab ${tab === "create" ? "active" : ""}`}
                onClick={() => setTab("create")}
              >
                <Plus size={13} /> Send Offer
              </button>
            ) : null}
          </div>
        }
      />

      {migrationRequired ? (
        <div className="hz-alert-warning" role="alert">
          <strong>Database migration needed:</strong> Apply{" "}
          <code>supabase/migrations/20261218_internship_offers_agreements.sql</code> in Supabase
          SQL Editor to enable offer creation and signing.
        </div>
      ) : null}

      {!resendConfigured ? (
        <div className="hz-alert-warning" role="status">
          <AlertTriangle size={14} style={{ display: "inline", marginInlineEnd: 6 }} />
          <strong>RESEND_API_KEY is not configured on Vercel:</strong> Offers and signing links still
          generate cleanly, and you can copy any signing link in one click below. Add{" "}
          <code>RESEND_API_KEY</code> in Vercel Project Environment Variables for automatic email
          delivery.
        </div>
      ) : null}

      {banner ? (
        <div className={banner.kind === "ok" ? "hz-alert-success" : "hz-alert-error"} role="status">
          {banner.text}
        </div>
      ) : null}

      {/* KPI Strip */}
      <div className="hz-kpi-grid">
        <MetricCard
          label="Total Offers"
          value={stats.totalOffers}
          sublabel="Issued internship agreements"
          icon={<FileSignature size={15} />}
          tone="neutral"
        />
        <MetricCard
          label="Awaiting Signature"
          value={stats.awaitingSignature}
          sublabel="Sent or viewed by candidate"
          icon={<Send size={15} />}
          tone="amber"
        />
        <MetricCard
          label="Signed & Active"
          value={stats.signedCount}
          sublabel="Dual-signed immutable PDFs"
          icon={<CheckCircle2 size={15} />}
          tone="emerald"
        />
        <MetricCard
          label="University Students"
          value={stats.universityStudentsCount}
          sublabel="Coordinator details recorded"
          icon={<GraduationCap size={15} />}
          tone="blue"
        />
      </div>

      {tab === "create" && permissions.canCreate ? (
        <div className="hz-panel">
          <div className="hz-panel-head">
            <div>
              <h2>Create Internship Offer &amp; Agreement</h2>
              <p>
                Generates an official PDF offer containing Unpaid/Stipend terms, NDA &amp; IP
                assignment, plus a private electronic signing link with optional University
                Coordinator capture.
              </p>
            </div>
          </div>

          {createdSigningUrl && createdOfferNumber ? (
            <div className="hz-alert-success" style={{ marginBottom: 18 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 10,
                }}
              >
                <div>
                  <strong>Signing Link Ready ({createdOfferNumber}):</strong>
                  <div style={{ fontFamily: "monospace", fontSize: 12, marginTop: 4 }}>
                    {createdSigningUrl}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    type="button"
                    className="hz-btn hz-btn-primary hz-btn-sm"
                    onClick={() => copyValue(createdSigningUrl, "new-link")}
                  >
                    <Copy size={13} />
                    {copiedKey === "new-link" ? "Copied!" : "Copy Signing Link"}
                  </button>
                  <a
                    href={createdSigningUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hz-btn hz-btn-secondary hz-btn-sm"
                  >
                    <ExternalLink size={13} /> Open Signing Page
                  </a>
                </div>
              </div>
            </div>
          ) : null}

          <form onSubmit={handleCreateOffer}>
            <div className="field-grid">
              <div className="field">
                <label>Intern Full Legal Name *</label>
                <input
                  required
                  value={internFullName}
                  onChange={(e) => setInternFullName(e.target.value)}
                  placeholder="e.g. Lina Khnissi"
                />
              </div>
              <div className="field">
                <label>Intern Email Address *</label>
                <input
                  required
                  type="email"
                  value={internEmail}
                  onChange={(e) => setInternEmail(e.target.value)}
                  placeholder="intern@example.com"
                />
              </div>

              <div className="field">
                <label>Department *</label>
                <select
                  value={departmentChoice}
                  onChange={(e) => setDepartmentChoice(e.target.value)}
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              {departmentChoice === "Other" ? (
                <div className="field">
                  <label>Custom Department Name *</label>
                  <input
                    required
                    value={customDepartment}
                    onChange={(e) => setCustomDepartment(e.target.value)}
                    placeholder="Department name in English"
                  />
                </div>
              ) : (
                <div className="field">
                  <label>Position Title *</label>
                  <input
                    required
                    value={positionTitle}
                    onChange={(e) => setPositionTitle(e.target.value)}
                    placeholder="e.g. AI Engineering Intern"
                  />
                </div>
              )}

              {departmentChoice === "Other" ? (
                <div className="field full">
                  <label>Position Title *</label>
                  <input
                    required
                    value={positionTitle}
                    onChange={(e) => setPositionTitle(e.target.value)}
                  />
                </div>
              ) : null}

              <div className="field">
                <label>Internship Start Date *</label>
                <input
                  required
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="field">
                <label>
                  Internship End Date *{" "}
                  {durationDays > 0 ? `(${durationDays} days)` : ""}
                </label>
                <input
                  required
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>

              <div className="field">
                <label>Compensation Classification *</label>
                <select
                  value={compensationType}
                  onChange={(e) => setCompensationType(e.target.value as CompensationType)}
                >
                  <option value="unpaid">Unpaid Educational Internship</option>
                  <option value="stipend">Stipend Internship</option>
                  <option value="paid">Paid Internship</option>
                </select>
              </div>

              <div className="field">
                <label>Work Mode &amp; Weekly Hours</label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 110px", gap: 8 }}>
                  <select
                    value={workMode}
                    onChange={(e) => setWorkMode(e.target.value as WorkMode)}
                  >
                    <option value="remote">Remote</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="onsite">On-site</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={45}
                    value={weeklyHours}
                    onChange={(e) => setWeeklyHours(Number(e.target.value))}
                    title="Hours per week"
                  />
                </div>
              </div>

              {compensationType !== "unpaid" ? (
                <div className="field full">
                  <label>Compensation Details</label>
                  <input
                    value={compensationNote}
                    onChange={(e) => setCompensationNote(e.target.value)}
                    placeholder="e.g. $500 USD/month stipend"
                  />
                </div>
              ) : null}

              <div className="field">
                <label>Supervisor / Mentor Name</label>
                <input
                  value={supervisorName}
                  onChange={(e) => setSupervisorName(e.target.value)}
                />
              </div>
              <div className="field">
                <label>Additional Program Notes (optional)</label>
                <input
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  placeholder="Optional specific onboarding notes"
                />
              </div>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 10,
                marginTop: 18,
                paddingTop: 14,
                borderTop: "1px solid var(--hz-border-subtle)",
              }}
            >
              <button
                type="button"
                className="hz-btn hz-btn-secondary"
                onClick={() => setTab("registry")}
              >
                Cancel
              </button>
              <button type="submit" className="hz-btn hz-btn-primary" disabled={busyCreate}>
                <Send size={14} />
                {busyCreate ? "Generating Offer…" : "Generate Offer & Signing Link"}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {tab === "registry" ? (
        <div className="hz-panel">
          <div className="hz-toolbar">
            <div className="hz-filter-group">
              <div style={{ position: "relative" }}>
                <Search
                  size={14}
                  style={{
                    position: "absolute",
                    left: 10,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "var(--hz-text-muted)",
                  }}
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search offer ID, intern, university…"
                  style={{ paddingLeft: 32, minWidth: 250 }}
                />
              </div>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="all">All statuses</option>
                <option value="sent">Sent</option>
                <option value="viewed">Viewed</option>
                <option value="signed">Signed</option>
                <option value="revoked">Revoked</option>
                <option value="expired">Expired</option>
              </select>
            </div>
            <button
              type="button"
              className="hz-btn hz-btn-secondary hz-btn-sm"
              onClick={() => void refreshOffers()}
            >
              <RefreshCw size={13} /> Refresh
            </button>
          </div>

          {filteredItems.length === 0 ? (
            <EmptyState
              icon={<FileSignature size={20} />}
              title="No internship offers match this filter"
              description="Send your first acceptance offer with Unpaid/NDA terms and collect the candidate's e-signature and university coordinator info."
              action={
                permissions.canCreate ? (
                  <button
                    type="button"
                    className="hz-btn hz-btn-primary"
                    onClick={() => setTab("create")}
                  >
                    <Plus size={14} /> Send First Offer
                  </button>
                ) : undefined
              }
            />
          ) : (
            <div className="hz-table-wrap">
              <table className="hz-table">
                <thead>
                  <tr>
                    <th>Offer ID</th>
                    <th>Intern</th>
                    <th>Role &amp; Department</th>
                    <th>Period &amp; Terms</th>
                    <th>University</th>
                    <th>Status</th>
                    <th style={{ textAlign: "end" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.map((offer) => (
                    <tr
                      key={offer.id}
                      style={{ cursor: "pointer" }}
                      onClick={() => {
                        setSelected(offer);
                        setActiveSigningLink(null);
                      }}
                    >
                      <td style={{ fontFamily: "monospace", fontWeight: 600 }}>
                        {offer.offerNumber}
                      </td>
                      <td>
                        <strong style={{ color: "var(--hz-text-strong)", display: "block" }}>
                          {offer.internFullName}
                        </strong>
                        <small style={{ color: "var(--hz-text-muted)" }}>{offer.internEmail}</small>
                      </td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{offer.positionTitle}</div>
                        <small style={{ color: "var(--hz-text-muted)" }}>{offer.department}</small>
                      </td>
                      <td>
                        <div>
                          {offer.internshipStartDate} → {offer.internshipEndDate}
                        </div>
                        <small style={{ color: "var(--hz-text-muted)" }}>
                          {offer.compensationType === "unpaid" ? "Unpaid" : offer.compensationType} ·{" "}
                          {offer.weeklyHours}h/wk ({offer.workMode})
                        </small>
                      </td>
                      <td>
                        {offer.isUniversityStudent && offer.universityName ? (
                          <div>
                            <strong style={{ fontSize: 12 }}>{offer.universityName}</strong>
                            <div style={{ fontSize: 11, color: "var(--hz-text-muted)" }}>
                              {offer.universityCoordinatorEmail}
                            </div>
                          </div>
                        ) : (
                          <span style={{ color: "var(--hz-text-muted)", fontSize: 12 }}>—</span>
                        )}
                      </td>
                      <td>
                        <StatusBadge tone={offerStatusTone(offer.status)} dot>
                          {offer.status}
                        </StatusBadge>
                      </td>
                      <td style={{ textAlign: "end", whiteSpace: "nowrap" }}>
                        <div
                          style={{ display: "inline-flex", gap: 6 }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <a
                            href={`/api/admin/offers/${encodeURIComponent(offer.id)}/pdf?kind=${
                              offer.status === "signed" ? "signed" : "offer"
                            }`}
                            target="_blank"
                            rel="noreferrer"
                            className="hz-btn hz-btn-secondary hz-btn-sm"
                          >
                            <Download size={12} /> PDF
                          </a>
                          {offer.status === "signed" ? (
                            <Link
                              href={`/admin/certificates?name=${encodeURIComponent(
                                offer.internFullName
                              )}&start=${encodeURIComponent(
                                offer.internshipStartDate
                              )}&end=${encodeURIComponent(offer.internshipEndDate)}`}
                              className="hz-btn hz-btn-secondary hz-btn-sm"
                            >
                              <Award size={12} /> Certificate
                            </Link>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}

      <SlideOver
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.internFullName || ""}
        subtitle={
          selected ? `${selected.offerNumber} · ${selected.positionTitle} · ${selected.department}` : ""
        }
        width={620}
      >
        {selected ? (
          <div style={{ display: "grid", gap: 16 }}>
            <div className="admin-detail-grid">
              <div>
                <span>Status</span>
                <StatusBadge tone={offerStatusTone(selected.status)} dot>
                  {selected.status}
                </StatusBadge>
              </div>
              <div>
                <span>Compensation</span>
                <strong>{selected.compensationType === "unpaid" ? "Unpaid Internship" : selected.compensationType}</strong>
              </div>
              <div>
                <span>Period &amp; Duration</span>
                <strong>
                  {selected.internshipStartDate} → {selected.internshipEndDate} ({selected.durationDays}d)
                </strong>
              </div>
              <div>
                <span>Schedule</span>
                <strong>
                  {selected.weeklyHours} hrs/week · {selected.workMode}
                </strong>
              </div>
            </div>

            {selected.status === "signed" ? (
              <div className="hz-card" style={{ padding: 14 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: "var(--hz-emerald)", marginBottom: 6 }}>
                  Electronic Signature Verified
                </div>
                <div style={{ fontSize: 12.5, display: "grid", gap: 4 }}>
                  <div>
                    <strong>Signed Legal Name:</strong> {selected.internSignedName}
                  </div>
                  <div>
                    <strong>Timestamp (UTC):</strong>{" "}
                    {selected.internSignedAt?.slice(0, 19).replace("T", " ")}
                  </div>
                  <div>
                    <strong>Document SHA-256:</strong>{" "}
                    <code style={{ fontSize: 11 }}>{selected.signedAgreementSha256}</code>
                  </div>
                </div>
              </div>
            ) : null}

            {selected.isUniversityStudent ? (
              <div className="hz-card" style={{ padding: 14 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                    marginBottom: 8,
                  }}
                >
                  <strong style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13 }}>
                    <GraduationCap size={15} /> University Academic Coordination
                  </strong>
                  <StatusBadge
                    tone={selected.universityLetterDeliveryStatus === "sent" ? "emerald" : "neutral"}
                  >
                    {selected.universityLetterDeliveryStatus}
                  </StatusBadge>
                </div>
                <div style={{ fontSize: 12.5, display: "grid", gap: 4, marginBottom: 12 }}>
                  <div>
                    <strong>University:</strong> {selected.universityName}
                    {selected.universityMajor ? ` · ${selected.universityMajor}` : ""}
                  </div>
                  <div>
                    <strong>Coordinator:</strong> {selected.universityCoordinatorName} (
                    {selected.universityCoordinatorEmail})
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <a
                    href={`/api/admin/offers/${encodeURIComponent(
                      selected.id
                    )}/pdf?kind=university`}
                    target="_blank"
                    rel="noreferrer"
                    className="hz-btn hz-btn-secondary hz-btn-sm"
                  >
                    <Download size={13} /> Download Confirmation PDF
                  </a>
                  {permissions.canCreate ? (
                    <button
                      type="button"
                      className="hz-btn hz-btn-primary hz-btn-sm"
                      disabled={busyAction}
                      onClick={() => void handleSendUniversityEmail(selected)}
                    >
                      <Mail size={13} /> Email University Coordinator
                    </button>
                  ) : null}
                </div>
              </div>
            ) : null}

            {activeSigningLink ? (
              <div className="hz-alert-success">
                <div style={{ fontSize: 12, marginBottom: 6 }}>
                  <strong>Fresh Signing Link:</strong>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <code style={{ fontSize: 11.5, wordBreak: "break-all" }}>{activeSigningLink}</code>
                  <button
                    type="button"
                    className="hz-btn hz-btn-primary hz-btn-sm"
                    onClick={() => copyValue(activeSigningLink, "drawer-link")}
                  >
                    <Copy size={12} /> {copiedKey === "drawer-link" ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>
            ) : null}

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <a
                href={`/api/admin/offers/${encodeURIComponent(selected.id)}/pdf?kind=offer`}
                target="_blank"
                rel="noreferrer"
                className="hz-btn hz-btn-secondary"
              >
                <Download size={14} /> Offer PDF
              </a>
              {selected.status === "signed" ? (
                <>
                  <a
                    href={`/api/admin/offers/${encodeURIComponent(selected.id)}/pdf?kind=signed`}
                    target="_blank"
                    rel="noreferrer"
                    className="hz-btn hz-btn-primary"
                  >
                    <Download size={14} /> Signed Agreement PDF
                  </a>
                  <Link
                    href={`/admin/certificates?name=${encodeURIComponent(
                      selected.internFullName
                    )}&start=${encodeURIComponent(
                      selected.internshipStartDate
                    )}&end=${encodeURIComponent(selected.internshipEndDate)}`}
                    className="hz-btn hz-btn-secondary"
                  >
                    <Award size={14} /> Issue Final Certificate →
                  </Link>
                </>
              ) : null}
              {permissions.canCreate &&
              selected.status !== "signed" &&
              selected.status !== "revoked" ? (
                <button
                  type="button"
                  className="hz-btn hz-btn-secondary"
                  disabled={busyAction}
                  onClick={() => void handleRegenerateLink(selected, false)}
                >
                  <Link2 size={14} /> Rotate &amp; Copy Link
                </button>
              ) : null}
            </div>

            {permissions.canManage &&
            selected.status !== "signed" &&
            selected.status !== "revoked" ? (
              <div
                className="hz-card"
                style={{
                  padding: 14,
                  borderColor: "rgba(244, 63, 94, 0.25)",
                }}
              >
                <strong style={{ fontSize: 12.5, display: "block", marginBottom: 8 }}>
                  Withdraw / Revoke Offer
                </strong>
                <div style={{ display: "flex", gap: 8 }}>
                  <input
                    value={revokeReason}
                    onChange={(e) => setRevokeReason(e.target.value)}
                    placeholder="Reason for withdrawing offer…"
                  />
                  <button
                    type="button"
                    className="hz-btn hz-btn-danger"
                    disabled={busyAction}
                    onClick={() => void handleRevokeOffer(selected)}
                  >
                    <XCircle size={14} /> Revoke
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </SlideOver>
    </>
  );
}
