import "server-only";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { generateVerificationQrPngBuffer } from "./qr";
import { formatLongDate, getCertificateTypeTitle } from "./generator";
import { toWinAnsiSafe } from "./validation";
import type { CertificateType } from "./types";

// Standard A4 Landscape in PDF points (297mm × 210mm)
const A4_WIDTH = 841.89;
const A4_HEIGHT = 595.28;

export interface CertificateRenderInput {
  certificateNumber: string;
  certificateType: CertificateType;
  internFullName: string;
  department: string | null;
  position: string | null;
  startDate: string;
  endDate: string;
  durationLabel: string;
  issueDate: string;
  description: string;
  competencies: string[];
  finalProject: string | null;
  verificationUrl: string;
  companyDisplayName: string;
  companyTagline: string;
  programName: string;
  founderName: string;
  founderTitle: string;
  brandLogoPath: string;
  signatureAssetPath?: string | null;
  isPreview?: boolean;
}

export interface RenderedCertificatePdf {
  pdfBytes: Uint8Array;
  sha256: string;
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const safe = toWinAnsiSafe(text);
  if (!safe) return [];
  const words = safe.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawCenteredText(
  page: PDFPage,
  text: string,
  y: number,
  font: PDFFont,
  size: number,
  color: ReturnType<typeof rgb>
) {
  const safe = toWinAnsiSafe(text);
  if (!safe) return;
  const width = font.widthOfTextAtSize(safe, size);
  page.drawText(safe, {
    x: (A4_WIDTH - width) / 2,
    y,
    size,
    font,
    color,
  });
}

async function tryLoadPublicPng(assetRelativePath: string | null | undefined): Promise<Buffer | null> {
  if (!assetRelativePath) return null;
  const cleaned = assetRelativePath.replace(/^\/+/, "");
  if (cleaned.includes("..")) return null;
  const candidates = [
    join(process.cwd(), "public", cleaned),
    join(process.cwd(), "public", "brand", "v2", "hirzexa-mark.png"),
  ];
  for (const fullPath of candidates) {
    try {
      const buf = await readFile(fullPath);
      if (buf.length > 0) return buf;
    } catch {
      // try next candidate
    }
  }
  return null;
}

export async function renderCertificatePdf(
  input: CertificateRenderInput
): Promise<RenderedCertificatePdf> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(`${input.companyDisplayName} - ${getCertificateTypeTitle(input.certificateType)}`);
  pdfDoc.setAuthor(input.companyDisplayName);
  pdfDoc.setSubject(`Certificate ${input.certificateNumber} for ${toWinAnsiSafe(input.internFullName)}`);
  pdfDoc.setCreator(`${input.companyDisplayName} Global Internship Certificate System`);
  pdfDoc.setProducer(`${input.companyDisplayName}`);
  pdfDoc.setCreationDate(new Date());

  const page = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);

  const serifBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const serifRegular = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const sansBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const sansRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  // Palette: Premium HIRZEXA corporate monochrome + warm subtle editorial paper tint
  const paperBg = rgb(0.992, 0.988, 0.980);
  const inkPrimary = rgb(0.08, 0.08, 0.095);
  const inkSecondary = rgb(0.32, 0.32, 0.35);
  const inkMuted = rgb(0.48, 0.48, 0.51);
  const borderOuter = rgb(0.10, 0.10, 0.12);
  const borderInner = rgb(0.76, 0.73, 0.68);
  const accentRule = rgb(0.18, 0.18, 0.21);

  // Paper background
  page.drawRectangle({
    x: 0,
    y: 0,
    width: A4_WIDTH,
    height: A4_HEIGHT,
    color: paperBg,
  });

  // Outer architectural double border
  page.drawRectangle({
    x: 24,
    y: 24,
    width: A4_WIDTH - 48,
    height: A4_HEIGHT - 48,
    borderColor: borderOuter,
    borderWidth: 2.2,
  });
  page.drawRectangle({
    x: 33,
    y: 33,
    width: A4_WIDTH - 66,
    height: A4_HEIGHT - 66,
    borderColor: borderInner,
    borderWidth: 0.9,
  });

  // Subtle top accent bar inside frame
  page.drawRectangle({
    x: 33,
    y: A4_HEIGHT - 39,
    width: A4_WIDTH - 66,
    height: 6,
    color: borderOuter,
  });

  // Optional subtle DRAFT preview watermark when previewing before issuance
  if (input.isPreview) {
    drawCenteredText(
      page,
      "PREVIEW - NOT YET ISSUED",
      A4_HEIGHT / 2 - 20,
      sansBold,
      44,
      rgb(0.90, 0.88, 0.85)
    );
  }

  // Brand mark + Header block
  let cursorY = A4_HEIGHT - 84;
  const logoBuf = await tryLoadPublicPng(input.brandLogoPath);
  if (logoBuf) {
    try {
      const logoImg = await pdfDoc.embedPng(logoBuf);
      const logoSize = 30;
      page.drawImage(logoImg, {
        x: (A4_WIDTH - logoSize) / 2,
        y: cursorY,
        width: logoSize,
        height: logoSize,
      });
      cursorY -= 18;
    } catch {
      cursorY -= 4;
    }
  }

  drawCenteredText(page, input.companyDisplayName.toUpperCase(), cursorY, sansBold, 15, inkPrimary);
  cursorY -= 14;
  drawCenteredText(page, input.companyTagline.toUpperCase(), cursorY, sansRegular, 8.5, inkMuted);

  // Subtle divider
  cursorY -= 12;
  page.drawLine({
    start: { x: A4_WIDTH / 2 - 65, y: cursorY },
    end: { x: A4_WIDTH / 2 + 65, y: cursorY },
    thickness: 0.8,
    color: borderInner,
  });

  // Certificate Title & Program Name
  cursorY -= 28;
  const titleText = getCertificateTypeTitle(input.certificateType);
  drawCenteredText(page, titleText, cursorY, serifBold, 22, inkPrimary);
  cursorY -= 16;
  drawCenteredText(page, input.programName.toUpperCase(), cursorY, sansBold, 9.5, inkSecondary);

  // Recipient block
  cursorY -= 26;
  const awardLead =
    input.certificateType === "experience_letter"
      ? "This letter is issued to:"
      : "This certificate is awarded to:";
  drawCenteredText(page, awardLead, cursorY, sansRegular, 10.5, inkSecondary);

  cursorY -= 36;
  const safeName = toWinAnsiSafe(input.internFullName);
  const nameSize = safeName.length > 34 ? 26 : 32;
  drawCenteredText(page, safeName, cursorY, serifBold, nameSize, inkPrimary);

  // Underline beneath recipient name
  cursorY -= 10;
  page.drawLine({
    start: { x: A4_WIDTH / 2 - 190, y: cursorY },
    end: { x: A4_WIDTH / 2 + 190, y: cursorY },
    thickness: 0.9,
    color: borderInner,
  });

  // Department / Position (only when documented)
  const trackParts = [input.department, input.position].filter(
    (v): v is string => Boolean(v && v.trim())
  );
  if (trackParts.length > 0) {
    cursorY -= 20;
    const deptLead =
      input.certificateType === "experience_letter"
        ? "For verified internship participation in:"
        : "For successfully completing the internship program in:";
    drawCenteredText(page, deptLead, cursorY, sansRegular, 10, inkSecondary);
    cursorY -= 17;
    drawCenteredText(page, trackParts.join(" — "), cursorY, sansBold, 12.5, inkPrimary);
  }

  // Internship Period & Duration
  cursorY -= 22;
  const periodLine = `Internship Period: ${formatLongDate(input.startDate)} - ${formatLongDate(input.endDate)}   |   Duration: ${input.durationLabel}`;
  drawCenteredText(page, periodLine, cursorY, sansBold, 10, inkPrimary);

  // Program Description Paragraph
  cursorY -= 22;
  const descLines = wrapText(input.description, serifRegular, 11, 610);
  for (const line of descLines.slice(0, 3)) {
    drawCenteredText(page, line, cursorY, serifRegular, 11, inkSecondary);
    cursorY -= 15;
  }

  // Verified Skills & Competencies (ONLY if documented)
  const cleanCompetencies = input.competencies
    .map((c) => toWinAnsiSafe(c))
    .filter(Boolean)
    .slice(0, 8);
  if (cleanCompetencies.length > 0) {
    cursorY -= 6;
    const compLine = `Verified Skills & Competencies: ${cleanCompetencies.join("  *  ")}`;
    const compLines = wrapText(compLine, sansRegular, 9.2, 640);
    for (const line of compLines.slice(0, 2)) {
      drawCenteredText(page, line, cursorY, sansRegular, 9.2, inkPrimary);
      cursorY -= 13;
    }
  }

  // Final Project (ONLY if documented)
  if (input.finalProject && toWinAnsiSafe(input.finalProject)) {
    cursorY -= 4;
    const projLines = wrapText(`Final Project: ${input.finalProject}`, sansBold, 9.5, 640);
    for (const line of projLines.slice(0, 2)) {
      drawCenteredText(page, line, cursorY, sansBold, 9.5, inkPrimary);
      cursorY -= 13;
    }
  }

  // =========================================================================
  // Footer Row: Left = Signature | Center = ID & Issue Date | Right = QR Code
  // =========================================================================
  const footerBaseY = 76;

  // Left: Authorized Signature
  const sigX = 74;
  const sigWidth = 195;
  if (input.signatureAssetPath) {
    const sigBuf = await tryLoadPublicPng(input.signatureAssetPath);
    if (sigBuf) {
      try {
        const sigImg = await pdfDoc.embedPng(sigBuf);
        const dims = sigImg.scaleToFit(140, 34);
        page.drawImage(sigImg, {
          x: sigX + (sigWidth - dims.width) / 2,
          y: footerBaseY + 34,
          width: dims.width,
          height: dims.height,
        });
      } catch {
        // ignore invalid signature asset gracefully
      }
    }
  }
  page.drawText("Authorized Signature", {
    x: sigX,
    y: footerBaseY + 72,
    size: 8.5,
    font: sansRegular,
    color: inkMuted,
  });
  page.drawLine({
    start: { x: sigX, y: footerBaseY + 30 },
    end: { x: sigX + sigWidth, y: footerBaseY + 30 },
    thickness: 0.9,
    color: accentRule,
  });
  page.drawText(toWinAnsiSafe(input.founderName), {
    x: sigX,
    y: footerBaseY + 15,
    size: 11,
    font: sansBold,
    color: inkPrimary,
  });
  page.drawText(toWinAnsiSafe(input.founderTitle), {
    x: sigX,
    y: footerBaseY + 2,
    size: 9,
    font: sansRegular,
    color: inkSecondary,
  });

  // Center: Certificate ID & Issue Date
  drawCenteredText(page, `Certificate ID: ${input.certificateNumber}`, footerBaseY + 34, sansBold, 9.5, inkPrimary);
  drawCenteredText(page, `Issued on ${formatLongDate(input.issueDate)}`, footerBaseY + 20, sansRegular, 8.8, inkSecondary);
  drawCenteredText(page, input.verificationUrl, footerBaseY + 6, sansRegular, 8, inkMuted);

  // Right: Local QR Code embedded directly in PDF
  const qrBuffer = await generateVerificationQrPngBuffer(input.verificationUrl, 240);
  const qrImage = await pdfDoc.embedPng(qrBuffer);
  const qrSize = 70;
  const qrX = A4_WIDTH - 74 - qrSize;
  const qrY = footerBaseY + 14;
  page.drawRectangle({
    x: qrX - 4,
    y: qrY - 4,
    width: qrSize + 8,
    height: qrSize + 8,
    color: rgb(1, 1, 1),
    borderColor: borderInner,
    borderWidth: 0.7,
  });
  page.drawImage(qrImage, {
    x: qrX,
    y: qrY,
    width: qrSize,
    height: qrSize,
  });
  const scanLabel = "Scan to verify";
  const scanW = sansRegular.widthOfTextAtSize(scanLabel, 7.5);
  page.drawText(scanLabel, {
    x: qrX + (qrSize - scanW) / 2,
    y: footerBaseY + 1,
    size: 7.5,
    font: sansRegular,
    color: inkMuted,
  });

  // Subtle legal footer inside lower frame (never prominent on front body)
  const legalFooter =
    "Issued by HIRZEXA as a professional record of internship engagement. Not a government or university accreditation. Verify authenticity at hirzexa.com/verify.";
  drawCenteredText(page, legalFooter, 44, sansRegular, 7, inkMuted);

  const pdfBytes = await pdfDoc.save();
  const sha256 = createHash("sha256").update(Buffer.from(pdfBytes)).digest("hex");

  return { pdfBytes, sha256 };
}
