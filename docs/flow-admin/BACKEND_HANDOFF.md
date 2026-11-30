# Flow engineering integration handoff

Prepared by website engineering on 29 November 2026. Intended recipient: the independent Flow engineering agent working with Antigravity/Gemini. Delivery status: **prepared locally, not transmitted**. No files in the Flow repository were changed.

## Requested outcome

Supply one approved, versioned browser-admin integration package. The website will implement the customer interface and a narrowly scoped browser-session/transport adapter. Flow remains the only authority for authentication, organizations, membership, invitations, RBAC, policies, usage, entitlements and subscriptions. Website Supabase, internal employee data and CRM APIs will not be used for customer management.

The owner confirmed the customer entry as **`https://hirzexa.com/admin.flow`**: origin `https://hirzexa.com`, base path `/admin.flow`. The independent portal application will be mounted there, preserving the path in the browser. It must never redirect customers to the internal HIRZEXA dashboard or `/admin/login`. The existing `/admin` routes and corporate credentials remain unrelated to Flow customer authority. This URL selection is not an authentication client registration or deployment approval. Agree exact callback URLs and local sandbox origins through the authentication contract; do not register a guessed callback. Browser-facing portal APIs must remain under `/admin.flow` so the portal session can be scoped to that mount.

## Package requirements

| Required file | Required contents |
| --- | --- |
| `openapi.json` | Actual supported operations with stable operation IDs, schemas, validation constraints, nullability, enums, pagination/filter rules, errors, security schemes and version metadata. No placeholder success endpoints. |
| `AUTH_CONTRACT.md` | Approved browser/native identity relationship; browser login/session/callback flow; token custody if applicable; cookie/CSRF/origin rules; expiry/refresh/revocation/logout; invitation acceptance; MFA/step-up; redirect rules. |
| `RBAC_MATRIX.md` | Backend role/capability identifiers, operation mapping, organization scope, owner safeguards, role transitions, permission invalidation and negative authorization requirements. |
| `TEAM_DATA_MODEL.md` | Organization, user, membership, invitation, department and seat relationships; lifecycle/state machines; ID semantics; deletion/suspension effects; tenant ownership invariants. |
| `INTEGRATION_GUIDE.md` | Approved sandbox/production base URLs, setup, credential provisioning through a secure channel, sample redacted requests/responses, browser configuration, limits, timeouts, observability and test procedure. |
| `INTEGRATION_STATUS.md` | Supported, planned, unsupported and blocked capabilities mapped to the website register; no unsupported control should appear functional. |
| `CHANGELOG.md` | Package/backend release mapping, compatibility, breaking changes, deprecations and migration instructions. |

Include package version, backend commit/release, publication date, approver/review reference and a checksum or immutable artifact reference. Do not put live secrets or real employee/customer content in this handoff. Redacted examples and synthetic sandbox fixtures belong in a test environment, never as production fallback data.

## Unresolved requirements

| Request | Related tracker IDs | Required answer |
| --- | --- | --- |
| H-01: browser authentication | AUTH-01–06 | Which flow is approved? Who owns the session and refresh? Are a server-side adapter and ephemeral credential store required? Supply exact operations and expiry/revocation behavior. |
| H-02: tenant and capabilities | ORG-01–04 | How are accessible organizations and current permissions retrieved? How is membership verified on every object/action? What happens when access is revoked or the organization changes? |
| H-03: overview | HOME-01–05, BILLING-01–04 | Which summary counts/statuses are authoritative, what do they include, and how fresh are they? Confirm join-request support explicitly. |
| H-04: member lifecycle | TEAM-01–02, TEAM-09–14 | Supply list/search/pagination, roles, suspension/removal, departments, seat allocation and bulk support, including ownership and concurrency restrictions. |
| H-05: invitation lifecycle | TEAM-03–08 | Confirm Flow-backend-owned issuance and Resend transactional delivery (strictly separate from the corporate website's Resend integration), exact delivery status enums (`queued`/`sent`/`delivered`/`bounced`/`failed`/`expired`/`revoked`/`accepted`), acceptance ownership at `/admin.flow/invite/accept`, one-time use, authenticated verified-recipient email binding, expiry, authorized resend (cooldown/token rotation) and revoke (conflict/idempotency), batch limits, per-recipient outcomes and rate limits. Propose acceptance transport without authentication tokens in URL query parameters. |
| H-06: aggregate analytics | USAGE-01–07 | Define each supported metric, units, timezone, period bounds, freshness and export. Exclude private emails/dictation/recordings/transcripts; define privacy treatment of small departments. |
| H-07: policies and enforcement | SETTINGS-01–09 | Which controls are implemented and enforced in native clients/backend? Supply effective/mandatory/inherited values, write validation, concurrency and audit behavior. Mark every other control unsupported/planned. |
| H-08: audit | AUDIT-01–03 | Supply tenant-scoped redacted event schema, filters, timestamps, stable pagination, retention and export authorization. No raw secret-bearing payloads. |
| H-09: subscription and invoices | BILLING-01–05 | Supply authoritative plan/trial/cycle/seat/status/renewal/invoice reads. No checkout or payment write integration is requested. |
| H-10: privacy/legal | PRIVACY-01–05 | Confirm applicable legal versions and supported privacy/retention/data-control operations. Identify the owner of verified agreements; an explicit “none available” is preferable to a placeholder document. |
| H-11: transport and compatibility | API-01–04 | Define error envelopes/statuses, validation fields, correlation IDs, retries, idempotency, rate limits, concurrency/version conflicts and deprecation policy. |

The complete capability list and status rules are in [INTEGRATION_STATUS.md](INTEGRATION_STATUS.md). Please respond for each stable capability ID with `supported`, `unsupported`, `planned` or `blocked`, plus package version, exact OpenAPI operation/schema references where supported, and test evidence. These words are handoff statuses, not proposed backend enums.

## Acceptance fixtures and evidence

Provide a non-production environment with two unrelated organizations, an administrator and restricted member in each, pending/expired/revoked invitations, suspended membership, and documented subscription/usage fixtures. If a fixture type is not supported, mark it explicitly. Never use real customer messages, recordings or candidate records.

Before functional sign-off we need evidence that:

- Organization A cannot read, update, remove or export organization B resources by changing IDs, filters, pagination cursors or download references.
- A corporate Supabase cookie/session confers no Flow authority; a Flow session confers no corporate authority. A shared email address cannot bypass membership checks.
- Permission or membership revocation takes effect across browser and native clients within the contract's documented window.
- CSRF, callback replay and invalid return URLs fail safely; access/refresh tokens stay out of browser JavaScript and URL query strings.
- Seat limits, owner safeguards, policy enforcement and invitation replay/expiry are decided by the backend under concurrent requests.
- Errors, queued delivery and partial bulk outcomes cannot be mistaken for successful completion; retries follow idempotency rules.
- Aggregated usage and audit/export payloads contain only the approved data fields, with no private content or secrets.

No endpoint spelling, auth token format, permission key, price or trial eligibility is assumed by the website. If an operation is missing, retain a documented blocked/unavailable state rather than adding a local substitute.

## Website steps after receipt

1. Review package consistency and record its version, approval and checksum.
2. Compare every capability row against the package; return gaps using the IDs above.
3. Generate the typed client from the approved OpenAPI, pin the generator and validate reproducibility.
4. Implement contract-backed authentication and tenant context in the isolated sandbox first.
5. Integrate supported reads, then approved management operations, with negative authorization and failure-state tests.
6. Update website integration statuses with exact operations and evidence. Keep live payment processing and public deployment deferred.

W1 shell approval has now been received and implemented. The local customer portal is available at `http://localhost:3001/admin.flow`, with all seven page layouts and no backend operations. Authentication, tenant authorization and data integration still require this package. The shell's successful local verification does not establish that the Flow API is ready. See `W1_DELIVERY.md` for implemented behavior.

## Status after v1.4.0 intake (`bcc4295`, 30 November 2026)

All three v1.3.0 follow-up blockers have been delivered by Repository A (`bcc4295`) and verified live on `https://hirzexa-flow-api.onrender.com`:

1. **Pre-auth invitation preview (`POST /api/v1/invitations/preview`):** Delivered and integrated into `apps/flow-admin/app/api/invitations/preview/route.ts` with scanner-safe `405` on `GET` verified live.
2. **Portal-scoped email & passwordless OTP auth (`POST /api/v1/auth/portal/session/email`, `/magic-link/start`, `/magic-link/verify`):** Delivered and integrated with strict `aud="hirzexa-flow-portal"` validation; legacy `/api/v1/auth/supabase/email` and `/api/v1/auth/logout` dependencies removed.
3. **Render staging deployment of v1.4.0:** Verified live via `GET /api/v1/auth/portal/config`, `POST /api/v1/invitations/preview`, `POST /api/v1/auth/portal/session/email`, `/magic-link/start`, `/magic-link/verify`, and `GET /api/v1/organizations/me/access`.

### Remaining Supabase Configuration Verification (Operational)
- Verify in Supabase Auth (`wlyqgwtzfswklezwaezn.supabase.co`) that the Email OTP template renders `{{ .Token }}` (6-digit code) clearly and that custom SMTP/deliverability limits are configured for production volume (Supabase's default built-in mailer is strictly rate-limited).
- Keep dedicated Magic Link UI gated behind `FLOW_PORTAL_MAGIC_LINK_VERIFIED=true` until live Supabase Magic Link email delivery + PKCE callback behavior is verified end-to-end with a real inbox.
- Ensure `https://hirzexa.com/admin.flow/auth/callback` is present in Supabase Auth Redirect URLs allowlist alongside Google OAuth redirect config.
