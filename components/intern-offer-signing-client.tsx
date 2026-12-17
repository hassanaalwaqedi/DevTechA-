"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Download,
  Eraser,
  FileSignature,
  GraduationCap,
  PenTool,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { HIRZEXA_BRAND } from "@/lib/brand";
import { formatLongDate } from "@/lib/certificates/generator";
import type { PublicOfferView } from "@/lib/offers/types";

function compBadgeText(type: "unpaid" | "stipend" | "paid", note: string | null): string {
  if (type === "unpaid") return "Unpaid Educational Internship";
  if (type === "stipend") return note ? `Stipend — ${note}` : "Stipend Internship";
  return note ? `Paid — ${note}` : "Paid Internship";
}

export function InternOfferSigningClient({
  token,
  initialView,
}: {
  token: string;
  initialView: PublicOfferView;
}) {
  const [view, setView] = useState<PublicOfferView>(initialView);
  const offer = view.offer;

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedNdaIp, setAcceptedNdaIp] = useState(false);
  const [internSignedName, setInternSignedName] = useState(offer?.internFullName || "");
  const [hasDrawnSignature, setHasDrawnSignature] = useState(false);

  const [isUniversityStudent, setIsUniversityStudent] = useState(false);
  const [universityName, setUniversityName] = useState("");
  const [universityMajor, setUniversityMajor] = useState("");
  const [universityStudentId, setUniversityStudentId] = useState("");
  const [universityCoordinatorName, setUniversityCoordinatorName] = useState("");
  const [universityCoordinatorEmail, setUniversityCoordinatorEmail] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  const resetCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawnSignature(false);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.strokeStyle = "#111114";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }, [view.state]);

  function getPoint(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    drawingRef.current = true;
    setHasDrawnSignature(true);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  }

  function handlePointerUp(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    canvasRef.current?.releasePointerCapture(e.pointerId);
  }

  function handleGenerateTypedSignature() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const text = internSignedName.trim() || offer?.internFullName || "Intern Signature";
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.fillStyle = "#111114";
    ctx.font = "italic 34px Georgia, 'Times New Roman', serif";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 24, canvas.height / 2);
    ctx.strokeStyle = "#111114";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(22, canvas.height / 2 + 22);
    ctx.lineTo(Math.min(canvas.width - 24, 30 + ctx.measureText(text).width), canvas.height / 2 + 20);
    ctx.stroke();
    ctx.restore();
    setHasDrawnSignature(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!acceptedTerms || !acceptedNdaIp) {
      setError("Please review and check both agreement checkboxes before signing.");
      return;
    }
    if (!hasDrawnSignature || !canvasRef.current) {
      setError("Please draw or generate your signature in the signature box.");
      return;
    }
    const signatureDataUrl = canvasRef.current.toDataURL("image/png");

    setSubmitting(true);
    try {
      const res = await fetch(`/api/intern/offer/${encodeURIComponent(token)}/sign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          acceptedTerms: true,
          acceptedNdaIp: true,
          internSignedName: internSignedName.trim(),
          signatureDataUrl,
          isUniversityStudent,
          universityName: isUniversityStudent ? universityName.trim() : null,
          universityMajor: isUniversityStudent ? universityMajor.trim() || null : null,
          universityStudentId: isUniversityStudent ? universityStudentId.trim() || null : null,
          universityCoordinatorName: isUniversityStudent
            ? universityCoordinatorName.trim()
            : null,
          universityCoordinatorEmail: isUniversityStudent
            ? universityCoordinatorEmail.trim()
            : null,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not submit your signature. Please check all fields.");
        return;
      }
      setView({ state: data.state, offer: data.offer });
    } catch {
      setError("Network error while submitting your agreement. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#faf7f2",
        color: "#141417",
        padding: "40px 18px 64px",
        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
    >
      <div style={{ maxWidth: 820, margin: "0 auto" }}>
        {/* Header Branding */}
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            paddingBottom: 20,
            borderBottom: "1px solid rgba(20,20,23,0.1)",
            marginBottom: 28,
          }}
        >
          <Link
            href="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              textDecoration: "none",
              color: "#141417",
              fontWeight: 700,
              letterSpacing: "0.08em",
              fontSize: 15,
            }}
          >
            <Image src={HIRZEXA_BRAND.mark} alt="HIRZEXA" width={28} height={28} />
            <span>HIRZEXA</span>
          </Link>
          <span
            style={{
              fontSize: 11.5,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "#5c5c63",
              fontWeight: 600,
            }}
          >
            Global Internship Onboarding
          </span>
        </header>

        {view.state === "not_found" || !offer ? (
          <section
            style={{
              background: "#ffffff",
              borderRadius: 16,
              border: "1px solid rgba(20,20,23,0.1)",
              padding: "32px 28px",
            }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "6px 12px",
                borderRadius: 999,
                background: "#71717a1a",
                color: "#3f3f46",
                fontSize: 12.5,
                fontWeight: 700,
                marginBottom: 14,
              }}
            >
              <ShieldAlert size={15} /> LINK NOT FOUND
            </div>
            <h1 style={{ margin: "0 0 8px", fontSize: 24, fontWeight: 700 }}>
              Internship Offer Link Invalid
            </h1>
            <p style={{ margin: 0, color: "#52525b", fontSize: 14.5, lineHeight: 1.6 }}>
              This invitation link could not be located. Please contact HIRZEXA Talent Operations at{" "}
              <a href="mailto:careers@hirzexa.com" style={{ color: "#141417" }}>
                careers@hirzexa.com
              </a>{" "}
              to request a fresh invitation link.
            </p>
          </section>
        ) : view.state === "revoked" ? (
          <section
            style={{
              background: "#ffffff",
              borderRadius: 16,
              border: "1px solid rgba(20,20,23,0.1)",
              padding: "32px 28px",
            }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "6px 12px",
                borderRadius: 999,
                background: "#dc262618",
                color: "#b91c1c",
                fontSize: 12.5,
                fontWeight: 700,
                marginBottom: 14,
              }}
            >
              <XCircle size={15} /> OFFER WITHDRAWN
            </div>
            <h1 style={{ margin: "0 0 8px", fontSize: 24, fontWeight: 700 }}>
              Offer {offer.offerNumber} Is No Longer Active
            </h1>
            <p style={{ margin: 0, color: "#52525b", fontSize: 14.5, lineHeight: 1.6 }}>
              This internship offer has been withdrawn or replaced. Contact{" "}
              <a href="mailto:careers@hirzexa.com" style={{ color: "#141417" }}>
                careers@hirzexa.com
              </a>{" "}
              if you have questions.
            </p>
          </section>
        ) : view.state === "expired" ? (
          <section
            style={{
              background: "#ffffff",
              borderRadius: 16,
              border: "1px solid rgba(20,20,23,0.1)",
              padding: "32px 28px",
            }}
          >
            <h1 style={{ margin: "0 0 8px", fontSize: 24, fontWeight: 700 }}>
              Signing Link Expired ({offer.offerNumber})
            </h1>
            <p style={{ margin: 0, color: "#52525b", fontSize: 14.5, lineHeight: 1.6 }}>
              This secure signing invitation expired on {formatLongDate(offer.tokenExpiresAt.slice(0, 10))}.
              Please contact HIRZEXA HR at{" "}
              <a href="mailto:careers@hirzexa.com" style={{ color: "#141417" }}>
                careers@hirzexa.com
              </a>{" "}
              for a refreshed link.
            </p>
          </section>
        ) : view.state === "already_signed" ? (
          <section
            style={{
              background: "#ffffff",
              borderRadius: 16,
              border: "1px solid rgba(20,20,23,0.1)",
              padding: "32px 28px",
              boxShadow: "0 12px 32px rgba(20,20,23,0.05)",
            }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "6px 14px",
                borderRadius: 999,
                background: "#16a34a16",
                color: "#15803d",
                fontSize: 12.5,
                fontWeight: 700,
                marginBottom: 16,
              }}
            >
              <CheckCircle2 size={16} /> INTERNSHIP AGREEMENT SIGNED
            </div>
            <h1 style={{ margin: "0 0 8px", fontSize: 26, fontWeight: 700 }}>
              Welcome to HIRZEXA, {offer.internSignedName || offer.internFullName}
            </h1>
            <p style={{ margin: "0 0 22px", color: "#52525b", fontSize: 14.5, lineHeight: 1.6 }}>
              Your Internship Offer &amp; Confidentiality Agreement ({offer.offerNumber}) was
              executed on{" "}
              <strong>
                {offer.internSignedAt ? offer.internSignedAt.slice(0, 19).replace("T", " ") : "record"} UTC
              </strong>
              .
            </p>

            {offer.signedAgreementSha256 ? (
              <div
                style={{
                  padding: "12px 14px",
                  borderRadius: 10,
                  background: "#f4f4f5",
                  fontSize: 12,
                  color: "#3f3f46",
                  marginBottom: 20,
                  wordBreak: "break-all",
                }}
              >
                <strong>PDF SHA-256 Fingerprint:</strong>{" "}
                <code>{offer.signedAgreementSha256}</code>
              </div>
            ) : null}

            {offer.isUniversityStudent && offer.universityName ? (
              <div
                style={{
                  padding: "14px 16px",
                  borderRadius: 10,
                  border: "1px solid rgba(20,20,23,0.1)",
                  background: "#fafaf9",
                  fontSize: 13.5,
                  marginBottom: 22,
                }}
              >
                <strong>University Coordination Recorded:</strong> {offer.universityName}
                <div style={{ fontSize: 12.5, color: "#52525b", marginTop: 4 }}>
                  Coordinator: {offer.universityCoordinatorName} ({offer.universityCoordinatorEmail})
                </div>
              </div>
            ) : null}

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <a
                href={`/api/intern/offer/${encodeURIComponent(token)}/pdf?kind=signed`}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "11px 18px",
                  borderRadius: 10,
                  background: "#141417",
                  color: "#ffffff",
                  fontWeight: 600,
                  fontSize: 13.5,
                  textDecoration: "none",
                }}
              >
                <Download size={15} /> Download Signed Agreement PDF
              </a>
              {offer.isUniversityStudent ? (
                <a
                  href={`/api/intern/offer/${encodeURIComponent(token)}/pdf?kind=university`}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "11px 18px",
                    borderRadius: 10,
                    background: "#ffffff",
                    border: "1px solid rgba(20,20,23,0.16)",
                    color: "#141417",
                    fontWeight: 600,
                    fontSize: 13.5,
                    textDecoration: "none",
                  }}
                >
                  <GraduationCap size={15} /> University Confirmation Letter PDF
                </a>
              ) : null}
            </div>
          </section>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: "grid", gap: 20 }}>
            {/* Top Offer Summary Card */}
            <section
              style={{
                background: "#ffffff",
                borderRadius: 16,
                border: "1px solid rgba(20,20,23,0.1)",
                padding: "28px 26px",
                boxShadow: "0 12px 32px rgba(20,20,23,0.04)",
              }}
            >
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "4px 10px",
                  borderRadius: 999,
                  background: "#141417",
                  color: "#ffffff",
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: "0.06em",
                  marginBottom: 12,
                }}
              >
                <FileSignature size={13} /> {offer.offerNumber}
              </div>
              <h1 style={{ margin: "0 0 6px", fontSize: 27, fontWeight: 700, lineHeight: 1.2 }}>
                Internship Offer &amp; Agreement
              </h1>
              <p style={{ margin: "0 0 22px", color: "#52525b", fontSize: 14.5 }}>
                Prepared for <strong>{offer.internFullName}</strong> ({offer.internEmail})
              </p>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                  gap: 12,
                  padding: 16,
                  borderRadius: 12,
                  background: "#f7f6f2",
                  border: "1px solid rgba(20,20,23,0.08)",
                }}
              >
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#71717a", textTransform: "uppercase" }}>
                    Position &amp; Department
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 14, marginTop: 3 }}>
                    {offer.positionTitle}
                  </div>
                  <div style={{ fontSize: 12.5, color: "#52525b" }}>{offer.department}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#71717a", textTransform: "uppercase" }}>
                    Internship Period
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 14, marginTop: 3 }}>
                    {formatLongDate(offer.internshipStartDate)} —{" "}
                    {formatLongDate(offer.internshipEndDate)}
                  </div>
                  <div style={{ fontSize: 12.5, color: "#52525b" }}>{offer.durationLabel}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#71717a", textTransform: "uppercase" }}>
                    Schedule &amp; Work Mode
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 14, marginTop: 3, textTransform: "capitalize" }}>
                    {offer.workMode} · {offer.weeklyHours} hrs/week
                  </div>
                  <div style={{ fontSize: 12.5, color: "#52525b" }}>
                    Supervisor: {offer.supervisorName || "HIRZEXA Lead"}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#71717a", textTransform: "uppercase" }}>
                    Compensation Terms
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 14, marginTop: 3, color: "#141417" }}>
                    {compBadgeText(offer.compensationType, offer.compensationNote)}
                  </div>
                </div>
              </div>
            </section>

            {/* Legal Clauses */}
            <section
              style={{
                background: "#ffffff",
                borderRadius: 16,
                border: "1px solid rgba(20,20,23,0.1)",
                padding: "24px 26px",
              }}
            >
              <h2 style={{ margin: "0 0 14px", fontSize: 17, fontWeight: 700 }}>
                Program Terms, Confidentiality (NDA) &amp; IP Agreement
              </h2>
              <div style={{ display: "grid", gap: 14 }}>
                {offer.clauses.map((c) => (
                  <div
                    key={c.number}
                    style={{
                      paddingBottom: 12,
                      borderBottom: "1px solid rgba(20,20,23,0.07)",
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 4 }}>
                      {c.number}. {c.title}
                    </div>
                    <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6, color: "#3f3f46" }}>
                      {c.body}
                    </p>
                  </div>
                ))}
              </div>

              <div style={{ display: "grid", gap: 10, marginTop: 18 }}>
                <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 13.5, cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    style={{ width: 17, height: 17, marginTop: 2 }}
                  />
                  <span>
                    I have read and accept all Internship Offer &amp; Compensation Terms (including{" "}
                    <strong>
                      {compBadgeText(offer.compensationType, offer.compensationNote)}
                    </strong>
                    ).
                  </span>
                </label>
                <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 13.5, cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={acceptedNdaIp}
                    onChange={(e) => setAcceptedNdaIp(e.target.checked)}
                    style={{ width: 17, height: 17, marginTop: 2 }}
                  />
                  <span>
                    I agree to the Confidentiality (NDA), Intellectual Property Assignment, and
                    Completion Evaluation terms.
                  </span>
                </label>
              </div>
            </section>

            {/* University Coordinator Capture */}
            <section
              style={{
                background: "#ffffff",
                borderRadius: 16,
                border: "1px solid rgba(20,20,23,0.1)",
                padding: "24px 26px",
              }}
            >
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  cursor: "pointer",
                  fontWeight: 700,
                  fontSize: 15,
                }}
              >
                <input
                  type="checkbox"
                  checked={isUniversityStudent}
                  onChange={(e) => setIsUniversityStudent(e.target.checked)}
                  style={{ width: 18, height: 18 }}
                />
                <GraduationCap size={18} />
                <span>
                  I am a university student and need university internship coordinator documentation
                </span>
              </label>

              {isUniversityStudent ? (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                    gap: 12,
                    marginTop: 16,
                    paddingTop: 16,
                    borderTop: "1px solid rgba(20,20,23,0.08)",
                  }}
                >
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                      University Name *
                    </label>
                    <input
                      required={isUniversityStudent}
                      value={universityName}
                      onChange={(e) => setUniversityName(e.target.value)}
                      placeholder="e.g. Istanbul Technical University"
                      style={{
                        width: "100%",
                        padding: "9px 11px",
                        borderRadius: 8,
                        border: "1px solid rgba(20,20,23,0.18)",
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                      Department / Major
                    </label>
                    <input
                      value={universityMajor}
                      onChange={(e) => setUniversityMajor(e.target.value)}
                      placeholder="e.g. Computer Engineering"
                      style={{
                        width: "100%",
                        padding: "9px 11px",
                        borderRadius: 8,
                        border: "1px solid rgba(20,20,23,0.18)",
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                      University Student ID (optional)
                    </label>
                    <input
                      value={universityStudentId}
                      onChange={(e) => setUniversityStudentId(e.target.value)}
                      placeholder="e.g. 150210000"
                      style={{
                        width: "100%",
                        padding: "9px 11px",
                        borderRadius: 8,
                        border: "1px solid rgba(20,20,23,0.18)",
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                      University Coordinator / Advisor Name *
                    </label>
                    <input
                      required={isUniversityStudent}
                      value={universityCoordinatorName}
                      onChange={(e) => setUniversityCoordinatorName(e.target.value)}
                      placeholder="Dr. / Prof. Coordinator Name"
                      style={{
                        width: "100%",
                        padding: "9px 11px",
                        borderRadius: 8,
                        border: "1px solid rgba(20,20,23,0.18)",
                      }}
                    />
                  </div>
                  <div style={{ gridColumn: "1 / -1" }}>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                      University Coordinator Official Email *
                    </label>
                    <input
                      required={isUniversityStudent}
                      type="email"
                      value={universityCoordinatorEmail}
                      onChange={(e) => setUniversityCoordinatorEmail(e.target.value)}
                      placeholder="coordinator@university.edu"
                      style={{
                        width: "100%",
                        padding: "9px 11px",
                        borderRadius: 8,
                        border: "1px solid rgba(20,20,23,0.18)",
                      }}
                    />
                  </div>
                </div>
              ) : null}
            </section>

            {/* Electronic Signature Pad */}
            <section
              style={{
                background: "#ffffff",
                borderRadius: 16,
                border: "1px solid rgba(20,20,23,0.1)",
                padding: "24px 26px",
              }}
            >
              <h2 style={{ margin: "0 0 14px", fontSize: 17, fontWeight: 700 }}>
                Electronic Signature
              </h2>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: 12.5, fontWeight: 600, marginBottom: 5 }}>
                  Type Your Full Legal Name *
                </label>
                <input
                  required
                  value={internSignedName}
                  onChange={(e) => setInternSignedName(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: 8,
                    border: "1px solid rgba(20,20,23,0.18)",
                    fontSize: 14,
                  }}
                />
              </div>

              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 6,
                    flexWrap: "wrap",
                    gap: 8,
                  }}
                >
                  <label style={{ fontSize: 12.5, fontWeight: 600 }}>
                    Draw Your Signature Below *
                  </label>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      type="button"
                      onClick={handleGenerateTypedSignature}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                        padding: "5px 10px",
                        borderRadius: 7,
                        border: "1px solid rgba(20,20,23,0.18)",
                        background: "#ffffff",
                        fontSize: 12,
                        cursor: "pointer",
                      }}
                    >
                      <PenTool size={12} /> Auto-Sign from Name
                    </button>
                    <button
                      type="button"
                      onClick={resetCanvas}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                        padding: "5px 10px",
                        borderRadius: 7,
                        border: "1px solid rgba(20,20,23,0.18)",
                        background: "#ffffff",
                        fontSize: 12,
                        cursor: "pointer",
                      }}
                    >
                      <Eraser size={12} /> Clear
                    </button>
                  </div>
                </div>
                <canvas
                  ref={canvasRef}
                  width={720}
                  height={160}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  style={{
                    width: "100%",
                    height: 150,
                    background: "#fafaf9",
                    border: "1.5px dashed rgba(20,20,23,0.22)",
                    borderRadius: 10,
                    touchAction: "none",
                    cursor: "crosshair",
                  }}
                />
              </div>

              {error ? (
                <div
                  role="alert"
                  style={{
                    marginTop: 14,
                    padding: "10px 13px",
                    borderRadius: 9,
                    background: "#fef2f2",
                    border: "1px solid #fecaca",
                    color: "#b91c1c",
                    fontSize: 13,
                  }}
                >
                  {error}
                </div>
              ) : null}

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 12,
                  marginTop: 20,
                  paddingTop: 16,
                  borderTop: "1px solid rgba(20,20,23,0.08)",
                }}
              >
                <a
                  href={`/api/intern/offer/${encodeURIComponent(token)}/pdf?kind=offer`}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: 13,
                    color: "#3f3f46",
                    textDecoration: "none",
                  }}
                >
                  <Download size={14} /> Preview Offer PDF
                </a>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "12px 22px",
                    borderRadius: 10,
                    border: 0,
                    background: "#141417",
                    color: "#ffffff",
                    fontWeight: 600,
                    fontSize: 14,
                    cursor: submitting ? "not-allowed" : "pointer",
                    opacity: submitting ? 0.65 : 1,
                  }}
                >
                  <FileSignature size={16} />
                  {submitting ? "Executing Agreement…" : "Sign & Accept Internship Offer"}
                </button>
              </div>
            </section>
          </form>
        )}
      </div>
    </main>
  );
}
