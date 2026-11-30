# Website-side Flow integration status

Updated: 29 November 2026 (Europe/Istanbul). Owner: website engineering. Backend owner: independent HIRZEXA Flow engineering agent. This tracker records requirements; it is not an API specification or evidence of backend implementation.

## Contract intake

Approved Flow Teams integration contract package **`v1.4.0`** (Flow commit `bcc4295`, superseding `v1.3.0`) received from `C:/Users/Hassan/Hirzexa-flow/docs/integration/teams/` and verified live on Render staging (`https://hirzexa-flow-api.onrender.com`, `GET /api/v1/auth/portal/config` returning `v1.4.0` capabilities: `teams_enabled: true`, `supabase_email_auth_enabled: true`, `supabase_email_otp_enabled: true`, `supabase_magic_link_enabled: true`, `invitation_preview_endpoint`, `portal_email_auth_endpoint`, `portal_magic_link_start_endpoint`, `portal_magic_link_verify_endpoint`).

| Artifact | Receipt | Version/approval | Consequence |
| --- | --- | --- | --- |
| `openapi.json` | Received | `v1.4.0` | Exact schemas integrated for `POST /api/v1/invitations/preview`, `POST /api/v1/auth/portal/session/email`, `POST /api/v1/auth/portal/session/magic-link/start`, `POST /api/v1/auth/portal/session/magic-link/verify`, `POST /api/v1/invitations/accept`, and `GET /api/v1/organizations/me/access`. |
| `AUTH_CONTRACT.md` | Received | `v1.4.0` | Portal-scoped JWT audience (`aud="hirzexa-flow-portal"`) enforced across exchange, email auth, OTP verify, and refresh; legacy `/api/v1/auth/supabase/email` and `/api/v1/auth/logout` fallbacks removed. Server-side short-lived AES-GCM encrypted `HttpOnly` cookie (`hirzexa_flow_invite_ctx`, `Path=/admin.flow/api/invitations`, 10-min TTL) replaces `sessionStorage` for invitation continuation. |
| `RBAC_MATRIX.md` | Received | `v1.4.0` | Server-side route guard and `/member/welcome` consume authoritative `GET /api/v1/organizations/me/access`, `admin_portal_eligible`, and `admin_portal:access` deny-by-default. |
| `TEAM_DATA_MODEL.md` | Received | `v1.4.0` | Two-phase outbox delivery statuses, single-use atomic acceptance, and live `entitlement` sync mapped cleanly. |
| `INTEGRATION_GUIDE.md` | Received | `v1.4.0` | Pre-auth scanner-safe invitation preview, prioritized inline 6-digit Email OTP (prefilled email, zero re-typing, explicit acceptance intent), Google OAuth PKCE (`login_hint` + `prompt=select_account`), and Windows `hirzexa-flow://team?org=<slug>&account=<email>` deep-link launch integrated. |
| `INTEGRATION_STATUS.md` from backend | Received | `v1.4.0` | All implemented endpoints verified against live staging and BFF routes. |
| `CHANGELOG.md` | Received | `v1.4.0` | Full `v1.0.0`–`v1.4.0` changelog received and tracked. |

Approved package version: **`1.4.0`**. Live staging origin: **`https://hirzexa-flow-api.onrender.com`** (verified live on `v1.4.0`). Automated 16-scenario `v1.4.0` onboarding, 8-account RBAC security, BFF E2E, production build/routing, and Playwright inline OTP visual verification pass locally before production deploy approval.

## Status rules

- **Blocked — contract**: required evidence is missing; do not infer unsupported or invent an API.
- **Ready for review**: website design exists, but no runtime support is implied.
- **Unsupported — confirmed**: use only when the approved backend package explicitly excludes the capability; record the version and decision.
- **Integrated — sandbox**: record exact operation IDs, package version and passing tests, including negative authorization tests.
- **Verified — release**: reserved for a separately approved release with recorded production checks.
- **Deferred**: explicitly outside the current approved scope.

All capability rows below are **Blocked — contract**, with functional website integration **not started** and backend support **unverified**. W1 page layouts and presentation interactions are implemented, as recorded in `W1_DELIVERY.md`; they do not change these backend statuses. There are no implicit green statuses. The evidence column names what must be supplied before changing a row. Each row's ID is stable for the handoff. Any future update must record package version, operation ID/schema (or explicit unsupported decision), test evidence and reviewer/date; do not mark a whole feature complete because one read works.

## Required backend capability register

| ID | Capability | Evidence needed / acceptance condition |
| --- | --- | --- |
| AUTH-01 | Browser sign-in and callback | Approved flow, exact operations, origins, state/PKCE where applicable; no token query transport. |
| AUTH-02 | Session/current identity | Authoritative current user, session status, membership context and error semantics. |
| AUTH-03 | Refresh, expiry and revocation | Rotation, concurrency, idle/absolute expiry, lost permissions and suspended-account behavior. |
| AUTH-04 | Logout | Current/all-session behavior and revocation; portal cookie invalidation without corporate session changes. |
| AUTH-05 | Browser request security | Agreed cookie custody, CSRF/origin rules, CORS, trusted proxy handling and redaction. |
| AUTH-06 | MFA/step-up where required | Authoritative required operations, challenge state and timeout; no invented challenges. |
| ORG-01 | Accessible organizations and selection | Stable IDs, membership status, empty/no-access state and switching rules. |
| ORG-02 | Organization overview | Name, status, authorized summary and consistency/freshness semantics. |
| ORG-03 | Effective capabilities/RBAC | Versioned roles and operation permissions, overrides, last-owner rules, permission-revocation behavior. |
| ORG-04 | Tenant isolation | Every object/list/export scoped server-side; two-organization negative test fixtures. |
| HOME-01 | Member count | Authoritative count and included membership statuses. |
| HOME-02 | Assigned/purchased seats | Counts, allocation rules and entitlement source; no member-count substitution. |
| HOME-03 | Pending invitations count | Authoritative statuses/expiry and count semantics. |
| HOME-04 | Join requests | Explicit supported/unsupported status; list/count and decisions if supported. |
| HOME-05 | Usage summary | Available aggregate fields, units, period and freshness. |
| TEAM-01 | Member list/detail | Authorized fields, pagination, sorting, membership state and stable IDs. |
| TEAM-02 | Member search | Server-side query rules, search scope, pagination and rate limits. |
| TEAM-03 | Single email invitation | Backend-issued invitation, identity binding, delivery outcome and permission checks. |
| TEAM-04 | Multiple email invitations | Supported batch size, validation, duplicates, idempotency and per-recipient results. |
| TEAM-05 | Pending invitations list | Status model, expiry, delivery status and pagination. |
| TEAM-06 | Resend invitation | Eligibility, cooldown, delivery result, token rotation and auditing. |
| TEAM-07 | Revoke invitation | Permission, idempotency, immediate invalidation and already-accepted conflict handling. |
| TEAM-08 | Invitation acceptance | Owning application, verification, one-time use, expiry/replay and safe transport. |
| TEAM-09 | Role management | Allowed transitions from backend, owner constraints, step-up and audit outcome. |
| TEAM-10 | Membership suspension | Effect on native/web sessions, seat allocation and in-flight operations. |
| TEAM-11 | Member removal | Preconditions, ownership/resource effects and cross-client access revocation. |
| TEAM-12 | Departments | Supported model, list/create/update/assignment permissions; explicit unsupported decision acceptable. |
| TEAM-13 | Seat assignment | Allocation/release operations, available seats, concurrency and entitlement enforcement. |
| TEAM-14 | Bulk operations | Supported operations, target scope, transaction/partial-failure rules and limits. |
| USAGE-01 | Dictated words | Aggregate definition, units, corrections/deletions and freshness. |
| USAGE-02 | Active users | Activity definition and distinct-user period semantics. |
| USAGE-03 | Meeting usage | Supported duration/count fields and aggregation without transcript/recording access. |
| USAGE-04 | Product adoption | Supported numerator/denominator and trends; no invented percentages. |
| USAGE-05 | Department reporting | Authorized aggregate dimensions, small-group privacy handling and historical membership semantics. |
| USAGE-06 | Time-period filters | Accepted intervals, timezone, bounds, retention, pagination and comparison support. |
| USAGE-07 | Usage export | Supported formats, job/download authorization, expiry and safe/redacted columns. |
| SETTINGS-01 | General organization information | Read/write schemas, editable fields, validation and concurrency/version behavior. |
| SETTINGS-02 | Dictation policies | Effective and enforced policies, scope and client enforcement evidence. |
| SETTINGS-03 | Notetaker policies | Effective and enforced policies; recording/meeting controls only when supported. |
| SETTINGS-04 | Shared resources | Supported resource kinds, membership visibility, ownership and mutations. |
| SETTINGS-05 | Sharing restrictions | Enforced restrictions and effect on existing shares; no client-only policy. |
| SETTINGS-06 | Data retention | Supported limits/units, mandatory vs preference, deletion timing and exceptions. |
| SETTINGS-07 | Integration access | Supported connectors, effective allow/block controls and native-client enforcement. |
| SETTINGS-08 | Security controls | Supported controls, step-up, version conflicts, audit and enforcement. |
| SETTINGS-09 | Policy precedence | Mandatory organization rules vs personal preferences; inheritance and effective values. |
| AUDIT-01 | Organization event feed | Event type, actor, timestamp, resource, outcome, stable ID and redacted schemas. |
| AUDIT-02 | Audit filters/pagination | Date/event/outcome semantics, timezone, stable cursor/ordering and retention. |
| AUDIT-03 | Audit export | Supported formats, exact tenant/filter scope, authorization, expiry and redaction. |
| BILLING-01 | Current plan/subscription | Authoritative plan ID/label and lifecycle; separate marketing descriptions. |
| BILLING-02 | Trial status/expiration | Eligibility/state and timestamps; no inferred free trial. |
| BILLING-03 | Billing cycle/renewal | Explicit nullable cycle/renewal semantics, timezone and subscription state. |
| BILLING-04 | Seat usage and entitlements | Purchased/assigned/available values, overage and allocation policy from backend. |
| BILLING-05 | Invoice list/download | Actual invoices only, ownership, currency/status and authorized download lifecycle. |
| PRIVACY-01 | Policy/terms references | Backend/legal owner confirms applicable official versions and locale URLs; existing website links alone are not agreement approval. |
| PRIVACY-02 | Organization privacy policies | Supported authoritative policies, applicability and permission scope. |
| PRIVACY-03 | Data controls | Supported export/deletion/request workflows, authorization, effects and progress states. |
| PRIVACY-04 | Retention visibility/control | Same authoritative policy as SETTINGS-06, no conflicting local copy. |
| PRIVACY-05 | Verified legal agreements | Approved agreement artifacts/version/effective date/access rules; explicit none if unavailable. |
| API-01 | Typed operation surface | Versioned OpenAPI, stable operation IDs, nullable/enums/errors and security schemes. |
| API-02 | Common failure handling | 401/403/validation/conflict/rate-limit/unavailable meanings, correlation IDs and Retry-After. |
| API-03 | Safe mutation handling | Idempotency, optimistic concurrency, transaction/partial-result and retry semantics. |
| API-04 | Environments and compatibility | Approved origins, sandbox fixtures, versioning/deprecation and breaking-change policy. |

## Website preparation and explicit exclusions

| Item | Website status | Evidence / next gate |
| --- | --- | --- |
| Customer entry URL | Implemented locally | `http://localhost:3001/admin.flow` mounts the separate portal process. Production URL deployment remains gated until approved contract/release verification. |
| Architecture and route isolation | Implemented for W1/W2 prep | Independent app, local rewrite, corporate return-path hardening and cookie/Authorization stripping. Flow sessions and permissions await contracts. |
| Design and reusable components | Implemented for W1 | All seven layouts, neutral themes, EN/AR, responsive shell and shared state components; screenshot references missing. |
| Local website development | Verified locally | 3001 HTTP checks and browser smoke recorded in audit. This is the existing website. |
| Shared customer shell | Implemented and verified locally | `apps/flow-admin/`, responsive layout checks and interaction/boundary checks; see `W1_DELIVERY.md`. |
| W2 invitation integration boundaries | Prepared locally (disconnected) | Contract-neutral adapter types, fail-closed `disconnectedFlowAdapter`, multi-recipient validation/deduplication (`lib/integration/`), organization/RBAC/delivery-status bindings in shell and Team page, and `/admin.flow/invite/accept` acceptance gate. No live calls or sending enabled. |
| Transactional invitation email delivery (Resend) | Owned by Flow backend | Flow backend owns all invitation lifecycle operations and Resend transactional delivery. Corporate website Resend integration is preserved for corporate communications only and must never create Flow team invitations or expose Resend credentials to browser JS or the portal process. |
| Client generation/authentication | Blocked — contract | All seven intake files needed; no guessed operations. |
| Real invitation sending / live activation | Blocked — contract | Disabled (fail-closed) until approved OpenAPI, Auth, RBAC, and Team contracts arrive and pass end-to-end sandbox verification. |
| Live payments, checkout and paid plan changes | Deferred | Later explicitly approved phase; do not implement now. |
| Organization/membership database in website | Prohibited | Owned exclusively by Flow backend. |
| Corporate CRM/admin/Resend reuse for Flow customers | Prohibited | Separate identities, sessions, permissions, and transactional email pipeline. |

## Change log

- 2026-11-29: T0 website audit and local development checks completed; initial capability register created. Backend support is unverified across the register. No package accepted, client generated, portal shell built or deployment performed.
- 2026-11-29: Owner confirmed `/admin.flow` on `hirzexa.com` as the customer entry, excluding the internal HIRZEXA dashboard. Updated the architecture and backend handoff with exact namespace boundaries, mount-aware redirects, assets/API paths and scoped session requirements. Backend integration statuses remain unchanged.
- 2026-11-29: W1 explicitly approved and implemented. Added independent portal, seven page layouts, theme/language/navigation interactions, invitation draft validation, customer states, local ingress and boundary tests. Functional API integration remains blocked and production exposure stays disabled.
- 2026-11-29: Phase W2 invitation integration preparation completed. Added contract-neutral frontend integration boundaries (`apps/flow-admin/lib/integration/`), multi-recipient validation and deduplication, organization/role/delivery-status UI bindings, and the fail-closed `/admin.flow/invite/accept` verification route. Documented that the Flow backend owns all invitation operations and Resend delivery (preserving corporate Resend strictly for corporate website communications with zero credentials in browser JS or portal runtime). All backend capability rows remain **Blocked — contract** and real invitation sending remains disabled until the approved contracts arrive.
