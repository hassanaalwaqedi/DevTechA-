/**
 * HIRZEXA — Global Internship Certificate Management System
 * Comprehensive 18-case automated verification suite (zero real intern data).
 *
 * Run: npm run test:certificates
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { PDFDocument } from "pdf-lib";

const repoRoot = process.cwd();
const sandboxDir = await mkdtemp(join(tmpdir(), "hirzexa-certs-test-"));

// Force isolated offline local store inside temp sandbox (never touches real Supabase or repo .data)
process.env.HIRZEXA_ALLOW_LOCAL_FALLBACK = "true";
delete process.env.NEXT_PUBLIC_SUPABASE_URL;
delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "server-only") {
      return { url: "data:text/javascript,", shortCircuit: true };
    }
    if (
      specifier === "next/headers" ||
      specifier === "next/navigation" ||
      specifier === "next/server"
    ) {
      return nextResolve(`${specifier}.js`, context);
    }
    if (specifier.startsWith("@/")) {
      const rel = specifier.slice(2);
      const candidates = [
        resolve(repoRoot, `${rel}.ts`),
        resolve(repoRoot, `${rel}.tsx`),
        resolve(repoRoot, rel, "index.ts"),
      ];
      for (const c of candidates) {
        if (existsSync(c)) {
          return nextResolve(pathToFileURL(c).href, context);
        }
      }
    }
    if (specifier.startsWith("./") || specifier.startsWith("../")) {
      if (context.parentURL?.startsWith("file://")) {
        const parentDir = resolve(new URL(".", context.parentURL).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
        const base = resolve(parentDir, specifier);
        for (const ext of [".ts", ".tsx", "/index.ts"]) {
          if (existsSync(`${base}${ext}`)) {
            return nextResolve(pathToFileURL(`${base}${ext}`).href, context);
          }
        }
      }
    }
    return nextResolve(specifier, context);
  },
});

// Copy official HIRZEXA brand mark into sandbox public dir so PDF renderer embeds real brand asset
await mkdir(join(sandboxDir, "public", "brand", "v2"), { recursive: true });
await mkdir(join(sandboxDir, ".data", "intelligence"), { recursive: true });
const { copyFile } = await import("node:fs/promises");
const brandSrc = join(repoRoot, "public", "brand", "v2", "hirzexa-mark.png");
if (existsSync(brandSrc)) {
  await copyFile(brandSrc, join(sandboxDir, "public", "brand", "v2", "hirzexa-mark.png"));
}
const sigSrc = join(repoRoot, "public", "brand", "v2", "founder-signature.png");
if (existsSync(sigSrc)) {
  await copyFile(sigSrc, join(sandboxDir, "public", "brand", "v2", "founder-signature.png"));
}

// Switch cwd to temp sandbox BEFORE importing store/service modules
process.chdir(sandboxDir);

// Seed synthetic (non-real) intern fixtures
const syntheticEvaluations = [
  {
    id: "eval-001",
    employee_id: "emp-001",
    intern_full_name: "Fixture Candidate Alpha",
    intern_email: "fixture.alpha@example.invalid",
    department: "AI Engineering",
    position_title: "Machine Learning Intern",
    supervisor_name: "Dr. Synthetic Lead",
    supervisor_confirmed: true,
    evaluation_score: 92,
    competencies: ["TypeScript", "Next.js", "LLM Evaluation", "PostgreSQL"],
    final_project_title: "Automated Evaluation Benchmark Pipeline",
    project_submitted: true,
    project_required: true,
  },
  {
    id: "eval-dup-1",
    employee_id: "emp-dup-1",
    intern_full_name: "Fixture Duplicate Name",
    intern_email: "dup.one@example.invalid",
    department: "Backend Systems",
    position_title: "Backend Intern",
    supervisor_name: "Lead One",
    supervisor_confirmed: true,
    evaluation_score: 88,
    competencies: ["Node.js", "SQL"],
    final_project_title: "Queue Reliability Harness",
    project_submitted: true,
    project_required: true,
  },
  {
    id: "eval-dup-2",
    employee_id: "emp-dup-2",
    intern_full_name: "Fixture Duplicate Name",
    intern_email: "dup.two@example.invalid",
    department: "Product Design",
    position_title: "UI/UX Intern",
    supervisor_name: "Lead Two",
    supervisor_confirmed: true,
    evaluation_score: 85,
    competencies: ["Design Systems", "Accessibility"],
    final_project_title: "Design Token Specification",
    project_submitted: true,
    project_required: false,
  },
  {
    id: "eval-no-project",
    employee_id: "emp-no-proj",
    intern_full_name: "Fixture Missing Project",
    intern_email: "noproj@example.invalid",
    department: "Data Engineering",
    position_title: "Data Intern",
    supervisor_name: "Data Lead",
    supervisor_confirmed: true,
    evaluation_score: 84,
    competencies: ["Python", "ETL"],
    final_project_title: null,
    project_submitted: false,
    project_required: true,
  },
  {
    id: "eval-no-score",
    employee_id: "emp-no-score",
    intern_full_name: "Fixture Missing Evaluation",
    intern_email: "noscore@example.invalid",
    department: "Operations",
    position_title: "Operations Intern",
    supervisor_name: "Ops Lead",
    supervisor_confirmed: true,
    evaluation_score: null,
    competencies: [],
    final_project_title: null,
    project_submitted: false,
    project_required: false,
  },
];

await writeFile(
  join(sandboxDir, ".data", "intelligence", "intern-evaluations.json"),
  JSON.stringify(syntheticEvaluations, null, 2),
  "utf8"
);

const rbac = await import("@/lib/rbac");
const gen = await import("@/lib/certificates/generator");
const qr = await import("@/lib/certificates/qr");
const svc = await import("@/lib/certificates/service");
const audit = await import("@/lib/intelligence/audit");

function makeActor(roleKey) {
  const tpl = rbac.ROLE_TEMPLATES[roleKey];
  return {
    id: `actor-${roleKey}`,
    employeeId: `emp-${roleKey}`,
    email: `${roleKey}@example.invalid`,
    fullName: `Synthetic ${tpl.label}`,
    department: "HR & Operations",
    roleKey,
    roleLabel: tpl.label,
    status: "active",
    scope: tpl.defaultScope,
    permissions: rbac.resolveEffectivePermissions(roleKey),
    mfaEnrolled: true,
    sessionVersion: 1,
    isSuperAdmin: roleKey === "super_admin",
  };
}

const superAdmin = makeActor("super_admin");
const results = [];

async function runTest(num, name, fn) {
  try {
    await fn();
    results.push({ num, name, ok: true });
    console.log(`[PASS] ${String(num).padStart(2, "0")}. ${name}`);
  } catch (err) {
    results.push({ num, name, ok: false, err });
    console.error(`[FAIL] ${String(num).padStart(2, "0")}. ${name}:`, err);
  }
}

let issuedCompletionCert;

try {
  // 1. Certificate creation
  await runTest(1, "Certificate creation (verified Completion)", async () => {
    const preview = await svc.previewCertificate({
      internFullName: "Fixture Candidate Alpha",
      startDate: "2026-06-01",
      endDate: "2026-08-31",
      includePdfPreview: true,
    });
    assert.equal(preview.lookupStatus, "matched");
    assert.equal(preview.eligibility.eligibleForCompletion, true);
    assert.equal(preview.certificateType, "completion");
    assert.ok(preview.previewPdfBase64 && preview.previewPdfBase64.length > 1000);

    issuedCompletionCert = await svc.issueCertificate(
      superAdmin,
      {
        internFullName: "Fixture Candidate Alpha",
        startDate: "2026-06-01",
        endDate: "2026-08-31",
        confirmedPreview: true,
        sendEmail: true,
      },
      { emailSender: async () => ({ ok: true, messageId: "msg-fixture-1" }) }
    );
    assert.equal(issuedCompletionCert.status, "valid");
    assert.equal(issuedCompletionCert.certificateType, "completion");
    assert.equal(issuedCompletionCert.departmentSnapshot, "AI Engineering");
    assert.equal(issuedCompletionCert.deliveryStatus, "sent");
  });

  // 2. Automatic duration calculation
  await runTest(2, "Automatic duration calculation", async () => {
    assert.equal(gen.calculateDurationDays("2026-06-01", "2026-08-31"), 92);
    assert.equal(gen.formatDurationLabel(92), "3 Months (92 Days)");
    assert.equal(gen.calculateDurationDays("2026-07-01", "2026-07-28"), 28);
    assert.equal(gen.formatDurationLabel(28), "4 Weeks (28 Days)");
  });

  // 3. Unique ID generation
  await runTest(3, "Unique ID generation (HZ-YYYY-XXXXXX)", async () => {
    assert.match(issuedCompletionCert.certificateNumber, /^HZ-\d{4}-\d{6}$/);
    const second = await svc.issueCertificate(
      superAdmin,
      {
        internFullName: "Fixture Standalone Candidate",
        startDate: "2026-01-01",
        endDate: "2026-03-01",
        confirmedPreview: true,
        sendEmail: false,
      }
    );
    assert.match(second.certificateNumber, /^HZ-\d{4}-\d{6}$/);
    assert.notEqual(second.certificateNumber, issuedCompletionCert.certificateNumber);
  });

  // 4. Duplicate names
  await runTest(4, "Duplicate names block silent association and allow explicit selection", async () => {
    const prev = await svc.previewCertificate({
      internFullName: "Fixture Duplicate Name",
      startDate: "2026-06-01",
      endDate: "2026-08-01",
    });
    assert.equal(prev.lookupStatus, "ambiguous");
    assert.equal(prev.candidates.length, 2);

    await assert.rejects(
      () =>
        svc.issueCertificate(superAdmin, {
          internFullName: "Fixture Duplicate Name",
          startDate: "2026-06-01",
          endDate: "2026-08-01",
          confirmedPreview: true,
          sendEmail: false,
        }),
      (err) => err.code === "ambiguous_intern_match"
    );

    const resolved = await svc.issueCertificate(superAdmin, {
      internFullName: "Fixture Duplicate Name",
      startDate: "2026-06-01",
      endDate: "2026-08-01",
      selectedCandidateKey: "evaluation:eval-dup-2",
      confirmedPreview: true,
      sendEmail: false,
    });
    assert.equal(resolved.departmentSnapshot, "Product Design");
  });

  // 5. Missing intern profiles
  await runTest(5, "Missing intern profile generates Experience Letter without fabricating data", async () => {
    const cert = await svc.issueCertificate(superAdmin, {
      internFullName: "Fixture Unregistered Intern",
      startDate: "2026-02-01",
      endDate: "2026-04-01",
      confirmedPreview: true,
      sendEmail: false,
    });
    assert.equal(cert.internId, null);
    assert.equal(cert.certificateType, "experience_letter");
    assert.equal(cert.departmentSnapshot, null);
    assert.equal(cert.finalProjectSnapshot, null);
    assert.deepEqual(cert.competenciesSnapshot, []);
    assert.equal(cert.deliveryStatus, "skipped_no_email");
  });

  // 6. Missing project records
  await runTest(6, "Missing required project blocks Completion certificate", async () => {
    await assert.rejects(
      () =>
        svc.issueCertificate(superAdmin, {
          internFullName: "Fixture Missing Project",
          startDate: "2026-03-01",
          endDate: "2026-05-01",
          certificateType: "completion",
          confirmedPreview: true,
          sendEmail: false,
        }),
      (err) => err.code === "completion_criteria_unmet"
    );
  });

  // 7. Missing evaluations
  await runTest(7, "Missing evaluation blocks Completion and recommends Experience Letter", async () => {
    const prev = await svc.previewCertificate({
      internFullName: "Fixture Missing Evaluation",
      startDate: "2026-03-01",
      endDate: "2026-05-01",
    });
    assert.equal(prev.eligibility.eligibleForCompletion, false);
    assert.equal(prev.eligibility.recommendedType, "experience_letter");

    // Also verify Letter of Recommendation cannot be auto-generated without manual approval
    await assert.rejects(
      () =>
        svc.issueCertificate(superAdmin, {
          internFullName: "Fixture Missing Evaluation",
          startDate: "2026-03-01",
          endDate: "2026-05-01",
          certificateType: "recommendation",
          confirmedPreview: true,
          sendEmail: false,
        }),
      (err) => err.code === "manual_recommendation_approval_required"
    );
  });

  // 8. QR code generation
  await runTest(8, "Local free QR code PNG generation", async () => {
    const buf = await qr.generateVerificationQrPngBuffer(issuedCompletionCert.verificationUrl);
    assert.ok(Buffer.isBuffer(buf) && buf.length > 200);
    // PNG magic signature: 89 50 4E 47
    assert.equal(buf[0], 0x89);
    assert.equal(buf[1], 0x50);
    assert.equal(buf[2], 0x4e);
    assert.equal(buf[3], 0x47);
  });

  // 9. QR URL correctness
  await runTest(9, "QR verification URL matches https://hirzexa.com/verify/HZ-YYYY-XXXXXX", async () => {
    assert.equal(
      issuedCompletionCert.verificationUrl,
      `https://hirzexa.com/verify/${issuedCompletionCert.certificateNumber}`
    );
  });

  // 10. PDF generation
  await runTest(10, "A4 Landscape PDF generation and readable structure", async () => {
    const pdfBuf = await svc.getCertificatePdfBytes(issuedCompletionCert);
    assert.equal(pdfBuf.subarray(0, 5).toString("ascii"), "%PDF-");
    const doc = await PDFDocument.load(pdfBuf);
    assert.equal(doc.getPageCount(), 1);
    const { width, height } = doc.getPage(0).getSize();
    assert.ok(Math.abs(width - 841.89) < 1, `Expected A4 landscape width ~841.89, got ${width}`);
    assert.ok(Math.abs(height - 595.28) < 1, `Expected A4 landscape height ~595.28, got ${height}`);
  });

  // 11. Public verification
  await runTest(11, "Public verification returns VALID and hides private intern fields", async () => {
    const pub = await svc.verifyCertificatePublic(issuedCompletionCert.certificateNumber);
    assert.equal(pub.state, "VALID");
    assert.equal(pub.certificate?.internFullName, "Fixture Candidate Alpha");
    assert.equal(pub.certificate?.department, "AI Engineering");
    // Ensure private fields are NEVER present on public payload
    const serialized = JSON.stringify(pub);
    assert.ok(!serialized.includes("fixture.alpha@example.invalid"));
    assert.ok(!serialized.includes(issuedCompletionCert.id));
  });

  // 12. Invalid certificate IDs
  await runTest(12, "Invalid and unknown certificate IDs return NOT_FOUND", async () => {
    const malformed = await svc.verifyCertificatePublic("../../etc/passwd");
    assert.equal(malformed.state, "NOT_FOUND");
    const missing = await svc.verifyCertificatePublic("HZ-2099-999999");
    assert.equal(missing.state, "NOT_FOUND");
  });

  // 13. Revoked certificates
  await runTest(13, "Revoked certificate flips public verification to REVOKED while preserving PDF", async () => {
    const revoked = await svc.revokeCertificate(
      superAdmin,
      issuedCompletionCert.id,
      "Synthetic test revocation for replacement verification"
    );
    assert.equal(revoked.status, "revoked");
    const pub = await svc.verifyCertificatePublic(issuedCompletionCert.certificateNumber);
    assert.equal(pub.state, "REVOKED");
    // Original PDF still preserved historically
    const pdfBuf = await svc.getCertificatePdfBytes(revoked);
    assert.ok(pdfBuf.length > 1000);
  });

  // 14. RBAC permissions
  await runTest(14, "RBAC least-privilege enforces authorized roles only", async () => {
    assert.equal(rbac.hasPermission(makeActor("super_admin"), "certificates", "create"), true);
    assert.equal(rbac.hasPermission(makeActor("administrator"), "certificates", "manage"), true);
    assert.equal(rbac.hasPermission(makeActor("hr_manager"), "certificates", "create"), true);
    assert.equal(rbac.hasPermission(makeActor("marketing_intern"), "certificates", "view"), false);
    assert.equal(rbac.hasPermission(makeActor("marketing_intern"), "certificates", "create"), false);
    assert.equal(rbac.hasPermission(makeActor("sales_rep"), "certificates", "create"), false);
    assert.equal(rbac.hasPermission(makeActor("engineer"), "certificates", "manage"), false);
  });

  // 15. PDF integrity hash
  await runTest(15, "Stored SHA-256 hash matches exact issued PDF bytes", async () => {
    assert.match(issuedCompletionCert.pdfSha256, /^[0-9a-f]{64}$/);
    const pdfBuf = await svc.getCertificatePdfBytes(issuedCompletionCert);
    const recomputed = createHash("sha256").update(pdfBuf).digest("hex");
    assert.equal(recomputed, issuedCompletionCert.pdfSha256);
  });

  // 16. Concurrent certificate issuance
  await runTest(16, "Concurrent issuance (10 parallel requests) produces 10 unique IDs", async () => {
    const batch = await Promise.all(
      Array.from({ length: 10 }, (_, idx) =>
        svc.issueCertificate(superAdmin, {
          internFullName: `Fixture Concurrent Intern ${idx + 1}`,
          startDate: "2026-05-01",
          endDate: "2026-07-01",
          confirmedPreview: true,
          sendEmail: false,
        })
      )
    );
    const uniqueNumbers = new Set(batch.map((c) => c.certificateNumber));
    assert.equal(uniqueNumbers.size, 10);
  });

  // 17. Email delivery failure
  await runTest(17, "Email delivery failure does not undo issued certificate", async () => {
    const cert = await svc.issueCertificate(
      superAdmin,
      {
        internFullName: "Fixture Candidate Alpha",
        startDate: "2026-06-01",
        endDate: "2026-08-31",
        confirmedPreview: true,
        sendEmail: true,
      },
      {
        emailSender: async () => {
          throw new Error("Simulated Resend network outage");
        },
      }
    );
    assert.equal(cert.status, "valid");
    assert.equal(cert.deliveryStatus, "failed");
    assert.ok(cert.deliveryError?.includes("Simulated Resend"));
    const verify = await svc.verifyCertificatePublic(cert.certificateNumber);
    assert.equal(verify.state, "VALID");
  });

  // 18. Audit log creation
  await runTest(18, "Audit logs recorded for issuance, revocation, and settings updates", async () => {
    await svc.updateCertificateSettings(superAdmin, {
      founderName: "Hassan Al-Waqedi",
      founderTitle: "Founder & CEO",
    });
    const logs = await audit.listAuditLogs({ module: "certificates", limit: 100 });
    assert.ok(logs.some((l) => l.action === "issue"));
    assert.ok(logs.some((l) => l.action === "revoke"));
    assert.ok(logs.some((l) => l.action === "settings_updated"));
  });
} finally {
  process.chdir(repoRoot);
  await rm(sandboxDir, { recursive: true, force: true });
}

const passed = results.filter((r) => r.ok).length;
const failed = results.filter((r) => !r.ok).length;
console.log(`\nCertificate Suite Summary: ${passed}/${results.length} PASS | ${failed} FAIL`);
if (failed > 0) process.exit(1);
