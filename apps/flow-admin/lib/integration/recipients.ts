/**
 * Pure multi-recipient email parser, validator, and deduplicator for Flow team invitations.
 *
 * Runs locally on the invitation draft only. Never sends, logs, or persists
 * recipient addresses; authoritative batch size limits, domain policies, and
 * duplicate-pending checks are enforced by the Flow backend upon submission.
 */

export const MAX_DRAFT_RECIPIENTS = 100;

export interface ParsedRecipients {
  /** Total non-empty tokens entered before deduplication. */
  rawCount: number;
  /** Deduplicated normalized tokens in original input order. */
  unique: string[];
  /** Unique valid normalized email addresses ready for submission. */
  valid: string[];
  /** Unique tokens that failed basic email syntax validation. */
  invalid: string[];
  /** Number of duplicate tokens collapsed during deduplication. */
  duplicateCount: number;
  /** Whether unique recipient count exceeds the client-side draft ceiling. */
  exceedsDraftLimit: boolean;
}

export function isValidEmailAddress(candidate: string): boolean {
  if (!candidate || candidate.length > 254) return false;
  const atIndex = candidate.indexOf("@");
  if (atIndex <= 0 || atIndex !== candidate.lastIndexOf("@")) return false;

  const local = candidate.slice(0, atIndex);
  const domain = candidate.slice(atIndex + 1);

  if (local.length > 64 || domain.length < 3 || domain.length > 253) {
    return false;
  }
  if (local.startsWith(".") || local.endsWith(".") || local.includes("..")) {
    return false;
  }
  if (domain.startsWith(".") || domain.endsWith(".") || domain.includes("..")) {
    return false;
  }

  const labels = domain.split(".");
  if (labels.length < 2) return false;
  const tld = labels[labels.length - 1];
  if (!/^[a-z]{2,63}$/.test(tld)) return false;

  for (const label of labels) {
    if (
      !label ||
      label.length > 63 ||
      !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(label)
    ) {
      return false;
    }
  }

  return /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local);
}

export function parseInvitationRecipients(rawInput: string): ParsedRecipients {
  const tokens = rawInput
    .split(/[\s,;]+/)
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);

  const seen = new Set<string>();
  const unique: string[] = [];
  let duplicateCount = 0;

  for (const token of tokens) {
    if (seen.has(token)) {
      duplicateCount += 1;
      continue;
    }
    seen.add(token);
    unique.push(token);
  }

  const valid: string[] = [];
  const invalid: string[] = [];

  for (const entry of unique) {
    if (isValidEmailAddress(entry)) valid.push(entry);
    else invalid.push(entry);
  }

  return {
    rawCount: tokens.length,
    unique,
    valid,
    invalid,
    duplicateCount,
    exceedsDraftLimit: unique.length > MAX_DRAFT_RECIPIENTS,
  };
}
