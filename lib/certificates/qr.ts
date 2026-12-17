import QRCode from "qrcode";

/**
 * Generates a high-contrast PNG buffer locally with zero external API calls.
 * Error correction level H guarantees reliable scanning even on printed paper.
 */
export async function generateVerificationQrPngBuffer(
  verificationUrl: string,
  width = 240
): Promise<Buffer> {
  return QRCode.toBuffer(verificationUrl, {
    type: "png",
    width,
    margin: 1,
    errorCorrectionLevel: "H",
    color: {
      dark: "#111114",
      light: "#FFFFFF",
    },
  });
}

export async function generateVerificationQrDataUrl(
  verificationUrl: string,
  width = 240
): Promise<string> {
  return QRCode.toDataURL(verificationUrl, {
    type: "image/png",
    width,
    margin: 1,
    errorCorrectionLevel: "H",
    color: {
      dark: "#111114",
      light: "#FFFFFF",
    },
  });
}
