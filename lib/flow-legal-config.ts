/** Founder-confirmed operator identity. Null fields are release blockers, never fictional values. */
export const FLOW_LEGAL = {
  operator: "Hassan Alwaqedi",
  brand: "HIRZEXA",
  product: "HIRZEXA Flow",
  website: "https://hirzexa.com",
  incorporated: false,
  businessAddress: null as string | null,
  governingLaw: null as string | null,
  jurisdiction: null as string | null,
  effectiveDate: "2026-11-27",
  updatedDate: "2026-11-27",
  privacyEmail: "privacy@hirzexa.com",
  supportEmail: "support@hirzexa.com",
  privacyRequestPath: "/contact?category=Privacy%20%26%20Data%20Protection",
} as const;
