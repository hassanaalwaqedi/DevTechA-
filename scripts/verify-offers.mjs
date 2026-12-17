/**
 * HIRZEXA — Internship Offers, Unpaid/NDA Agreements & University Coordination
 * Comprehensive 11-case automated verification suite (zero real intern data).
 *
 * Run: npm run test:offers
 */
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { copyFile, mkdir, mkdtemp, rm } from "node:fs/promises";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { PDFDocument } from "pdf-lib";

const repoRoot = process.cwd();
const sandboxDir = await mkdtemp(join(tmpdir(), "hirzexa-offers-test-"));

process.env.HIRZEXA_ALLOW_LOCAL_FALLBACK = "true";
delete process.env.NEXT_PUBLIC_SUPABASE_URL;
delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;
delete process.env.RESEND_API_KEY;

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
        const parentDir = resolve(
          new URL(".", context.parentURL).pathname.replace(/^\/([A-Za-z]:)/, "$1")
        );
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

await mkdir(join(sandboxDir, "public", "brand", "v2"), { recursive: true });
await mkdir(join(sandboxDir, ".data", "intelligence"), { recursive: true });
for (const asset of ["hirzexa-mark.png", "founder-signature.png"]) {
  const src = join(repoRoot, "public", "brand", "v2", asset);
  if (existsSync(src)) {
    await copyFile(src, join(sandboxDir, "public", "brand", "v2", asset));
  }
}

process.chdir(sandboxDir);

const {
  createInternshipOffer,
  getPublicOfferByToken,
  signInternshipOfferByToken,
  revokeInternshipOffer,
  getOfferPdfBytes,
  listInternshipOffers,
  hashSigningToken,
} = await import("../lib/offers/service.ts");
const { signOfferSchema, normalizeDepartmentForDocument } = await import(
  "../lib/offers/validation.ts"
);
const { buildOfferTermsClauses } = await import("../lib/offers/terms.ts");
const { lookupInternCandidates } = await import("../lib/certificates/lookup.ts");
const { assertPermission, resolveEffectivePermissions, RbacDeniedError } = await import(
  "../lib/rbac.ts"
);

// Valid 1x1 transparent PNG data URL for canvas signature tests
const VALID_SIG_DATA_URL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFElEQVR42mNk+M9Qz0AEYBxVSF+FAAhKDveksOjmAAAAAElFTkSuQmCC";

const hrActor = {
  id: "actor-hr-synthetic",
  employeeId: "emp-hr-synthetic",
  email: "hr@example.invalid",
  fullName: "Synthetic HR Manager",
  department: "People Operations",
  roleKey: "hr_manager",
  roleLabel: "HR Manager",
  status: "active",
  scope: "all",
  permissions: resolveEffectivePermissions("hr_manager"),
  mfaEnrolled: true,
  sessionVersion: 1,
  isSuperAdmin: false,
};

let passed = 0;
function check(name, fn) {
  return fn().then(
    () => {
      passed += 1;
      console.log(`  [PASS] ${name}`);
    },
    (err) => {
      console.error(`  [FAIL] ${name}:`, err);
      throw err;
    }
  );
}

try {
  console.log("HIRZEXA Offers & Agreements Test Suite (isolated temp sandbox)");

  let firstCreated;
  await check("1. Offer creation produces unique HZ-OFR-YYYY-XXXXXX & non-blocking when Resend missing", async () => {
    firstCreated = await createInternshipOffer(hrActor, {
      internFullName: "Synthetic Intern Beta",
      internEmail: "intern.beta@example.invalid",
      department: "التسويق والنمو",
      positionTitle: "Growth Marketing Intern",
      startDate: "2026-06-01",
      endDate: "2026-09-01",
      workMode: "remote",
      weeklyHours: 20,
      compensationType: "unpaid",
      supervisorName: "Hassan Alwaqedi",
      sendEmail: true,
    });
    assert.match(firstCreated.offer.offerNumber, /^HZ-OFR-\d{4}-\d{6}$/);
    assert.equal(normalizeDepartmentForDocument("التسويق والنمو"), "Marketing & Growth");
    assert.equal(firstCreated.offer.department, "Marketing & Growth");
    assert.equal(firstCreated.offer.durationDays, 93);
    assert.ok(firstCreated.signingUrl.includes("/intern/offer/"));
    assert.equal(firstCreated.offer.deliveryStatus, "failed"); // Resend missing does NOT fail creation
  });

  await check("2. Concurrent offer creation produces distinct sequential numbers", async () => {
    const batch = await Promise.all(
      [1, 2, 3].map((i) =>
        createInternshipOffer(hrActor, {
          internFullName: `Concurrent Intern ${i}`,
          internEmail: `concurrent.${i}@example.invalid`,
          department: "AI & Software Engineering",
          positionTitle: "Software Intern",
          startDate: "2026-07-01",
          endDate: "2026-09-30",
          workMode: "remote",
          weeklyHours: 25,
          compensationType: "unpaid",
          sendEmail: false,
        })
      )
    );
    const nums = new Set(batch.map((b) => b.offer.offerNumber));
    assert.equal(nums.size, 3);
  });

  await check("3. Token security: hash never exposes raw token & invalid token returns not_found", async () => {
    const rawToken = decodeURIComponent(firstCreated.signingUrl.split("/intern/offer/")[1]);
    assert.ok(rawToken.length >= 32);
    assert.equal(hashSigningToken(rawToken).length, 64);
    assert.equal("signingTokenHash" in firstCreated.offer, false);
    const miss = await getPublicOfferByToken("nonexistent_token_value_123456");
    assert.equal(miss.state, "not_found");
  });

  await check("4. Unpaid internship & NDA/IP clauses included automatically", async () => {
    const clauses = buildOfferTermsClauses({
      internFullName: "Synthetic Intern Beta",
      department: "Marketing & Growth",
      positionTitle: "Growth Marketing Intern",
      startDate: "2026-06-01",
      endDate: "2026-09-01",
      durationDays: 93,
      workMode: "remote",
      weeklyHours: 20,
      compensationType: "unpaid",
      supervisorName: "Hassan Alwaqedi",
    });
    const combined = clauses.map((c) => `${c.title} ${c.body}`).join(" ");
    assert.match(combined, /Unpaid Internship/i);
    assert.match(combined, /Confidentiality & Non-Disclosure/i);
    assert.match(combined, /Intellectual Property/i);
  });

  await check("5. Public view transitions sent -> viewed and exposes sanitized offer", async () => {
    const rawToken = decodeURIComponent(firstCreated.signingUrl.split("/intern/offer/")[1]);
    const view = await getPublicOfferByToken(rawToken);
    assert.equal(view.state, "ready_to_sign");
    assert.equal(view.offer?.status, "viewed");
  });

  await check("6. Validation rejects unchecked NDA or university student missing coordinator email", async () => {
    const noNda = signOfferSchema.safeParse({
      acceptedTerms: true,
      acceptedNdaIp: false,
      internSignedName: "Synthetic Intern Beta",
      signatureDataUrl: VALID_SIG_DATA_URL,
      isUniversityStudent: false,
    });
    assert.equal(noNda.success, false);

    const noCoordEmail = signOfferSchema.safeParse({
      acceptedTerms: true,
      acceptedNdaIp: true,
      internSignedName: "Synthetic Intern Beta",
      signatureDataUrl: VALID_SIG_DATA_URL,
      isUniversityStudent: true,
      universityName: "Synthetic State University",
      universityCoordinatorName: "Prof. Advisor",
      universityCoordinatorEmail: "",
    });
    assert.equal(noCoordEmail.success, false);
  });

  await check("7. Full electronic signing embeds PNG signature into Dual-Signed PDF & creates University Letter PDF", async () => {
    const rawToken = decodeURIComponent(firstCreated.signingUrl.split("/intern/offer/")[1]);
    const signed = await signInternshipOfferByToken(
      rawToken,
      {
        acceptedTerms: true,
        acceptedNdaIp: true,
        internSignedName: "Synthetic Intern Beta",
        signatureDataUrl: VALID_SIG_DATA_URL,
        isUniversityStudent: true,
        universityName: "Synthetic State University",
        universityMajor: "Computer Science",
        universityStudentId: "STU-9001",
        universityCoordinatorName: "Dr. Coordinator One",
        universityCoordinatorEmail: "coordinator@university.invalid",
      },
      { ip: "203.0.113.10", userAgent: "VerifyOffersTest/1.0" }
    );

    assert.equal(signed.status, "signed");
    assert.match(signed.signedAgreementSha256 || "", /^[0-9a-f]{64}$/);
    assert.equal(signed.isUniversityStudent, true);
    assert.equal(signed.universityCoordinatorEmail, "coordinator@university.invalid");

    const signedPdfBuf = await getOfferPdfBytes(signed, "signed");
    assert.equal(signedPdfBuf.subarray(0, 5).toString(), "%PDF-");
    const loadedSigned = await PDFDocument.load(signedPdfBuf);
    assert.ok(loadedSigned.getPageCount() >= 1);

    const uniPdfBuf = await getOfferPdfBytes(signed, "university");
    assert.equal(uniPdfBuf.subarray(0, 5).toString(), "%PDF-");
  });

  await check("8. Re-signing an already signed offer throws 409 conflict", async () => {
    const rawToken = decodeURIComponent(firstCreated.signingUrl.split("/intern/offer/")[1]);
    await assert.rejects(
      () =>
        signInternshipOfferByToken(
          rawToken,
          {
            acceptedTerms: true,
            acceptedNdaIp: true,
            internSignedName: "Synthetic Intern Beta",
            signatureDataUrl: VALID_SIG_DATA_URL,
            isUniversityStudent: false,
          },
          { ip: "203.0.113.10", userAgent: "Test" }
        ),
      (err) => err?.status === 409
    );
  });

  await check("9. Revoking an unsigned offer marks it revoked and blocks signing", async () => {
    const revTarget = await createInternshipOffer(hrActor, {
      internFullName: "Revoke Candidate",
      internEmail: "revoke@example.invalid",
      department: "Product & Design",
      positionTitle: "Product Intern",
      startDate: "2026-08-01",
      endDate: "2026-10-01",
      workMode: "remote",
      weeklyHours: 20,
      compensationType: "unpaid",
      sendEmail: false,
    });
    const revoked = await revokeInternshipOffer(hrActor, revTarget.offer.id, "Position filled");
    assert.equal(revoked.status, "revoked");
    const rawToken = decodeURIComponent(revTarget.signingUrl.split("/intern/offer/")[1]);
    const view = await getPublicOfferByToken(rawToken);
    assert.equal(view.state, "revoked");
  });

  await check("10. Signed offer automatically populates Certificate Intern Lookup", async () => {
    const lookup = await lookupInternCandidates("Synthetic Intern Beta");
    assert.equal(lookup.status, "matched");
    assert.equal(lookup.selected?.fullName, "Synthetic Intern Beta");
    assert.equal(lookup.selected?.department, "Marketing & Growth");
    assert.equal(lookup.selected?.position, "Growth Marketing Intern");
    assert.equal(lookup.selected?.supervisor, "Hassan Alwaqedi");
  });

  await check("11. RBAC blocks engineer & marketing_intern while allowing HR Manager; stats update", async () => {
    const engineer = {
      ...hrActor,
      roleKey: "engineer",
      permissions: resolveEffectivePermissions("engineer"),
    };
    const intern = {
      ...hrActor,
      roleKey: "marketing_intern",
      permissions: resolveEffectivePermissions("marketing_intern"),
    };
    assert.throws(() => assertPermission(engineer, "certificates", "create"), RbacDeniedError);
    assert.throws(() => assertPermission(intern, "certificates", "view"), RbacDeniedError);
    assert.doesNotThrow(() => assertPermission(hrActor, "certificates", "create"));

    const list = await listInternshipOffers();
    assert.ok(list.stats.totalOffers >= 5);
    assert.equal(list.stats.signedCount, 1);
    assert.equal(list.stats.universityStudentsCount, 1);
  });

  console.log(`\nALL ${passed}/11 OFFER & AGREEMENT TESTS PASSED`);
} finally {
  process.chdir(repoRoot);
  await rm(sandboxDir, { recursive: true, force: true });
}
