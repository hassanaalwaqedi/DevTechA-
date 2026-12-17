import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { CheckCircle2, ShieldAlert, XCircle } from "lucide-react";
import { HIRZEXA_BRAND } from "@/lib/brand";
import { formatLongDate } from "@/lib/certificates/generator";
import { verifyCertificatePublic } from "@/lib/certificates/service";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ certificateId: string }>;
}): Promise<Metadata> {
  const { certificateId } = await params;
  return {
    title: `Verify Certificate ${certificateId.toUpperCase()} — HIRZEXA`,
    description: "Official HIRZEXA Global Internship Program credential verification.",
    robots: { index: false, follow: false },
  };
}

export default async function PublicCertificateVerificationPage({
  params,
}: {
  params: Promise<{ certificateId: string }>;
}) {
  const { certificateId } = await params;
  const result = await verifyCertificatePublic(certificateId);
  const cert = result.certificate;

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#faf7f2",
        color: "#141417",
        padding: "48px 20px",
        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
    >
      <div style={{ maxWidth: 720, margin: "0 auto" }}>
        {/* Header Branding */}
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            paddingBottom: 24,
            borderBottom: "1px solid #14141718",
            marginBottom: 32,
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
          <span style={{ fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase", color: "#5c5c63" }}>
            Credential Verification
          </span>
        </header>

        {/* Verification Status Banner */}
        <section
          style={{
            background: "#ffffff",
            borderRadius: 16,
            border: "1px solid #1414171a",
            padding: "32px 28px",
            boxShadow: "0 12px 32px rgba(20,20,23,0.05)",
          }}
        >
          {result.state === "VALID" && cert ? (
            <>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "6px 14px",
                  borderRadius: 999,
                  background: "#16a34a16",
                  color: "#15803d",
                  fontSize: 13,
                  fontWeight: 700,
                  marginBottom: 16,
                }}
              >
                <CheckCircle2 size={16} /> VALID CREDENTIAL
              </div>
              <h1 style={{ margin: "0 0 6px", fontSize: 30, fontWeight: 700, lineHeight: 1.2 }}>
                {cert.internFullName}
              </h1>
              <p style={{ margin: "0 0 24px", fontSize: 15, color: "#52525b" }}>
                {cert.certificateTypeLabel} — Issued by {cert.issuingAuthority}
              </p>
            </>
          ) : result.state === "REVOKED" && cert ? (
            <>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "6px 14px",
                  borderRadius: 999,
                  background: "#dc262618",
                  color: "#b91c1c",
                  fontSize: 13,
                  fontWeight: 700,
                  marginBottom: 16,
                }}
              >
                <XCircle size={16} /> REVOKED CREDENTIAL
              </div>
              <h1 style={{ margin: "0 0 6px", fontSize: 28, fontWeight: 700 }}>
                {cert.internFullName}
              </h1>
              <p style={{ margin: "0 0 24px", fontSize: 14.5, color: "#991b1b" }}>
                This certificate ({cert.certificateNumber}) was revoked on{" "}
                {cert.revokedAt ? formatLongDate(cert.revokedAt.slice(0, 10)) : "record"} and is no longer valid.
              </p>
            </>
          ) : (
            <>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "6px 14px",
                  borderRadius: 999,
                  background: "#71717a1a",
                  color: "#3f3f46",
                  fontSize: 13,
                  fontWeight: 700,
                  marginBottom: 16,
                }}
              >
                <ShieldAlert size={16} /> NOT FOUND
              </div>
              <h1 style={{ margin: "0 0 8px", fontSize: 26, fontWeight: 700 }}>
                Certificate Record Not Found
              </h1>
              <p style={{ margin: 0, fontSize: 14.5, color: "#52525b", lineHeight: 1.6 }}>
                No official HIRZEXA certificate matches identifier{" "}
                <strong style={{ fontFamily: "monospace" }}>{result.certificateNumber || "—"}</strong>.
                Please double-check the Certificate ID printed on the document.
              </p>
            </>
          )}

          {cert ? (
            <dl
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "18px 24px",
                margin: 0,
                paddingTop: 20,
                borderTop: "1px solid #14141714",
              }}
            >
              <div>
                <dt style={{ fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.06em", color: "#71717a" }}>
                  Certificate ID
                </dt>
                <dd style={{ margin: "4px 0 0", fontFamily: "monospace", fontWeight: 700, fontSize: 15 }}>
                  {cert.certificateNumber}
                </dd>
              </div>
              <div>
                <dt style={{ fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.06em", color: "#71717a" }}>
                  Certificate Type
                </dt>
                <dd style={{ margin: "4px 0 0", fontWeight: 600, fontSize: 14.5 }}>
                  {cert.certificateTypeLabel}
                </dd>
              </div>
              {cert.department ? (
                <div>
                  <dt style={{ fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.06em", color: "#71717a" }}>
                    Department
                  </dt>
                  <dd style={{ margin: "4px 0 0", fontWeight: 600, fontSize: 14.5 }}>
                    {cert.department}
                    {cert.position ? ` · ${cert.position}` : ""}
                  </dd>
                </div>
              ) : null}
              <div>
                <dt style={{ fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.06em", color: "#71717a" }}>
                  Internship Period
                </dt>
                <dd style={{ margin: "4px 0 0", fontWeight: 600, fontSize: 14.5 }}>
                  {formatLongDate(cert.internshipStartDate)} – {formatLongDate(cert.internshipEndDate)}
                  <div style={{ fontSize: 12.5, color: "#71717a", fontWeight: 400 }}>
                    Duration: {cert.durationLabel}
                  </div>
                </dd>
              </div>
              <div>
                <dt style={{ fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.06em", color: "#71717a" }}>
                  Issue Date
                </dt>
                <dd style={{ margin: "4px 0 0", fontWeight: 600, fontSize: 14.5 }}>
                  {formatLongDate(cert.issueDate)}
                </dd>
              </div>
              <div>
                <dt style={{ fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.06em", color: "#71717a" }}>
                  Issuing Authority
                </dt>
                <dd style={{ margin: "4px 0 0", fontWeight: 600, fontSize: 14.5 }}>
                  {cert.issuingAuthority}
                </dd>
              </div>
              {cert.competencies.length > 0 ? (
                <div style={{ gridColumn: "1 / -1" }}>
                  <dt style={{ fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.06em", color: "#71717a" }}>
                    Verified Competencies
                  </dt>
                  <dd style={{ margin: "8px 0 0", display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {cert.competencies.map((skill) => (
                      <span
                        key={skill}
                        style={{
                          padding: "4px 10px",
                          borderRadius: 999,
                          background: "#f4f1ec",
                          border: "1px solid #14141718",
                          fontSize: 12.5,
                          fontWeight: 500,
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                  </dd>
                </div>
              ) : null}
              {cert.finalProject ? (
                <div style={{ gridColumn: "1 / -1" }}>
                  <dt style={{ fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.06em", color: "#71717a" }}>
                    Documented Final Project
                  </dt>
                  <dd style={{ margin: "4px 0 0", fontSize: 14.5, fontWeight: 600 }}>
                    {cert.finalProject}
                  </dd>
                </div>
              ) : null}
              <div style={{ gridColumn: "1 / -1", paddingTop: 10, borderTop: "1px solid #14141710", fontSize: 12, color: "#71717a" }}>
                Document Integrity Fingerprint (SHA-256 prefix):{" "}
                <span style={{ fontFamily: "monospace" }}>{cert.pdfSha256Prefix}…</span>
              </div>
            </dl>
          ) : null}
        </section>

        {/* Corporate Legal Qualification Footer */}
        <footer style={{ marginTop: 24, fontSize: 12, color: "#71717a", lineHeight: 1.6, textAlign: "center" }}>
          This certificate is issued by HIRZEXA as a professional record of internship engagement under
          the HIRZEXA Global Internship Program. It does not represent government, university, or
          third-party academic accreditation.
        </footer>
      </div>
    </main>
  );
}
