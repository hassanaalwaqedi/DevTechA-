# Customer administration design specification

Proposed for review, 29 November 2026. This is a design specification, not an implemented portal. The supplied attachment contains the written brief only; Wispr screenshots were not present. Use the approved seven-section structure now and compare behavior against the references when supplied. Do not copy Wispr branding or assets.

## Shared shell

The confirmed customer entry is `https://hirzexa.com/admin.flow`. All customer navigation and sign-in return destinations stay within that mount, subject to the approved Flow authentication contract. The customer shell must not display the internal HIRZEXA dashboard or redirect to its login.

Use a compact application layout: 232px sidebar at desktop sizes, a 64px utility header, and a content column with 24–32px padding. Keep ordinary section gaps near 24px and row heights around 48–56px. Avoid a marketing hero, oversized metric cards or decorative charts. Place the existing HIRZEXA monochrome lockup and “Flow” product label above an organization selector. The selected organization's name and any backend-provided status must remain visible.

The navigation order is fixed:

| English | Arabic | Icon concept |
| --- | --- | --- |
| Home | الرئيسية | Home |
| Usage | الاستخدام | Chart |
| Team | الفريق | Users |
| Audit Logs | سجلات التدقيق | History |
| Settings | الإعدادات | Settings |
| Billing | الفوترة | Card |
| Privacy | الخصوصية | Shield |

Use a neutral active background and `aria-current="page"`. Account, locale, theme and sign-out belong in the utility area; the organization selector does not establish membership. No CRM, candidates, recruitment, internal agents or corporate employee search appears in this navigation. All seven sections exist in the review shell; later action/data visibility comes from backend capabilities, with explicit restricted states when appropriate.

At 768–1199px, allow a collapsed rail or navigation drawer while keeping readable table columns and full labels available. Below 768px, use a labeled menu button and focus-managed drawer, single-column summaries and either prioritized table columns or an explicitly scrollable table region. Test 390px mobile, 768px tablet, 1024px and 1440px desktop, 200% zoom, keyboard-only use and both text directions.

## Visual tokens

These are proposed portal tokens. Keep them scoped to the independent application and validate contrast during T1.

| Token | Warm neutral light | Charcoal dark |
| --- | --- | --- |
| Canvas | `#F7F5F2` | `#171717` |
| Surface | `#FFFFFF` | `#202020` |
| Raised/hover surface | `#EFEBE6` | `#2B2B2B` |
| Primary text | `#1B1B1B` | `#F4F2EE` |
| Secondary text | `#625E58` | `#BCB7AF` |
| Decorative divider | `#DED9D2` | `#424242` |
| Input/control boundary | `#8C857C` | `#85807A` |
| Primary action | Charcoal background, white label | Off-white background, charcoal label |
| Focus ring | Charcoal with contrasting offset | Off-white with contrasting offset |

Use a 4px spacing scale, modest 6–10px radii and restrained shadows only for overlays. Monochrome icons are 18–20px. Statuses always include text; subtle semantic accents may identify errors or caution without creating colored dashboard backgrounds. Divider colors are decorative, not the sole focus/input affordance. Keep normal text contrast at least 4.5:1 and meaningful UI boundaries at least 3:1 as implementation acceptance targets.

Use Inter for English and IBM Plex Sans Arabic for Arabic, with 16px body text, 14px labels, 24–28px page titles and 12–13px secondary metadata only. Preserve the current logo on a neutral white plate in dark mode unless an approved inverse asset is supplied. Do not recolor or reconstruct the mark. Transitions should be brief (roughly 120ms) and disappear under reduced-motion preferences.

Use CSS logical properties, mirrored navigation placement and appropriate icon direction. Keep emails, opaque IDs and mixed-script resource labels in isolated LTR spans where needed. Use locale-aware date/number formatting and an explicit reporting timezone supplied by the contract. Arabic translation must cover validation messages, permission states, table labels, loading text, dialog actions and export status. Do not reuse the corporate admin's forced-English wrapper.

## Page specifications

### Home

Header: authoritative organization name; subscription/trial status only if present. Follow with a compact summary strip for member count, assigned seats, pending invitations and supported join requests, then a usage summary and management shortcuts. Show trial expiry with its actual date/timezone and backend state. Each metric includes period/freshness where meaningful. Do not compute paid status from marketing plan names or display fabricated zeros, percentages or trends.

Shortcuts lead to Team, Settings, Usage and supported Billing details. Counts can independently fail without concealing successful sections. A missing contract displays “Organization data is not connected” in the local shell, with no company name or numbers presented as real.

### Usage

Place the supported date-period filter and timezone near the title. Use compact aggregate summaries for dictated words, active users, meeting usage and product adoption only when the contract defines them. Department breakdown is a table or restrained chart backed by real aggregates. Provide a tabular equivalent for charts. Unsupported metrics are omitted or explicitly labeled unavailable; a disabled export explains that export is not available.

Never request private email contents, dictated text, recordings or meeting transcripts. Distinguish a true zero, no activity in the selected period, delayed metering, permission denial and a failed request. Metric definitions, time units, aggregation/privacy thresholds and export scope must be agreed with backend engineering.

### Team

Use a searchable member table with supported columns: name, email, backend role label, department, membership status and seat assignment. Keep pending invitations in a separate tab/section; add join requests only when supported. Search, pagination, sorting and counts follow server semantics; do not imply that client filtering covers all members when only one page is loaded.

The invitation drawer accepts one or multiple email addresses when supported, validates formatting/deduplication for usability, and displays authoritative role choices and seat rules. The backend issues and sends invitations. Show per-recipient results, pending delivery, expiry and failure without treating a queued request as delivered. Resend/revoke availability must come from current invitation state and capabilities.

Member menus can offer role change, department, seat assignment, suspension and removal only after contracts and enforcement exist. Destructive/privileged actions require a confirmation showing organization, target and effect. Bulk selection clearly distinguishes selected rows from all filtered members; never imply an unsupported “select all.” Clear selection on organization changes. Handle last-owner protection, unavailable seats, concurrent changes and partial bulk errors from the backend.

### Audit Logs

Use a table for timestamp, event type, actor, resource and outcome. Include date/event filters, pagination and only supported exports. Use opaque event IDs as stable row keys. A details panel may show only allowlisted fields from a redacted schema, not an arbitrary raw JSON payload. Never expose credentials, tokens, private messages or another organization's events. Export is subject to the same authorization and filters as the visible list.

### Settings

Organize subsections for General, Dictation, Notetaker, Shared Resources, Sharing, Retention, Integrations and Security. A section appears as actionable only when the backend supports and enforces it. Unsupported sections show a concise availability explanation without switches that look enabled.

Differentiate **organization requirement** from **personal preference** through explicit labels, scope and enforcement text. Show the effective value and inherited/locked status only when supplied. Provide changed-field review and explicit Save/Cancel; validate server errors at the field; handle concurrency using the contract's version mechanism. No optimistic “policy enabled” message before backend confirmation.

### Billing

Read-only summary: actual plan, subscription status, trial expiry, billing cycle, purchased/assigned seats and renewal date. Invoices appear only if returned through a documented authorized operation. Seat-management presentation can show assigned versus available seats, while any allocation write follows the approved Team contract. No checkout, payment collection, plan-upgrade promise, invented price, generated invoice or trial eligibility assumption. Use “Unavailable” for missing information rather than “Free” or “Paid.”

### Privacy

Link to the existing official `/privacy` and `/terms` pages on `hirzexa.com`, preserving locale where supported. Display organization privacy/data controls and retention values only if authoritative. Show only verified legal agreements with their approved version/date and access rules. No placeholder DPA or claims of SOC 2, HIPAA, ISO 27001 or other unverified certifications. Do not present a deletion/export-request button until its supported request workflow and effects are known.

## Required state vocabulary

| State | Presentation and behavior |
| --- | --- |
| Loading | Section-sized skeleton or progress text, `aria-busy`, stable layout; no temporary numeric zero. |
| Empty | Backend returned a valid empty result; explain the selected period/filter and offer only permitted actions. |
| Unauthenticated/expired | Clear private data; sign-in prompt; validated internal return destination. Do not redirect to corporate login. |
| Unauthorized | Access-restricted explanation; no sensitive rows in HTML/client state; no fallback to a broader query. |
| Unavailable contract/capability | Explicit integration or availability message; do not fetch a guessed operation. Distinct from an empty team. |
| Error/offline | Scoped error and safe retry for reads; preserve unsent form input where safe; no false success. |
| Conflict | Explain stale state and refresh/review before resubmission; do not overwrite silently. |
| Rate-limited | Respect retry timing supplied by backend; prevent rapid retries. |
| Success | Show only after authoritative confirmation, distinguishing accepted/queued/completed outcomes. |
| Partial bulk failure | Per-item results and safe retry of failed items only under contract idempotency semantics. |

Dialogs need an accessible name, focus containment, Escape behavior when appropriate, focus restoration and a safe default action. Forms need persistent labels, linked error messages and keyboard access. Table headers, pagination and filters need clear names. Status changes should be announced without repeated screen-reader noise. The local shell must visibly label its disconnected state and must not contain production success simulations.
