import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import { PORTAL_BASE_PATH, PORTAL_TOKEN_AUDIENCE } from "./config";

let ephemeralFallbackKey: Buffer | null = null;

function getEncryptionKey(): Buffer {
  const configured = (process.env.FLOW_PORTAL_SESSION_SECRET || "").trim();
  if (configured.length >= 16) {
    return createHash("sha256").update(configured, "utf8").digest();
  }
  if (!ephemeralFallbackKey) {
    ephemeralFallbackKey = randomBytes(32);
  }
  return ephemeralFallbackKey;
}

export function generateRandomToken(byteLength = 32): string {
  return randomBytes(byteLength).toString("base64url");
}

export function generatePkcePair(): {
  codeVerifier: string;
  codeChallenge: string;
} {
  // RFC 7636: 43-128 characters from [A-Za-z0-9-._~]
  const codeVerifier = randomBytes(48).toString("base64url");
  const codeChallenge = createHash("sha256")
    .update(codeVerifier, "ascii")
    .digest("base64url");
  return { codeVerifier, codeChallenge };
}

export function constantTimeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

/**
 * Encrypts a JSON payload into a compact base64url AES-256-GCM cookie value.
 * Format: <iv_b64u>.<tag_b64u>.<ciphertext_b64u> (strictly [A-Za-z0-9._-]+).
 */
export function sealPayload<T extends object>(payload: T): string {
  const key = getEncryptionKey();
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const plaintext = Buffer.from(JSON.stringify(payload), "utf8");
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("base64url")}.${tag.toString("base64url")}.${ciphertext.toString("base64url")}`;
}

export function unsealPayload<T>(sealed: string | undefined): T | null {
  if (!sealed) return null;
  const parts = sealed.split(".");
  if (parts.length !== 3) return null;
  try {
    const [ivStr, tagStr, dataStr] = parts;
    const iv = Buffer.from(ivStr, "base64url");
    const tag = Buffer.from(tagStr, "base64url");
    const data = Buffer.from(dataStr, "base64url");
    if (iv.length !== 12 || tag.length !== 16 || data.length === 0) {
      return null;
    }
    const decipher = createDecipheriv("aes-256-gcm", getEncryptionKey(), iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([decipher.update(data), decipher.final()]);
    return JSON.parse(decrypted.toString("utf8")) as T;
  } catch {
    return null;
  }
}

/**
 * Validates and normalizes return destinations strictly within /admin.flow.
 * Rejects corporate /admin paths, external origins, protocol-relative URLs,
 * backslashes, and encoded traversal sequences.
 */
export function sanitizePortalReturnPath(raw: string | null | undefined): string {
  const fallback = PORTAL_BASE_PATH;
  const value = (raw || "").trim();
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    /[\\\r\n]/.test(value)
  ) {
    return fallback;
  }
  try {
    const parsed = new URL(value, "https://portal.invalid");
    const decoded = decodeURIComponent(parsed.pathname);
    if (
      parsed.origin !== "https://portal.invalid" ||
      decoded !== parsed.pathname
    ) {
      return fallback;
    }
    if (
      parsed.pathname === PORTAL_BASE_PATH ||
      parsed.pathname.startsWith(`${PORTAL_BASE_PATH}/`)
    ) {
      return parsed.pathname + parsed.search;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

/**
 * Verifies that an access token carries the portal-scoped JWT audience
 * (`aud === "hirzexa-flow-portal"`). Rejects native-client JWTs
 * (`aud === "hirzexa-flow-client"`) or malformed JWT payloads so desktop/mobile
 * tokens can never be sealed or used as unrestricted portal credentials.
 *
 * Cryptographic signature verification remains authoritative in Repository A.
 */
export function isValidPortalAccessToken(accessToken: string | undefined | null): boolean {
  if (!accessToken || typeof accessToken !== "string") return false;
  const trimmed = accessToken.trim();
  if (!trimmed) return false;
  const segments = trimmed.split(".");
  if (segments.length === 3) {
    try {
      const payloadJson = Buffer.from(segments[1], "base64url").toString("utf8");
      const claims = JSON.parse(payloadJson) as { aud?: unknown };
      if (typeof claims.aud === "string") {
        return claims.aud === PORTAL_TOKEN_AUDIENCE;
      }
      if (Array.isArray(claims.aud)) {
        return claims.aud.includes(PORTAL_TOKEN_AUDIENCE);
      }
      return false;
    } catch {
      return false;
    }
  }
  // In production, Flow API strictly issues 3-segment JWTs with aud="hirzexa-flow-portal".
  // Allow opaque non-JWT tokens only in local test/dev harnesses.
  return process.env.NODE_ENV !== "production";
}
