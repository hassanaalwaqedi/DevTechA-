import "server-only";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { formatDurationLabel, formatLongDate } from "@/lib/certificates/generator";
import { toWinAnsiSafe } from "@/lib/certificates/validation";
import {
  buildOfferTermsClauses,
  formatCompensationLabel,
  formatWorkModeLabel,
} from "./terms";
import type { CompensationType, WorkMode } from "./types";

// A4 Portrait (210mm × 297mm) in PDF points
const A4_PORTRAIT_W = 595.28;
const A4_PORTRAIT_H = 841.89;
const MARGIN_X = 48;
const CONTENT_W = A4_PORTRAIT_W - MARGIN_X * 2;

export interface RenderOfferPdfInput {
  offerNumber: string;
  internFullName: string;
  internEmail: string;
  department: string;
  positionTitle: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  workMode: WorkMode;
  weeklyHours: number;
  compensationType: CompensationType;
  compensationNote: string | null;
  supervisorName: string | null;
  customNotes: string | null;
  issueDate: string;
  founderName?: string;
  founderTitle?: string;
  // Present when producing the final dual-signed agreement
  internSignedName?: string | null;
  internSignedAt?: string | null;
  internSignedIp?: string | null;
  signaturePngBytes?: Buffer | null;
  // Optional university coordination block
  isUniversityStudent?: boolean;
  universityName?: string | null;
  universityMajor?: string | null;
  universityStudentId?: string | null;
  universityCoordinatorName?: string | null;
  universityCoordinatorEmail?: string | null;
}

export interface RenderedPdfArtifact {
  pdfBytes: Uint8Array;
  sha256: string;
}

async function tryLoadPublicPng(assetRelativePath: string): Promise<Buffer | null> {
  const cleaned = assetRelativePath.replace(/^\/+/, "");
  if (!cleaned || cleaned.includes("..")) return null;
  try {
    const buf = await readFile(join(process.cwd(), "public", cleaned));
    return buf.length > 0 ? buf : null;
  } catch {
    return null;
  }
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const safe = toWinAnsiSafe(text);
  if (!safe) return [];
  const words = safe.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (font.widthOfTextAtSize(next, size) <= maxWidth || !cur) {
      cur = next;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function drawFooter(
  page: PDFPage,
  pageNum: number,
  totalPages: number,
  offerNumber: string,
  font: PDFFont
) {
  const ruleY = 44;
  page.drawLine({
    start: { x: MARGIN_X, y: ruleY },
    end: { x: A4_PORTRAIT_W - MARGIN_X, y: ruleY },
    thickness: 0.6,
    color: rgb(0.84, 0.84, 0.86),
  });
  page.drawText(
    toWinAnsiSafe(`HIRZEXA · Global Internship Program · Ref ${offerNumber} · hirzexa.com`),
    {
      x: MARGIN_X,
      y: 30,
      size: 7.5,
      font,
      color: rgb(0.45, 0.45, 0.48),
    }
  );
  const rightText = `Page ${pageNum} of ${totalPages}`;
  const rw = font.widthOfTextAtSize(rightText, 7.5);
  page.drawText(rightText, {
    x: A4_PORTRAIT_W - MARGIN_X - rw,
    y: 30,
    size: 7.5,
    font,
    color: rgb(0.45, 0.45, 0.48),
  });
}

export async function renderOfferAgreementPdf(
  input: RenderOfferPdfInput
): Promise<RenderedPdfArtifact> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(`HIRZEXA Internship Offer & Agreement — ${input.offerNumber}`);
  pdfDoc.setAuthor("HIRZEXA");
  pdfDoc.setCreator("HIRZEXA Internship Offer & Agreement System");

  const sansBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const sansRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const serifBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

  const ink = rgb(0.08, 0.08, 0.1);
  const inkSoft = rgb(0.28, 0.28, 0.32);
  const inkMuted = rgb(0.46, 0.46, 0.5);
  const panelBg = rgb(0.968, 0.968, 0.974);
  const panelBorder = rgb(0.84, 0.84, 0.87);

  const logoBuf = await tryLoadPublicPng("brand/v2/hirzexa-mark.png");
  const founderSigBuf = await tryLoadPublicPng("brand/v2/founder-signature.png");

  let page = pdfDoc.addPage([A4_PORTRAIT_W, A4_PORTRAIT_H]);
  let y = A4_PORTRAIT_H - 46;

  // Header brand bar
  if (logoBuf) {
    try {
      const logoImg = await pdfDoc.embedPng(logoBuf);
      page.drawImage(logoImg, { x: MARGIN_X, y: y - 18, width: 26, height: 26 });
    } catch {
      // skip if malformed
    }
  }
  page.drawText("HIRZEXA", {
    x: MARGIN_X + (logoBuf ? 34 : 0),
    y: y - 3,
    size: 13,
    font: sansBold,
    color: ink,
  });
  page.drawText("AI & SOFTWARE ENGINEERING · GLOBAL INTERNSHIP PROGRAM", {
    x: MARGIN_X + (logoBuf ? 34 : 0),
    y: y - 15,
    size: 7.5,
    font: sansBold,
    color: inkMuted,
  });

  const refLabel = toWinAnsiSafe(`Ref: ${input.offerNumber}`);
  const refW = sansBold.widthOfTextAtSize(refLabel, 9);
  page.drawText(refLabel, {
    x: A4_PORTRAIT_W - MARGIN_X - refW,
    y: y - 3,
    size: 9,
    font: sansBold,
    color: ink,
  });
  const dateLabel = toWinAnsiSafe(`Issued: ${formatLongDate(input.issueDate)}`);
  const dateW = sansRegular.widthOfTextAtSize(dateLabel, 8.5);
  page.drawText(dateLabel, {
    x: A4_PORTRAIT_W - MARGIN_X - dateW,
    y: y - 15,
    size: 8.5,
    font: sansRegular,
    color: inkMuted,
  });

  y -= 34;
  page.drawLine({
    start: { x: MARGIN_X, y },
    end: { x: A4_PORTRAIT_W - MARGIN_X, y },
    thickness: 1.2,
    color: ink,
  });

  y -= 24;
  const isDualSigned = Boolean(input.internSignedName && input.internSignedAt);
  page.drawText(
    isDualSigned
      ? "SIGNED INTERNSHIP OFFER & AGREEMENT"
      : "INTERNSHIP OFFER LETTER & AGREEMENT",
    {
      x: MARGIN_X,
      y,
      size: 16,
      font: serifBold,
      color: ink,
    }
  );
  y -= 16;
  page.drawText(
    toWinAnsiSafe(
      `Prepared for ${input.internFullName} (${input.internEmail}) — Confidentiality, IP & Program Terms`
    ),
    {
      x: MARGIN_X,
      y,
      size: 9.5,
      font: sansRegular,
      color: inkSoft,
    }
  );

  // Summary Table Box
  y -= 16;
  const boxHeight = 112;
  page.drawRectangle({
    x: MARGIN_X,
    y: y - boxHeight,
    width: CONTENT_W,
    height: boxHeight,
    color: panelBg,
    borderColor: panelBorder,
    borderWidth: 0.8,
  });

  const col1X = MARGIN_X + 14;
  const col2X = MARGIN_X + CONTENT_W / 2 + 6;
  const rows: Array<[string, string, string, string]> = [
    ["INTERN LEGAL NAME", input.internFullName, "POSITION TITLE", input.positionTitle],
    ["DEPARTMENT", input.department, "SUPERVISOR", input.supervisorName || "HIRZEXA Program Lead"],
    [
      "INTERNSHIP PERIOD",
      `${formatLongDate(input.startDate)} - ${formatLongDate(input.endDate)}`,
      "DURATION & SCHEDULE",
      `${formatDurationLabel(input.durationDays)} · ${input.weeklyHours} hrs/wk (${formatWorkModeLabel(input.workMode)})`,
    ],
  ];

  let ry = y - 16;
  for (const [l1, v1, l2, v2] of rows) {
    page.drawText(l1, { x: col1X, y: ry, size: 7, font: sansBold, color: inkMuted });
    page.drawText(l2, { x: col2X, y: ry, size: 7, font: sansBold, color: inkMuted });
    ry -= 11;
    page.drawText(toWinAnsiSafe(v1).slice(0, 42), {
      x: col1X,
      y: ry,
      size: 9.5,
      font: sansBold,
      color: ink,
    });
    page.drawText(toWinAnsiSafe(v2).slice(0, 44), {
      x: col2X,
      y: ry,
      size: 9.5,
      font: sansBold,
      color: ink,
    });
    ry -= 17;
  }

  // Compensation Highlight row inside summary box
  page.drawText("COMPENSATION CLASSIFICATION", {
    x: col1X,
    y: ry + 2,
    size: 7,
    font: sansBold,
    color: inkMuted,
  });
  page.drawText(
    toWinAnsiSafe(formatCompensationLabel(input.compensationType, input.compensationNote)),
    {
      x: col1X,
      y: ry - 9,
      size: 9.5,
      font: sansBold,
      color: ink,
    }
  );

  y -= boxHeight + 20;

  const ensureSpace = (needed: number) => {
    if (y - needed < 66) {
      page = pdfDoc.addPage([A4_PORTRAIT_W, A4_PORTRAIT_H]);
      y = A4_PORTRAIT_H - 52;
    }
  };

  // Agreement Clauses
  const clauses = buildOfferTermsClauses({
    internFullName: input.internFullName,
    department: input.department,
    positionTitle: input.positionTitle,
    startDate: input.startDate,
    endDate: input.endDate,
    durationDays: input.durationDays,
    workMode: input.workMode,
    weeklyHours: input.weeklyHours,
    compensationType: input.compensationType,
    compensationNote: input.compensationNote,
    supervisorName: input.supervisorName,
  });

  for (const clause of clauses) {
    const lines = wrapText(clause.body, sansRegular, 9, CONTENT_W);
    ensureSpace(16 + lines.length * 12 + 8);
    page.drawText(toWinAnsiSafe(`${clause.number}. ${clause.title}`), {
      x: MARGIN_X,
      y,
      size: 10,
      font: sansBold,
      color: ink,
    });
    y -= 13;
    for (const line of lines) {
      page.drawText(line, {
        x: MARGIN_X,
        y,
        size: 9,
        font: sansRegular,
        color: inkSoft,
      });
      y -= 12;
    }
    y -= 7;
  }

  if (input.customNotes) {
    const noteLines = wrapText(input.customNotes, sansRegular, 9, CONTENT_W);
    ensureSpace(18 + noteLines.length * 12 + 10);
    page.drawText("Additional Program Notes", {
      x: MARGIN_X,
      y,
      size: 10,
      font: sansBold,
      color: ink,
    });
    y -= 13;
    for (const line of noteLines) {
      page.drawText(line, { x: MARGIN_X, y, size: 9, font: sansRegular, color: inkSoft });
      y -= 12;
    }
    y -= 8;
  }

  if (input.isUniversityStudent && input.universityName) {
    ensureSpace(84);
    page.drawRectangle({
      x: MARGIN_X,
      y: y - 68,
      width: CONTENT_W,
      height: 68,
      color: panelBg,
      borderColor: panelBorder,
      borderWidth: 0.7,
    });
    page.drawText("UNIVERSITY ACADEMIC COORDINATION RECORD", {
      x: MARGIN_X + 12,
      y: y - 16,
      size: 8,
      font: sansBold,
      color: ink,
    });
    page.drawText(
      toWinAnsiSafe(
        `University: ${input.universityName}${input.universityMajor ? ` · Major: ${input.universityMajor}` : ""}${input.universityStudentId ? ` · ID: ${input.universityStudentId}` : ""}`
      ).slice(0, 92),
      {
        x: MARGIN_X + 12,
        y: y - 33,
        size: 9,
        font: sansRegular,
        color: inkSoft,
      }
    );
    page.drawText(
      toWinAnsiSafe(
        `Coordinator: ${input.universityCoordinatorName || "—"} (${input.universityCoordinatorEmail || "—"})`
      ).slice(0, 92),
      {
        x: MARGIN_X + 12,
        y: y - 49,
        size: 9,
        font: sansRegular,
        color: inkSoft,
      }
    );
    y -= 84;
  }

  // Dual-Signature Execution Section
  ensureSpace(148);
  y -= 8;
  page.drawLine({
    start: { x: MARGIN_X, y },
    end: { x: A4_PORTRAIT_W - MARGIN_X, y },
    thickness: 0.8,
    color: panelBorder,
  });
  y -= 18;
  page.drawText("EXECUTION & AUTHORIZED SIGNATURES", {
    x: MARGIN_X,
    y,
    size: 9,
    font: sansBold,
    color: inkMuted,
  });

  y -= 16;
  const sigColW = (CONTENT_W - 28) / 2;
  const leftX = MARGIN_X;
  const rightX = MARGIN_X + sigColW + 28;

  // Left: HIRZEXA Founder Signature
  page.drawText("FOR HIRZEXA", { x: leftX, y, size: 8, font: sansBold, color: inkMuted });
  if (founderSigBuf) {
    try {
      const fSig = await pdfDoc.embedPng(founderSigBuf);
      const dims = fSig.scaleToFit(140, 44);
      page.drawImage(fSig, {
        x: leftX,
        y: y - 50,
        width: dims.width,
        height: dims.height,
      });
    } catch {
      // ignore if unreadable
    }
  }
  page.drawLine({
    start: { x: leftX, y: y - 54 },
    end: { x: leftX + sigColW, y: y - 54 },
    thickness: 0.8,
    color: ink,
  });
  page.drawText(toWinAnsiSafe(input.founderName || "Hassan Alwaqedi"), {
    x: leftX,
    y: y - 68,
    size: 9.5,
    font: sansBold,
    color: ink,
  });
  page.drawText(toWinAnsiSafe(input.founderTitle || "Founder & CEO · HIRZEXA"), {
    x: leftX,
    y: y - 80,
    size: 8.5,
    font: sansRegular,
    color: inkMuted,
  });

  // Right: Intern Electronic Signature
  page.drawText("INTERN ACCEPTANCE", { x: rightX, y, size: 8, font: sansBold, color: inkMuted });
  if (input.signaturePngBytes && input.signaturePngBytes.length > 0) {
    try {
      const iSig = await pdfDoc.embedPng(input.signaturePngBytes);
      const dims = iSig.scaleToFit(150, 46);
      page.drawImage(iSig, {
        x: rightX,
        y: y - 50,
        width: dims.width,
        height: dims.height,
      });
    } catch {
      // ignore malformed signature image
    }
  }
  page.drawLine({
    start: { x: rightX, y: y - 54 },
    end: { x: rightX + sigColW, y: y - 54 },
    thickness: 0.8,
    color: ink,
  });
  if (isDualSigned && input.internSignedName) {
    page.drawText(toWinAnsiSafe(input.internSignedName), {
      x: rightX,
      y: y - 68,
      size: 9.5,
      font: sansBold,
      color: ink,
    });
    page.drawText(
      toWinAnsiSafe(
        `Signed UTC: ${(input.internSignedAt || "").slice(0, 19).replace("T", " ")}${input.internSignedIp ? ` · IP ${input.internSignedIp}` : ""}`
      ),
      {
        x: rightX,
        y: y - 80,
        size: 8,
        font: sansRegular,
        color: inkMuted,
      }
    );
  } else {
    page.drawText("Pending Electronic Signature", {
      x: rightX,
      y: y - 68,
      size: 9,
      font: sansRegular,
      color: inkMuted,
    });
    page.drawText("To be executed via hirzexa.com secure signing link", {
      x: rightX,
      y: y - 80,
      size: 8,
      font: sansRegular,
      color: inkMuted,
    });
  }

  const pages = pdfDoc.getPages();
  pages.forEach((p, idx) => drawFooter(p, idx + 1, pages.length, input.offerNumber, sansRegular));

  const pdfBytes = await pdfDoc.save();
  const sha256 = createHash("sha256").update(pdfBytes).digest("hex");
  return { pdfBytes, sha256 };
}

export async function renderUniversityConfirmationPdf(input: {
  offerNumber: string;
  internFullName: string;
  internEmail: string;
  department: string;
  positionTitle: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  workMode: WorkMode;
  weeklyHours: number;
  compensationType: CompensationType;
  supervisorName: string | null;
  issueDate: string;
  universityName: string;
  universityMajor: string | null;
  universityStudentId: string | null;
  coordinatorName: string;
  coordinatorEmail: string;
  founderName?: string;
  founderTitle?: string;
}): Promise<RenderedPdfArtifact> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(`HIRZEXA University Internship Confirmation — ${input.internFullName}`);
  pdfDoc.setAuthor("HIRZEXA");

  const page = pdfDoc.addPage([A4_PORTRAIT_W, A4_PORTRAIT_H]);
  const sansBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const sansRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const serifBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

  const ink = rgb(0.08, 0.08, 0.1);
  const inkSoft = rgb(0.28, 0.28, 0.32);
  const inkMuted = rgb(0.46, 0.46, 0.5);
  const panelBg = rgb(0.968, 0.968, 0.974);
  const panelBorder = rgb(0.84, 0.84, 0.87);

  const logoBuf = await tryLoadPublicPng("brand/v2/hirzexa-mark.png");
  const founderSigBuf = await tryLoadPublicPng("brand/v2/founder-signature.png");

  let y = A4_PORTRAIT_H - 52;
  if (logoBuf) {
    try {
      const logoImg = await pdfDoc.embedPng(logoBuf);
      page.drawImage(logoImg, { x: MARGIN_X, y: y - 18, width: 26, height: 26 });
    } catch {
      // skip
    }
  }
  page.drawText("HIRZEXA", {
    x: MARGIN_X + (logoBuf ? 34 : 0),
    y: y - 3,
    size: 13,
    font: sansBold,
    color: ink,
  });
  page.drawText("AI & SOFTWARE ENGINEERING · ACADEMIC COORDINATION OFFICE", {
    x: MARGIN_X + (logoBuf ? 34 : 0),
    y: y - 15,
    size: 7.5,
    font: sansBold,
    color: inkMuted,
  });

  y -= 34;
  page.drawLine({
    start: { x: MARGIN_X, y },
    end: { x: A4_PORTRAIT_W - MARGIN_X, y },
    thickness: 1.2,
    color: ink,
  });

  y -= 28;
  page.drawText(toWinAnsiSafe(`Date: ${formatLongDate(input.issueDate)}`), {
    x: MARGIN_X,
    y,
    size: 9.5,
    font: sansRegular,
    color: inkSoft,
  });
  y -= 14;
  page.drawText(toWinAnsiSafe(`Reference: ${input.offerNumber}`), {
    x: MARGIN_X,
    y,
    size: 9.5,
    font: sansBold,
    color: ink,
  });

  y -= 26;
  page.drawText("TO:", { x: MARGIN_X, y, size: 8, font: sansBold, color: inkMuted });
  y -= 13;
  page.drawText(toWinAnsiSafe(input.coordinatorName), {
    x: MARGIN_X,
    y,
    size: 10.5,
    font: sansBold,
    color: ink,
  });
  y -= 13;
  page.drawText(toWinAnsiSafe(`Internship Coordinator · ${input.universityName}`), {
    x: MARGIN_X,
    y,
    size: 9.5,
    font: sansRegular,
    color: inkSoft,
  });
  y -= 13;
  page.drawText(toWinAnsiSafe(input.coordinatorEmail), {
    x: MARGIN_X,
    y,
    size: 9.5,
    font: sansRegular,
    color: inkMuted,
  });

  y -= 28;
  page.drawText("OFFICIAL INTERNSHIP ACCEPTANCE & ENROLLMENT CONFIRMATION", {
    x: MARGIN_X,
    y,
    size: 13.5,
    font: serifBold,
    color: ink,
  });

  y -= 22;
  const paragraphs = [
    `Dear ${input.coordinatorName},`,
    `This letter formally confirms that ${input.internFullName}${input.universityStudentId ? ` (Student ID: ${input.universityStudentId})` : ""}${input.universityMajor ? `, enrolled in ${input.universityMajor}` : ""} at ${input.universityName}, has been officially accepted into the HIRZEXA Global Internship Program.`,
    `The student has accepted and signed our Internship Agreement (${input.offerNumber}) covering program responsibilities, professional supervision, confidentiality (NDA), and intellectual property terms.`,
  ];

  for (const p of paragraphs) {
    const lines = wrapText(p, sansRegular, 10, CONTENT_W);
    for (const line of lines) {
      page.drawText(line, { x: MARGIN_X, y, size: 10, font: sansRegular, color: inkSoft });
      y -= 14;
    }
    y -= 8;
  }

  // Details box
  const boxH = 114;
  page.drawRectangle({
    x: MARGIN_X,
    y: y - boxH,
    width: CONTENT_W,
    height: boxH,
    color: panelBg,
    borderColor: panelBorder,
    borderWidth: 0.8,
  });

  const detailPairs: Array<[string, string]> = [
    ["Intern Full Name", `${input.internFullName} (${input.internEmail})`],
    ["Position & Department", `${input.positionTitle} — ${input.department}`],
    [
      "Internship Dates & Duration",
      `${formatLongDate(input.startDate)} to ${formatLongDate(input.endDate)} (${formatDurationLabel(input.durationDays)})`,
    ],
    ["Work Mode & Weekly Hours", `${formatWorkModeLabel(input.workMode)} · ${input.weeklyHours} hours/week`],
    ["Compensation Classification", formatCompensationLabel(input.compensationType, null)],
    ["Industry Supervisor", input.supervisorName || "HIRZEXA Department Lead"],
  ];

  let dy = y - 18;
  for (const [label, val] of detailPairs) {
    page.drawText(toWinAnsiSafe(`${label}:`), {
      x: MARGIN_X + 14,
      y: dy,
      size: 8.5,
      font: sansBold,
      color: inkMuted,
    });
    page.drawText(toWinAnsiSafe(val).slice(0, 62), {
      x: MARGIN_X + 168,
      y: dy,
      size: 9,
      font: sansBold,
      color: ink,
    });
    dy -= 16;
  }

  y -= boxH + 22;

  const closing = [
    `HIRZEXA will maintain attendance and project evaluation records throughout the internship and will gladly complete any university evaluation forms or verification requests directed to careers@hirzexa.com.`,
    `Upon successful completion, an independently verifiable Certificate of Internship Completion (verifiable via hirzexa.com/verify) will be issued to the student.`,
  ];

  for (const p of closing) {
    const lines = wrapText(p, sansRegular, 10, CONTENT_W);
    for (const line of lines) {
      page.drawText(line, { x: MARGIN_X, y, size: 10, font: sansRegular, color: inkSoft });
      y -= 14;
    }
    y -= 8;
  }

  y -= 16;
  page.drawText("Sincerely,", { x: MARGIN_X, y, size: 10, font: sansRegular, color: inkSoft });
  y -= 12;

  if (founderSigBuf) {
    try {
      const fSig = await pdfDoc.embedPng(founderSigBuf);
      const dims = fSig.scaleToFit(140, 44);
      page.drawImage(fSig, { x: MARGIN_X, y: y - 44, width: dims.width, height: dims.height });
    } catch {
      // skip
    }
  }
  y -= 54;
  page.drawLine({
    start: { x: MARGIN_X, y },
    end: { x: MARGIN_X + 200, y },
    thickness: 0.8,
    color: ink,
  });
  page.drawText(toWinAnsiSafe(input.founderName || "Hassan Alwaqedi"), {
    x: MARGIN_X,
    y: y - 14,
    size: 10,
    font: sansBold,
    color: ink,
  });
  page.drawText(toWinAnsiSafe(input.founderTitle || "Founder & CEO · HIRZEXA (hirzexa.com)"), {
    x: MARGIN_X,
    y: y - 27,
    size: 8.5,
    font: sansRegular,
    color: inkMuted,
  });

  drawFooter(page, 1, 1, input.offerNumber, sansRegular);

  const pdfBytes = await pdfDoc.save();
  const sha256 = createHash("sha256").update(pdfBytes).digest("hex");
  return { pdfBytes, sha256 };
}
