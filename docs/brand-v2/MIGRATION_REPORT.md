# HIRZEXA corporate identity migration

Prepared 28 November 2026. Local changes only: no production deployment, database rewrite or email transmission. The Terms now explicitly prohibit HIRZEXA's use of customer data for model training or fine-tuning, in English and Arabic. External-provider verification limits remain disclosed separately.

## Identity assets

`lib/brand.ts` defines the corporate identity. `public/brand/v2/` contains monochrome SVG mark and horizontal lockup, high-resolution PNG email lockup, PNG mark, icons (32/180/192/512) and social card. `scripts/generate-brand-assets.mjs` reproducibly generates raster assets using Sharp.

The supplied attachment was a raster reference, not an SVG master. The vector is a reconstruction of its three diagonal white bars, black rounded square and HIRZEXA wordmark. Exact master geometry/letterforms require the original approved vector before claiming pixel-exact reproduction. No generated photograph or AI logo was used.

Email assets use stable `https://hirzexa.com/brand/v2/` URLs. PNGs have opaque white backing, explicit dimensions and alt text; existing plain-text alternatives remain. Production URLs cannot serve new files until an approved deployment. Legacy files remain unchanged for historical messages and documents.

## Audited and updated surfaces

| Surface | Implementation |
| --- | --- |
| Public header/footer and Flow capsules | `components/flow/chrome.tsx`, `primitives.tsx`, central monochrome mark |
| Legacy navigation still available to components | `components/navigation/SiteHeader.tsx` uses central mark |
| Booking experience | `components/booking/DiscoveryBookingSection.tsx`; booking logic untouched |
| Admin shell covering CRM, recruitment, employees, sales, integrations and audit | `components/admin-shell-chrome.tsx`; scoped decorative blue/purple colors neutralized in `app/admin/admin.css`; semantic status colors retained |
| Authentication/activation/MFA | `app/admin/login/page.tsx`, `components/admin-activate-client.tsx`, `admin-mfa-client.tsx`; same role/session logic |
| AI response avatar | `components/agent/AIResponseCard.tsx` |
| Candidate scheduler/status experience | `components/interview/CandidateSchedulerClient.tsx`, scheduler stylesheet |
| Metadata/icons/social sharing | `app/layout.tsx`, `app/manifest.ts`, `lib/flow-metadata.ts`, `lib/social-card-renderer.ts` including embedded PNG generation |
| Contact departmental routing and acknowledgments | `lib/email-templates.ts`, `lib/crm.ts` |
| Recruitment acknowledgments | Both language variants in `lib/email-templates.ts` |
| Recruitment correspondence | `lib/recruitment/email-templates.ts`: application thank-you, general recruitment, interview invitation/follow-up, request information, application update and custom messages |
| Candidate interview lifecycle | `lib/interviews/email-templates.ts`: invitation, confirmation, reminder, rescheduling, cancellation, expiry, interviewer notification |
| Employee invitation/account activation email | `lib/email-templates.ts` |
| Discovery/CRM meetings | `lib/crm-meetings/templates.ts`: confirmation, rescheduling, cancellation, reminders and custom correspondence; scheduling/OAuth/Google links untouched |
| Delivery and queued messages | `lib/email/transactional.ts` applies branding idempotently at delivery, including old queued HTML, without rewriting stored historical records |
| Diagnostic mail | `lib/settings/diagnostics.ts` |

## Shared email system

`lib/email/brand.ts` exports EmailLogo, EmailHeader, EmailFooter, EmailButton, EmailLayout, EmailTypography, EmailDivider and EmailSignature. Existing builders use a shared presentation adapter to retain their content/layout and neutralize their inline corporate colors. Only style attributes and recognized company logo image tags are transformed; links, subjects, recipients, message text and provider/calendar branding remain intact. Future mail through the common transactional sender receives the same identity. A marker prevents duplicate application.

The existing HTML structures are deliberately retained beneath the shared shell. This is a migration adapter, not a rewrite of every template. Existing source templates still contain legacy color literals that are neutralized in generated HTML; the preview tests check rendered output rather than claiming those source strings vanished.

## Data-backed templates and documents

Recruitment templates store editable text/Markdown and render through the common builder. CRM meeting templates likewise render editable message text. Queued HTML passes through the shared sender. No production database rows were inspected or modified; arbitrary remotely managed templates outside these paths remain an external audit requirement.

Repository search found CV parsing/upload and generated job social cards, plus calendar ICS generation. No independent PDF report, internship agreement, proposal or offer-document generator was found in this checkout. Recruitment custom/update correspondence receives the common branding; this does not establish dedicated offer/acceptance/rejection workflows that are absent from source. Existing uploaded CVs, attachments, historical correspondence and previously generated files are unchanged. Calendar ICS contains event data, not an embedded corporate logo.

Supabase-hosted password/reset/authentication templates and Google-controlled invitations are outside repository HTML. The latter must retain Google's branding. Supabase dashboard templates require separate review with account access; they were not silently changed.

## Validation and limitations

- 29 bilingual interview/recruitment/application/employee email preview checks passed; files in `previews/`, results in `test-results.json`.
- Adapter tests verify idempotency and unchanged message text/link destinations, and reject residual chromatic inline hex colors in generated previews.
- Existing 11 meeting communications/reminder tests passed in the isolated fixture; contact suite passed departmental routing, bilingual templates, anti-spam, webhook handling and fallback checks. No real recipients were contacted.
- TypeScript and ESLint passed; two pre-existing admin-products image warnings remain. Final production build passed, including authentication and social assets.
- Browser screenshots and results are generated by `scripts/verify-flow-browser.mjs --brand` under `docs/flow`. Admin login is publicly testable; authenticated dashboard screenshots require a controlled authorized session. Source audit does not substitute for those screenshots.
- Actual Gmail, Outlook and Apple Mail client rendering and automatic dark-mode inversion have not been tested. PNG backing and inline email tables improve compatibility but are not cross-client proof. Preview files contain only synthetic recipients/content.
- Local PNG, SVG, icon and social-card endpoints all returned HTTP 200 with correct image MIME types. Production HTTPS image accessibility remains a post-deployment check. Do not send production emails using the new URLs before deploying the assets.

## Remaining legacy references

Old `public/brand/` and `public/og/` files, old Flow OG and previously captured screenshots/reports remain as historical artifacts. Current component logo paths, manifest and metadata point to v2. Source email color literals are handled by the central presentation adapter. Old technical identifiers such as `devtech_locale`, package name and database/configuration names remain because changing them is unrelated to visible branding and could break persisted settings or integrations.

Release remains pending approval of the reconstructed vector, external-template inventory, authenticated screenshots, real email-client checks and production asset verification. This report does not claim all external branding surfaces are verified.
`--brand` browser verification passed 48 checks (home, Terms, admin login; English/Arabic; eight widths), with screenshots saved in docs/flow/screenshots and no layout/runtime errors. Initial admin-language check was corrected by setting the locale cookie used by authenticated routes. Routing checks passed 15 redirects, 15 pages, 20 links, Arabic 404 and unauthenticated admin protection.
