"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Files,
  FileUp,
  Linkedin,
  Loader2,
  Mail,
  Sparkles,
  Trash2,
  Upload,
  UserPlus,
  X,
} from "lucide-react";
import { SlideOver, StatusBadge } from "@/components/admin-ui/primitives";
import type { Application, CandidateSource } from "@/lib/data";
import {
  CANDIDATE_SOURCES,
  CANDIDATE_SOURCE_LABELS,
  type CandidateDuplicateMatch,
} from "@/lib/recruitment/types";

export interface CompanyJobOption {
  id: string;
  title: string;
  department: string;
  status: string;
}

interface ParsedCvProfile {
  fullName?: string;
  email?: string;
  phone?: string;
  country?: string;
  currentLocation?: string;
  currentRole?: string;
  experienceLevel?: string;
  technologies?: string;
  linkedinUrl?: string;
}

interface BulkCandidateRow {
  localId: string;
  file: File;
  parseStatus: "queued" | "parsing" | "ready" | "error";
  importStatus: "pending" | "importing" | "imported" | "merged" | "skipped" | "error";
  fullName: string;
  email: string;
  phone: string;
  linkedinUrl: string;
  location: string;
  country: string;
  currentRole: string;
  experience: string;
  technologies: string;
  message: string;
}

interface Props {
  open: boolean;
  jobs: CompanyJobOption[];
  initialValues?: {
    fullName?: string;
    email?: string;
    source?: CandidateSource;
    customPositionTitle?: string;
  } | null;
  canInviteInterview?: boolean;
  onClose: () => void;
  onCreated: (candidate: Application, merged?: boolean) => void;
  onInviteInterview?: (candidate: Application) => void;
  onComposeEmail?: (
    candidate: Application,
    messageType?: "application_thank_you" | "general_recruitment"
  ) => void;
}

const MAX_CV_BYTES = 10 * 1024 * 1024;
const MAX_BULK_FILES = 25;

export function AddCandidateDrawer({
  open,
  jobs,
  initialValues,
  canInviteInterview = false,
  onClose,
  onCreated,
  onInviteInterview,
  onComposeEmail,
}: Props) {
  const [mode, setMode] = useState<"single" | "bulk">("single");

  // Shared configuration
  const [jobId, setJobId] = useState<string>("__prospect__");
  const [customPositionTitle, setCustomPositionTitle] = useState("");
  const [source, setSource] = useState<CandidateSource>("linkedin");

  // Single candidate fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [location, setLocation] = useState("");
  const [country, setCountry] = useState("");
  const [currentRole, setCurrentRole] = useState("");
  const [experience, setExperience] = useState("");
  const [technologies, setTechnologies] = useState("");
  const [internalNotes, setInternalNotes] = useState("");
  const [cvFile, setCvFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [parsingSingle, setParsingSingle] = useState(false);
  const [parseNotice, setParseNotice] = useState<{ kind: "ok" | "warn"; text: string } | null>(null);
  const [draggingSingle, setDraggingSingle] = useState(false);

  const [duplicates, setDuplicates] = useState<CandidateDuplicateMatch[]>([]);
  const [checkingDupes, setCheckingDupes] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedCandidate, setSavedCandidate] = useState<{
    candidate: Application;
    merged: boolean;
  } | null>(null);

  // Bulk import state
  const bulkInputRef = useRef<HTMLInputElement | null>(null);
  const [draggingBulk, setDraggingBulk] = useState(false);
  const [bulkRows, setBulkRows] = useState<BulkCandidateRow[]>([]);
  const [bulkDuplicateMode, setBulkDuplicateMode] = useState<"merge" | "skip">("merge");
  const [bulkImporting, setBulkImporting] = useState(false);
  const [bulkSummary, setBulkSummary] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setMode("single");
    setFullName(initialValues?.fullName || "");
    setEmail(initialValues?.email || "");
    setPhone("");
    setJobId("__prospect__");
    setCustomPositionTitle(initialValues?.customPositionTitle || "");
    setSource(initialValues?.source || "linkedin");
    setLinkedinUrl("");
    setLocation("");
    setCountry("");
    setCurrentRole("");
    setExperience("");
    setTechnologies("");
    setInternalNotes("");
    setCvFile(null);
    setParsingSingle(false);
    setParseNotice(null);
    setDuplicates([]);
    setError(null);
    setSavedCandidate(null);
    setBulkRows([]);
    setBulkImporting(false);
    setBulkSummary(null);
  }, [open, initialValues]);

  const checkDuplicates = async (targetEmail: string, targetJobId: string) => {
    const cleaned = targetEmail.trim().toLowerCase();
    if (!cleaned || !cleaned.includes("@")) {
      setDuplicates([]);
      return;
    }
    setCheckingDupes(true);
    try {
      const qs = new URLSearchParams({
        email: cleaned,
        includeJobs: "false",
      });
      if (targetJobId && targetJobId !== "__prospect__") {
        qs.set("jobId", targetJobId);
      }
      const res = await fetch(`/api/admin/recruitment/candidates?${qs.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.duplicates)) {
        setDuplicates(data.duplicates);
      }
    } catch {
      // Non-fatal
    } finally {
      setCheckingDupes(false);
    }
  };

  async function parseCvViaAdminApi(
    file: File
  ): Promise<{ profile: ParsedCvProfile; extractor: string; warning?: string }> {
    const form = new FormData();
    form.set("cv", file);
    const selectedJob = jobs.find((j) => j.id === jobId);
    if (selectedJob) {
      form.set("jobTitle", selectedJob.title);
      form.set("jobDepartment", selectedJob.department);
    } else if (customPositionTitle.trim()) {
      form.set("jobTitle", customPositionTitle.trim());
    }

    const res = await fetch("/api/admin/recruitment/parse-cv", {
      method: "POST",
      body: form,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok || !data.profile) {
      throw new Error(data.error || "Could not analyze CV file.");
    }
    return {
      profile: data.profile as ParsedCvProfile,
      extractor: String(data.extractor || "gemini"),
      warning: typeof data.warning === "string" ? data.warning : undefined,
    };
  }

  async function handleSingleCvSelected(file: File | null) {
    if (!file) return;
    setError(null);
    setParseNotice(null);
    if (file.size > MAX_CV_BYTES) {
      setError("CV file exceeds the 10 MB size limit.");
      return;
    }

    setCvFile(file);
    setParsingSingle(true);
    try {
      const { profile, extractor, warning } = await parseCvViaAdminApi(file);
      let filled = 0;

      if (profile.fullName) {
        setFullName(profile.fullName);
        filled += 1;
      }
      if (profile.email) {
        setEmail(profile.email);
        filled += 1;
        void checkDuplicates(profile.email, jobId);
      }
      if (profile.phone) {
        setPhone(profile.phone);
        filled += 1;
      }
      if (profile.linkedinUrl) {
        setLinkedinUrl(profile.linkedinUrl);
        filled += 1;
      }
      if (profile.currentLocation) {
        setLocation(profile.currentLocation);
        filled += 1;
      }
      if (profile.country) {
        setCountry(profile.country);
        filled += 1;
      }
      if (profile.currentRole) {
        setCurrentRole(profile.currentRole);
        filled += 1;
      }
      if (profile.experienceLevel) {
        setExperience(profile.experienceLevel);
        filled += 1;
      }
      if (profile.technologies) {
        setTechnologies(profile.technologies);
        filled += 1;
      }

      if (extractor === "gemini" && filled > 0) {
        setParseNotice({
          kind: "ok",
          text: `Gemini AI extracted ${filled} field${filled === 1 ? "" : "s"} from ${file.name}. Review and click Save Candidate.`,
        });
      } else if (filled > 0) {
        setParseNotice({
          kind: "warn",
          text:
            warning ||
            `Extracted ${filled} field${filled === 1 ? "" : "s"} locally from ${file.name}. Please verify any missing details.`,
        });
      } else {
        setParseNotice({
          kind: "warn",
          text: `Attached ${file.name}, but could not extract fields automatically. Please complete the form below.`,
        });
      }
    } catch (err) {
      setParseNotice({
        kind: "warn",
        text: err instanceof Error ? err.message : "Could not analyze CV automatically.",
      });
    } finally {
      setParsingSingle(false);
    }
  }

  async function handleBulkFilesAdded(fileList: FileList | File[]) {
    setError(null);
    setBulkSummary(null);
    const incoming = Array.from(fileList).slice(0, MAX_BULK_FILES);
    if (incoming.length === 0) return;

    const newRows: BulkCandidateRow[] = incoming.map((file, idx) => ({
      localId: `${Date.now()}-${idx}-${file.name}`,
      file,
      parseStatus: file.size > MAX_CV_BYTES ? "error" : "queued",
      importStatus: "pending",
      fullName: "",
      email: "",
      phone: "",
      linkedinUrl: "",
      location: "",
      country: "",
      currentRole: "",
      experience: "",
      technologies: "",
      message: file.size > MAX_CV_BYTES ? "Exceeds 10 MB limit" : "Queued for AI extraction",
    }));

    setBulkRows((prev) => [...prev, ...newRows].slice(0, MAX_BULK_FILES));

    // Process 2 at a time sequentially
    const queue = newRows.filter((r) => r.parseStatus === "queued");
    for (let i = 0; i < queue.length; i += 2) {
      const batch = queue.slice(i, i + 2);
      await Promise.all(
        batch.map(async (item) => {
          setBulkRows((prev) =>
            prev.map((r) =>
              r.localId === item.localId
                ? { ...r, parseStatus: "parsing", message: "Analyzing CV…" }
                : r
            )
          );
          try {
            const { profile, extractor } = await parseCvViaAdminApi(item.file);
            setBulkRows((prev) =>
              prev.map((r) =>
                r.localId === item.localId
                  ? {
                      ...r,
                      parseStatus: "ready",
                      fullName: profile.fullName || "",
                      email: profile.email || "",
                      phone: profile.phone || "",
                      linkedinUrl: profile.linkedinUrl || "",
                      location: profile.currentLocation || "",
                      country: profile.country || "",
                      currentRole: profile.currentRole || "",
                      experience: profile.experienceLevel || "",
                      technologies: profile.technologies || "",
                      message: profile.email
                        ? `Ready (${extractor})`
                        : "Add email address to import",
                    }
                  : r
              )
            );
          } catch (err) {
            setBulkRows((prev) =>
              prev.map((r) =>
                r.localId === item.localId
                  ? {
                      ...r,
                      parseStatus: "error",
                      message: err instanceof Error ? err.message : "Extraction failed",
                    }
                  : r
              )
            );
          }
        })
      );
    }
  }

  async function handleBulkImportSubmit() {
    setError(null);
    setBulkSummary(null);
    const candidatesToImport = bulkRows.filter(
      (r) =>
        r.parseStatus === "ready" &&
        r.importStatus === "pending" &&
        r.fullName.trim().length >= 2 &&
        r.email.includes("@")
    );
    if (candidatesToImport.length === 0) {
      setError("Ensure at least one ready row has both a Full Name and valid Email Address.");
      return;
    }

    setBulkImporting(true);
    let createdCount = 0;
    let mergedCount = 0;
    let skippedCount = 0;
    let failedCount = 0;

    for (const row of candidatesToImport) {
      setBulkRows((prev) =>
        prev.map((r) =>
          r.localId === row.localId
            ? { ...r, importStatus: "importing", message: "Saving to Recruitment…" }
            : r
        )
      );

      const buildForm = (
        dedupeAction: "check" | "merge" | "create_separate",
        mergeTarget?: string
      ) => {
        const form = new FormData();
        form.set("fullName", row.fullName.trim());
        form.set("email", row.email.trim());
        if (row.phone.trim()) form.set("phone", row.phone.trim());
        if (jobId && jobId !== "__prospect__") {
          form.set("jobId", jobId);
        } else if (customPositionTitle.trim()) {
          form.set("customPositionTitle", customPositionTitle.trim());
        }
        form.set("source", source);
        if (row.linkedinUrl.trim()) form.set("linkedinUrl", row.linkedinUrl.trim());
        if (row.location.trim()) form.set("location", row.location.trim());
        if (row.country.trim()) form.set("country", row.country.trim());
        if (row.currentRole.trim()) form.set("currentRole", row.currentRole.trim());
        if (row.experience.trim()) form.set("experience", row.experience.trim());
        if (row.technologies.trim()) form.set("technologies", row.technologies.trim());
        form.set("dedupeAction", dedupeAction);
        if (mergeTarget) form.set("mergeTargetReferenceId", mergeTarget);
        form.set("cv", row.file);
        return form;
      };

      try {
        let res = await fetch("/api/admin/recruitment/candidates", {
          method: "POST",
          body: buildForm("check"),
        });
        let data = await res.json().catch(() => ({}));

        if (res.status === 409 && data.duplicateDetected && Array.isArray(data.duplicates)) {
          if (bulkDuplicateMode === "merge" && data.duplicates[0]?.referenceId) {
            res = await fetch("/api/admin/recruitment/candidates", {
              method: "POST",
              body: buildForm("merge", data.duplicates[0].referenceId),
            });
            data = await res.json().catch(() => ({}));
          } else {
            skippedCount += 1;
            setBulkRows((prev) =>
              prev.map((r) =>
                r.localId === row.localId
                  ? { ...r, importStatus: "skipped", message: "Skipped existing duplicate" }
                  : r
              )
            );
            continue;
          }
        }

        if (!res.ok || !data.candidate) {
          failedCount += 1;
          setBulkRows((prev) =>
            prev.map((r) =>
              r.localId === row.localId
                ? { ...r, importStatus: "error", message: data.error || "Import failed" }
                : r
            )
          );
          continue;
        }

        if (data.merged) {
          mergedCount += 1;
        } else {
          createdCount += 1;
        }
        onCreated(data.candidate as Application, Boolean(data.merged));
        setBulkRows((prev) =>
          prev.map((r) =>
            r.localId === row.localId
              ? {
                  ...r,
                  importStatus: data.merged ? "merged" : "imported",
                  message: data.merged
                    ? `Merged into ${data.candidate.id}`
                    : `Added (${data.candidate.id})`,
                }
              : r
          )
        );
      } catch {
        failedCount += 1;
        setBulkRows((prev) =>
          prev.map((r) =>
            r.localId === row.localId
              ? { ...r, importStatus: "error", message: "Network error" }
              : r
          )
        );
      }
    }

    setBulkImporting(false);
    setBulkSummary(
      `Bulk import finished: ${createdCount} added, ${mergedCount} merged, ${skippedCount} skipped, ${failedCount} failed.`
    );
  }

  const submitCandidate = async (
    dedupeAction: "check" | "merge" | "create_separate",
    mergeTargetReferenceId?: string
  ) => {
    setError(null);
    if (fullName.trim().length < 2) {
      setError("Full Name is required (at least 2 characters).");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setError("A valid Email Address is required.");
      return;
    }

    setSubmitting(true);
    try {
      const form = new FormData();
      form.set("fullName", fullName.trim());
      form.set("email", email.trim());
      if (phone.trim()) form.set("phone", phone.trim());
      if (jobId && jobId !== "__prospect__") {
        form.set("jobId", jobId);
      } else if (customPositionTitle.trim()) {
        form.set("customPositionTitle", customPositionTitle.trim());
      }
      form.set("source", source);
      if (linkedinUrl.trim()) form.set("linkedinUrl", linkedinUrl.trim());
      if (location.trim()) form.set("location", location.trim());
      if (country.trim()) form.set("country", country.trim());
      if (currentRole.trim()) form.set("currentRole", currentRole.trim());
      if (experience.trim()) form.set("experience", experience.trim());
      if (technologies.trim()) form.set("technologies", technologies.trim());
      if (internalNotes.trim()) form.set("internalNotes", internalNotes.trim());
      form.set("dedupeAction", dedupeAction);
      if (mergeTargetReferenceId) {
        form.set("mergeTargetReferenceId", mergeTargetReferenceId);
      }
      if (cvFile) {
        form.set("cv", cvFile);
      }

      const res = await fetch("/api/admin/recruitment/candidates", {
        method: "POST",
        body: form,
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 409 && data.duplicateDetected && Array.isArray(data.duplicates)) {
        setDuplicates(data.duplicates);
        setError(data.error || "Matching candidate found. Choose how to proceed below.");
        return;
      }

      if (!res.ok) {
        setError(data.error || "Unable to save candidate record.");
        return;
      }

      if (data.candidate) {
        setSavedCandidate({
          candidate: data.candidate as Application,
          merged: Boolean(data.merged),
        });
        onCreated(data.candidate as Application, Boolean(data.merged));
      }
    } catch {
      setError("Network error while saving external candidate. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const openJobs = jobs.filter((j) => j.status === "open");
  const otherJobs = jobs.filter((j) => j.status !== "open");
  const readyBulkCount = bulkRows.filter(
    (r) =>
      r.parseStatus === "ready" &&
      r.importStatus === "pending" &&
      r.fullName.trim().length >= 2 &&
      r.email.includes("@")
  ).length;

  return (
    <SlideOver
      open={open}
      onClose={onClose}
      width={720}
      title="Add External Candidates"
      subtitle="Upload a LinkedIn PDF or CV to auto-fill with Gemini AI, or bulk-import up to 25 applicants at once."
    >
      {savedCandidate ? (
        <div
          className="hz-int-card"
          style={{
            borderColor: "rgba(16, 185, 129, 0.35)",
            background: "var(--hz-emerald-soft)",
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
            <CheckCircle2
              size={24}
              style={{ color: "var(--hz-emerald)", flexShrink: 0, marginTop: 2 }}
            />
            <div>
              <div style={{ fontWeight: 700, fontSize: 15.5, color: "var(--hz-text-strong)" }}>
                {savedCandidate.merged
                  ? "Existing Candidate Record Updated"
                  : "External Candidate Added to Recruitment"}
              </div>
              <div style={{ fontSize: 12.5, color: "var(--hz-text-secondary)", marginTop: 4 }}>
                <strong>{savedCandidate.candidate.name}</strong> ({savedCandidate.candidate.email}) ·{" "}
                <code>{savedCandidate.candidate.id}</code>
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
                <StatusBadge
                  tone={CANDIDATE_SOURCE_LABELS[savedCandidate.candidate.source || "linkedin"].tone}
                >
                  {CANDIDATE_SOURCE_LABELS[savedCandidate.candidate.source || "linkedin"].en}
                </StatusBadge>
                <StatusBadge tone="neutral">{savedCandidate.candidate.jobTitle}</StatusBadge>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {canInviteInterview && onInviteInterview ? (
              <button
                type="button"
                className="hz-btn hz-btn-primary"
                onClick={() => {
                  const cand = savedCandidate.candidate;
                  onClose();
                  onInviteInterview(cand);
                }}
              >
                <Calendar size={14} /> Invite to Interview
              </button>
            ) : null}
            {onComposeEmail ? (
              <>
                <button
                  type="button"
                  className="hz-btn hz-btn-secondary"
                  onClick={() => {
                    const cand = savedCandidate.candidate;
                    onClose();
                    onComposeEmail(cand, "application_thank_you");
                  }}
                >
                  <Mail size={14} /> Send Thank You Email
                </button>
                <button
                  type="button"
                  className="hz-btn hz-btn-secondary"
                  onClick={() => {
                    const cand = savedCandidate.candidate;
                    onClose();
                    onComposeEmail(cand, "general_recruitment");
                  }}
                >
                  Compose Custom Email
                </button>
              </>
            ) : null}
            <button type="button" className="hz-btn hz-btn-ghost" onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 15 }}>
          {/* Mode Switcher */}
          <div className="hz-tabs" style={{ width: "100%" }}>
            <button
              type="button"
              className={`hz-tab ${mode === "single" ? "active" : ""}`}
              style={{ flex: 1, justifyContent: "center" }}
              onClick={() => setMode("single")}
            >
              <Sparkles size={13} /> Single Candidate (AI Auto-Fill)
            </button>
            <button
              type="button"
              className={`hz-tab ${mode === "bulk" ? "active" : ""}`}
              style={{ flex: 1, justifyContent: "center" }}
              onClick={() => setMode("bulk")}
            >
              <Files size={13} /> Bulk CV / LinkedIn PDFs (Up to 25)
            </button>
          </div>

          {/* Shared Candidate Source & Job Selection */}
          <div className="hz-int-field">
            <label>Candidate Source</label>
            <div className="hz-rec-pill-row">
              {CANDIDATE_SOURCES.map((src) => (
                <button
                  key={src}
                  type="button"
                  className={`hz-rec-pill ${source === src ? "is-active" : ""}`}
                  onClick={() => setSource(src)}
                >
                  {src === "linkedin" ? <Linkedin size={12} /> : null}
                  {CANDIDATE_SOURCE_LABELS[src].en}
                </button>
              ))}
            </div>
          </div>

          <div className="hz-int-field">
            <label>Position Applied For</label>
            <select
              value={jobId}
              onChange={(e) => {
                setJobId(e.target.value);
                if (email.includes("@")) void checkDuplicates(email, e.target.value);
              }}
            >
              <option value="__prospect__">
                External Prospect — Not yet tied to a specific HIRZEXA job
              </option>
              {openJobs.length > 0 ? (
                <optgroup label="Open HIRZEXA Positions">
                  {openJobs.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.title} ({j.department})
                    </option>
                  ))}
                </optgroup>
              ) : null}
              {otherJobs.length > 0 ? (
                <optgroup label="Draft / Paused / Closed Positions">
                  {otherJobs.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.title} ({j.status})
                    </option>
                  ))}
                </optgroup>
              ) : null}
            </select>
          </div>

          {jobId === "__prospect__" ? (
            <div className="hz-int-field">
              <label>Target Role / Prospect Specialty (optional)</label>
              <input
                type="text"
                value={customPositionTitle}
                onChange={(e) => setCustomPositionTitle(e.target.value)}
                placeholder="e.g., AI Engineering Intern (LinkedIn Applicant)"
              />
            </div>
          ) : null}

          {error ? <div className="hz-int-banner is-error">{error}</div> : null}

          {mode === "single" ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void submitCandidate("check");
              }}
              style={{ display: "flex", flexDirection: "column", gap: 14 }}
            >
              {/* AI Auto-Fill CV Dropzone */}
              <div
                className={`hz-cv-dropzone ${draggingSingle ? "is-dragging" : ""}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDraggingSingle(true);
                }}
                onDragLeave={() => setDraggingSingle(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDraggingSingle(false);
                  const dropped = e.dataTransfer.files?.[0] || null;
                  void handleSingleCvSelected(dropped);
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  style={{ display: "none" }}
                  onChange={(e) => void handleSingleCvSelected(e.target.files?.[0] || null)}
                />
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    flexWrap: "wrap",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div className="hz-cv-drop-icon">
                      {parsingSingle ? (
                        <Loader2 size={17} className="animate-spin" />
                      ) : (
                        <Sparkles size={17} />
                      )}
                    </div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 650, color: "var(--hz-text-strong)" }}>
                        {parsingSingle
                          ? "Extracting candidate details with Gemini AI…"
                          : cvFile
                          ? `${cvFile.name} (${Math.max(1, Math.round(cvFile.size / 1024))} KB)`
                          : "Drop CV or LinkedIn \"Save to PDF\" here to Auto-Fill"}
                      </div>
                      <div style={{ fontSize: 11.5, color: "var(--hz-text-secondary)" }}>
                        Extracts Name, Email, Phone, LinkedIn URL, Role, Country, and Skills automatically
                      </div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      type="button"
                      className="hz-btn hz-btn-secondary hz-btn-sm"
                      disabled={parsingSingle}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <FileUp size={13} /> {cvFile ? "Replace File" : "Choose PDF / DOCX"}
                    </button>
                    {cvFile ? (
                      <button
                        type="button"
                        className="hz-icon-btn"
                        style={{ width: 29, height: 29 }}
                        onClick={() => {
                          setCvFile(null);
                          setParseNotice(null);
                          if (fileInputRef.current) fileInputRef.current.value = "";
                        }}
                        aria-label="Remove CV"
                      >
                        <X size={13} />
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>

              {parseNotice ? (
                <div
                  className={
                    parseNotice.kind === "ok"
                      ? "hz-int-banner is-success"
                      : "hz-int-banner is-warn"
                  }
                >
                  {parseNotice.text}
                </div>
              ) : null}

              {/* Core Identity */}
              <div className="hz-int-form-grid-2">
                <div className="hz-int-field">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Lina Al-Harbi"
                  />
                </div>

                <div className="hz-int-field">
                  <label>Email Address *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setDuplicates([]);
                    }}
                    onBlur={() => void checkDuplicates(email, jobId)}
                    placeholder="candidate@domain.com"
                  />
                </div>
              </div>

              {/* Explicit Deduplication Resolution Card */}
              {checkingDupes ? (
                <div style={{ fontSize: 12, color: "var(--hz-text-muted)" }}>
                  Checking existing recruitment records for duplicates…
                </div>
              ) : duplicates.length > 0 ? (
                <div className="hz-rec-dedupe-card">
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                    <AlertTriangle
                      size={15}
                      style={{ color: "var(--hz-amber)", flexShrink: 0 }}
                    />
                    <strong style={{ fontSize: 13, color: "var(--hz-text-strong)" }}>
                      Existing Candidate Record{duplicates.length > 1 ? "s" : ""} Found for{" "}
                      {email.trim().toLowerCase()}
                    </strong>
                  </div>
                  <p
                    style={{
                      margin: "0 0 10px",
                      fontSize: 12,
                      color: "var(--hz-text-secondary)",
                      lineHeight: 1.5,
                    }}
                  >
                    HIRZEXA never silently combines distinct applications. Choose whether to update
                    an existing record or create a separate application entry:
                  </p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {duplicates.map((dup) => (
                      <div key={dup.referenceId} className="hz-rec-dedupe-row">
                        <div>
                          <div style={{ fontWeight: 650, fontSize: 12.5, color: "var(--hz-text-strong)" }}>
                            {dup.fullName} · <code>{dup.referenceId}</code>
                          </div>
                          <div style={{ fontSize: 11.5, color: "var(--hz-text-secondary)" }}>
                            {dup.jobTitle} · Source: {CANDIDATE_SOURCE_LABELS[dup.source].en} · Stage:{" "}
                            {dup.status}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="hz-btn hz-btn-secondary hz-btn-sm"
                          disabled={submitting}
                          onClick={() => void submitCandidate("merge", dup.referenceId)}
                        >
                          Merge / Update
                        </button>
                      </div>
                    ))}
                  </div>
                  <div style={{ marginTop: 10, display: "flex", justifyContent: "flex-end" }}>
                    <button
                      type="button"
                      className="hz-btn hz-btn-primary hz-btn-sm"
                      disabled={submitting}
                      onClick={() => void submitCandidate("create_separate")}
                    >
                      Create Separate Application
                    </button>
                  </div>
                </div>
              ) : null}

              {/* Contact & Profile Metadata */}
              <div className="hz-int-form-grid-2">
                <div className="hz-int-field">
                  <label>Phone Number (optional)</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+90 555 000 0000"
                  />
                </div>
                <div className="hz-int-field">
                  <label>LinkedIn Profile URL (optional)</label>
                  <input
                    type="url"
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    placeholder="https://www.linkedin.com/in/username"
                  />
                </div>
                <div className="hz-int-field">
                  <label>City / Location (optional)</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g., Istanbul / Riyadh / Remote"
                  />
                </div>
                <div className="hz-int-field">
                  <label>Country (optional)</label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="e.g., Turkey, Saudi Arabia, UAE"
                  />
                </div>
                <div className="hz-int-field">
                  <label>Current Title / Role (optional)</label>
                  <input
                    type="text"
                    value={currentRole}
                    onChange={(e) => setCurrentRole(e.target.value)}
                    placeholder="e.g., Full-Stack Engineer"
                  />
                </div>
                <div className="hz-int-field">
                  <label>Experience Summary (optional)</label>
                  <input
                    type="text"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    placeholder="e.g., 2-3 years"
                  />
                </div>
              </div>

              <div className="hz-int-field">
                <label>Skills &amp; Technologies (auto-extracted when available)</label>
                <input
                  type="text"
                  value={technologies}
                  onChange={(e) => setTechnologies(e.target.value)}
                  placeholder="TypeScript, Next.js, Python, Applied AI..."
                />
              </div>

              <div className="hz-int-field">
                <label>Internal Recruiting Notes (optional)</label>
                <textarea
                  rows={2}
                  value={internalNotes}
                  onChange={(e) => setInternalNotes(e.target.value)}
                  placeholder="LinkedIn message summary, referral context, or screening highlights…"
                />
              </div>

              <div className="hz-int-drawer-footer">
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <button type="button" className="hz-btn hz-btn-secondary" onClick={onClose}>
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="hz-btn hz-btn-primary"
                    disabled={submitting || parsingSingle || !fullName.trim() || !email.trim()}
                  >
                    <UserPlus size={14} />
                    {submitting ? "Saving Candidate…" : "Save External Candidate"}
                  </button>
                </div>
              </div>
            </form>
          ) : (
            /* BULK CV / LINKEDIN PDF DROP MODE */
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div
                className={`hz-cv-dropzone ${draggingBulk ? "is-dragging" : ""}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDraggingBulk(true);
                }}
                onDragLeave={() => setDraggingBulk(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDraggingBulk(false);
                  if (e.dataTransfer.files?.length) {
                    void handleBulkFilesAdded(e.dataTransfer.files);
                  }
                }}
              >
                <input
                  ref={bulkInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    if (e.target.files?.length) {
                      void handleBulkFilesAdded(e.target.files);
                      e.target.value = "";
                    }
                  }}
                />
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    textAlign: "center",
                    gap: 8,
                    padding: "10px 6px",
                  }}
                >
                  <div className="hz-cv-drop-icon">
                    <Upload size={18} />
                  </div>
                  <div style={{ fontSize: 13.5, fontWeight: 650, color: "var(--hz-text-strong)" }}>
                    Drop 1 to 25 CVs or LinkedIn &ldquo;Save to PDF&rdquo; files here
                  </div>
                  <div style={{ fontSize: 12, color: "var(--hz-text-secondary)", maxWidth: 460 }}>
                    Gemini AI parses every file automatically, attaches the PDF to each candidate
                    record, and lets you verify Name / Email before bulk-saving.
                  </div>
                  <button
                    type="button"
                    className="hz-btn hz-btn-secondary hz-btn-sm"
                    onClick={() => bulkInputRef.current?.click()}
                  >
                    <Files size={13} /> Select Multiple PDF / DOCX Files
                  </button>
                </div>
              </div>

              {bulkSummary ? <div className="hz-int-banner is-success">{bulkSummary}</div> : null}

              {bulkRows.length > 0 ? (
                <>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                      flexWrap: "wrap",
                    }}
                  >
                    <span style={{ fontSize: 12.5, fontWeight: 600, color: "var(--hz-text-secondary)" }}>
                      {bulkRows.length} file{bulkRows.length === 1 ? "" : "s"} loaded ·{" "}
                      {readyBulkCount} ready to import
                    </span>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <label style={{ fontSize: 12, color: "var(--hz-text-secondary)" }}>
                        If duplicate email:
                      </label>
                      <select
                        value={bulkDuplicateMode}
                        onChange={(e) => setBulkDuplicateMode(e.target.value as "merge" | "skip")}
                        style={{ width: "auto", minWidth: 165 }}
                      >
                        <option value="merge">Merge &amp; Attach CV</option>
                        <option value="skip">Skip Duplicate</option>
                      </select>
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {bulkRows.map((row) => (
                      <div key={row.localId} className="hz-bulk-row">
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 8,
                            marginBottom: 8,
                          }}
                        >
                          <div style={{ minWidth: 0 }}>
                            <strong
                              style={{
                                fontSize: 12.5,
                                color: "var(--hz-text-strong)",
                                display: "block",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {row.file.name}
                            </strong>
                            <span style={{ fontSize: 11.5, color: "var(--hz-text-muted)" }}>
                              {row.message}
                            </span>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            <StatusBadge
                              tone={
                                row.importStatus === "imported" || row.importStatus === "merged"
                                  ? "emerald"
                                  : row.importStatus === "error" || row.parseStatus === "error"
                                  ? "rose"
                                  : row.parseStatus === "parsing"
                                  ? "amber"
                                  : row.email.includes("@")
                                  ? "blue"
                                  : "amber"
                              }
                            >
                              {row.importStatus !== "pending"
                                ? row.importStatus
                                : row.parseStatus === "ready"
                                ? row.email.includes("@")
                                  ? "Ready"
                                  : "Needs Email"
                                : row.parseStatus}
                            </StatusBadge>
                            <button
                              type="button"
                              className="hz-icon-btn"
                              style={{ width: 28, height: 28 }}
                              disabled={bulkImporting}
                              onClick={() =>
                                setBulkRows((prev) => prev.filter((r) => r.localId !== row.localId))
                              }
                              aria-label="Remove file"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>

                        <div className="hz-int-form-grid-2">
                          <div className="hz-int-field">
                            <label>Full Name *</label>
                            <input
                              value={row.fullName}
                              disabled={row.importStatus !== "pending"}
                              onChange={(e) =>
                                setBulkRows((prev) =>
                                  prev.map((r) =>
                                    r.localId === row.localId
                                      ? { ...r, fullName: e.target.value }
                                      : r
                                  )
                                )
                              }
                              placeholder="Full Legal Name"
                            />
                          </div>
                          <div className="hz-int-field">
                            <label>Email Address *</label>
                            <input
                              type="email"
                              value={row.email}
                              disabled={row.importStatus !== "pending"}
                              onChange={(e) =>
                                setBulkRows((prev) =>
                                  prev.map((r) =>
                                    r.localId === row.localId
                                      ? { ...r, email: e.target.value }
                                      : r
                                  )
                                )
                              }
                              placeholder="candidate@domain.com"
                            />
                          </div>
                        </div>

                        {(row.currentRole || row.linkedinUrl || row.technologies) ? (
                          <div
                            style={{
                              marginTop: 8,
                              fontSize: 11.5,
                              color: "var(--hz-text-secondary)",
                              display: "flex",
                              gap: 10,
                              flexWrap: "wrap",
                            }}
                          >
                            {row.currentRole ? <span>Role: {row.currentRole}</span> : null}
                            {row.country ? <span>Country: {row.country}</span> : null}
                            {row.linkedinUrl ? <span>LinkedIn detected</span> : null}
                            {row.technologies ? <span>Skills: {row.technologies.slice(0, 60)}</span> : null}
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </>
              ) : null}

              <div className="hz-int-drawer-footer">
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <button type="button" className="hz-btn hz-btn-secondary" onClick={onClose}>
                    Close
                  </button>
                  <button
                    type="button"
                    className="hz-btn hz-btn-primary"
                    disabled={bulkImporting || readyBulkCount === 0}
                    onClick={() => void handleBulkImportSubmit()}
                  >
                    <UserPlus size={14} />
                    {bulkImporting
                      ? "Importing Candidates…"
                      : `Import Ready Candidates (${readyBulkCount})`}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </SlideOver>
  );
}
