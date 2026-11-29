# Customer portal architecture proposal

Status: customer URL confirmed as `https://hirzexa.com/admin.flow`; implementation proposal updated 29 November 2026. Cookie names, module names and child routes below are website design proposals, not claims about an existing Flow API. No endpoint, token format or backend permission name is defined by this document.

W1 implementation update: the owner approved the shell, which is now implemented in `apps/flow-admin/` with a local-only mount at `/admin.flow`. Until organization contracts exist, section routes are directly under that mount (`/usage`, `/team`, etc.), with no guessed organization ID or session. The organization-scoped routes below describe later functional integration. See `W1_DELIVERY.md` for the current executable implementation; no production mount or authentication integration is active.

## Recommended boundary

Keep the corporate Next.js application at the repository root. After approval, add an independently built Next.js application under `apps/flow-admin/`. Give it a separate package manifest/lockfile, TypeScript configuration, root layout, middleware, environment files, output directory and local origin. Do not move corporate routes or database modules. Initially use explicit package-directory commands rather than changing the entire repository into a new workspace build.

The parent TypeScript configuration currently includes `**/*.ts` and `**/*.tsx`, so it must exclude the independent application when introduced. Review parent ESLint/build tracing and CI paths as part of that change. Portal builds must not load root `.env.local` or import root `lib/auth`, `lib/rbac`, `lib/authorization`, `lib/db`, `lib/supabase`, CRM, recruitment, intelligence, or employee code. Add a dependency-boundary check before functional work. Shared modules must be limited to reviewed presentation, locale types and brand assets.

The owner selected `https://hirzexa.com/admin.flow`. Mount the independent portal application at that path using an explicit ingress rewrite/reverse proxy and a matching application base path. Keep that URL in the browser; do not redirect to a customer subdomain, `/admin`, or `/admin/login`. An unauthenticated customer may be sent only to the approved Flow sign-in flow; the proposed local entry is `/admin.flow/login`, pending the authentication contract.

This mount shares the corporate browser origin. Separate application processes and sessions do not isolate browser storage or prevent same-origin scripts from making requests to other paths. Keep credentials out of browser storage and tightly review all same-origin code. Cookie Path limits transmission but is not a security boundary, per [MDN's cookie scope guidance](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies). The portal adapter must ignore corporate cookies, and the ingress must forward only approved portal cookies to the portal upstream. The Flow backend independently enforces customer membership; corporate permissions never establish it.

```mermaid
flowchart LR
  A[Corporate browser] --> B[hirzexa.com website and internal admin]
  B --> C[Corporate Supabase and integrations]
  D[Customer browser] --> E[hirzexa.com/admin.flow ingress mount]
  E --> J[Independent customer portal application]
  J --> F[Portal server session adapter]
  F --> G[Approved Flow API]
  G --> H[Flow-owned identity and organization data]
  I[HIRZEXA native app] --> G
```

The portal server adapter is a browser-facing transport/session layer. It may validate incoming requests, bind sessions, call allowlisted approved API operations, redact responses and translate errors. It must not calculate membership authority, mint product tokens, derive entitlements from plan names, maintain duplicate organization data, or bypass backend authorization using an all-powerful service credential.

### Required route ownership

| Route | Ownership and behavior |
| --- | --- |
| `/admin.flow` and `/admin.flow/*` | Confirmed customer portal mount; independent application, Flow authentication and tenant authorization. |
| `/admin` and `/admin/*` | Existing internal corporate application; never a customer redirect destination. |
| `/api/admin/*` | Existing corporate APIs; never called by the customer application. |
| `/admin.flow/api/flow/*` | Proposed website-owned portal adapter namespace; operations added only from the approved contract. |
| `/admin.flow/_next/*` | Portal framework assets under the configured base path; avoid corporate build asset collisions. |

Use exact segment boundaries: `pathname === "/admin" || pathname.startsWith("/admin/")` for corporate ownership, and the equivalent check for `/admin.flow` for customer ownership. A broad `startsWith("/admin")` must not select corporate session handling or corporate return destinations for the customer mount. Explicitly include the dotted portal path in ingress/middleware rules rather than relying on the current matcher, which excludes dotted paths. Include the root mount and descendants in no-store, noindex and error handling. Unknown portal paths and upstream failures remain in the customer boundary and never fall back to the corporate dashboard.

Before enabling the mount, review corporate login and MFA return-path validation, public chrome/tracking suppression and booking widgets for broad `/admin` prefix checks. Validate normalized/encoded paths and return URLs against the correct exact namespace. These changes belong to the local shell/routing implementation; they are not applied by this document.

Route groups organize layouts; they do not create separate browser origins or replace authorization. A nested layout still inherits the root. Multiple independent root layouts are possible, but would require changing today's root structure, per [Next.js 15 layout documentation](https://nextjs.org/docs/15/app/api-reference/file-conventions/layout). A separate application avoids that corporate refactor.

## Proposed customer routes

The following are browser-visible routes under `https://hirzexa.com/admin.flow`. Organization identifiers are opaque routing context, never proof of access. Exact identifier and organization-selection semantics depend on `TEAM_DATA_MODEL.md` and `AUTH_CONTRACT.md`.

| Route | Purpose |
| --- | --- |
| `/admin.flow` | Validate Flow session and select an accessible organization; no corporate login fallback. |
| `/admin.flow/login` | Approved Flow sign-in entry. |
| `/admin.flow/auth/callback` | Reserved only if the approved browser authentication flow requires it. |
| `/admin.flow/organizations` | Accessible organization selection and a no-membership state. |
| `/admin.flow/org/[organizationId]` | Home |
| `/admin.flow/org/[organizationId]/usage` | Usage |
| `/admin.flow/org/[organizationId]/team` | Team, including pending invitations and supported join requests |
| `/admin.flow/org/[organizationId]/audit-logs` | Audit Logs |
| `/admin.flow/org/[organizationId]/settings` | Settings |
| `/admin.flow/org/[organizationId]/billing` | Billing, read-only in this scope |
| `/admin.flow/org/[organizationId]/privacy` | Privacy |
| `/admin.flow/invite/accept` | Reserved only if approved invitation acceptance belongs to this web app. No token query scheme assumed. |

Website-owned server handlers would live under `/api/flow/` within the independently configured application, exposed as `/admin.flow/api/flow/` through its base path. Do not create a catch-all arbitrary upstream proxy. Individual routes, methods and schemas will be mapped only after the approved OpenAPI operations exist. `/api/admin/*` remains corporate-only. Navigation, asset URLs, callback URLs, redirects and error pages must preserve the `/admin.flow` mount without omitting or doubling the prefix.

Proposed source areas: `app/(auth)/`, `app/(portal)/org/[organizationId]/`, `components/portal/`, `lib/flow/server/`, `lib/flow/generated/`, `locales/en.ts`, `locales/ar.ts`, and `contracts/flow/<approved-version>/`. These are not created during T0.

## Authentication contract requirements

Prefer a server-handled browser session supported by the Flow contract. The browser should receive only a portal-specific opaque session cookie, not refresh tokens, raw administrative credentials or tokens in local/session storage. A possible production cookie name is `__Secure-hirzexa_flow_session`, with Secure, HttpOnly, Path=/admin.flow, no Domain, and a contract-compatible SameSite policy. Do not use the `__Host-` prefix with a restricted Path, since it requires Path=/. Path scoping reduces accidental transmission; backend authority and independent session validation provide authorization. Exact session duration, idle timeout, renewal, rotation, revocation and logout behavior require backend agreement.

If an approved API requires server-side token custody, the chosen encrypted session store may hold only ephemeral session metadata and credentials, not a shadow organization/membership database. Store infrastructure and retention require a reviewed choice. Do not assume an in-memory map will work across instances. Local HTTP must use an explicitly separate development cookie configuration or local TLS; production must never silently disable Secure.

Before implementation, Flow engineering must specify:

1. Browser flow: provider/issuer, allowed origins, redirect URIs, authentication operations, whether an authorization-code exchange is used, and PKCE/state/nonce requirements where relevant.
2. Session owner and verification: authoritative current-user/session lookup, token audiences if applicable, refresh ownership, expiry, revocation after suspension/role changes, concurrent refresh behavior, logout/replay handling, and required MFA or step-up operations.
3. Tenant context: accessible organizations, active membership status, authorized capabilities, organization switching and treatment of a revoked membership mid-request.
4. Invitations: acceptance ownership, verified identity/email binding, expiry and one-time use, and a secure transport compatible with the brief's ban on authentication tokens in query parameters. Do not invent a signed-in invitation or recovery-link flow.
5. Errors: unauthenticated, forbidden, no organization, pending/suspended membership, expired invitation, validation/conflict/rate limit, and service unavailable responses.

Never map corporate roles, shared email addresses, employee status or the same identity-provider login to customer authority. A person with access to both systems must hold two independently validated sessions. Backend checks must reject customer credentials at corporate endpoints and corporate credentials at Flow endpoints.

## Request, tenant and privacy controls

- Validate the Flow session and organization membership for every protected page load and operation; middleware is only an early boundary. The backend must authorize every object and action, including detail reads, exports and downloads.
- Frontend capability checks control visibility only. Unknown roles/capabilities fail closed. Do not copy or hardcode the corporate role matrix. No last-owner, seat, suspension or policy enforcement rule belongs solely in browser code.
- On organization switch, cancel in-flight requests, clear organization-specific caches/selections, and reject responses tagged for an old organization. Avoid shared RSC, CDN or fetch caches for private data; use explicit private/no-store handling for pages, API responses, errors, auth callbacks and exports.
- Unsafe browser requests require CSRF protection bound to the portal session, exact allowlisted Origin validation and an appropriate Fetch Metadata policy. SameSite cookies alone are insufficient; same-site sibling origins need special care. OAuth state is distinct from mutation CSRF. These controls follow [OWASP CSRF guidance](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html).
- Validate redirects by parsing/normalizing against `https://hirzexa.com` and requiring the exact `/admin.flow` path or its descendants as well as an approved destination. Same-origin validation alone is insufficient because `/admin` shares that origin. Reject protocol-relative URLs, encoded bypasses, backslashes, external origins, corporate admin paths, and user-supplied callback origins. No access/refresh tokens in query strings, fragments, browser logs or analytics.
- Set no-store and a restrictive referrer policy for authentication/invitation surfaces. Redact cookies, authorization headers, private content and secret-bearing links from logs. Use correlation IDs with bounded metadata. No marketing visitor tracker in the portal.
- The adapter uses a fixed configured HTTPS upstream origin and an operation allowlist; it cannot fetch arbitrary browser-supplied URLs or forward corporate cookies. Timeouts, aborts, payload limits and response validation are required. Do not automatically retry non-idempotent mutations without contract support.
- Apply a dedicated portal CSP, frame denial, MIME protection and minimal permissions. Request-time nonce/hashes should replace a blanket inline-script allowance where supported by the chosen framework. No credentials wildcard CORS policy and no unnecessary cross-origin browser API access.
- Usage views are aggregate by default and must not fetch or retain dictated text, email contents, recordings or transcripts. Audit schemas must be explicitly redacted by the backend and allowlisted for display. Signed exports require tenant authorization, documented expiry and safe CSV handling where applicable.

Confirmation dialogs identify the organization, targets and consequences of role changes, suspension, removal, invitation revocation and supported bulk actions. They must use the backend result as truth and handle partial failure, conflicts and permission loss. A confirmation is never an authorization decision.

## Integration and deployment configuration

Record a package version, backend revision, OpenAPI checksum, receipt date and approval evidence. Validate the spec, choose and pin compatible generation tooling, generate TypeScript operation types/client, and commit reproducible generation commands with the approved source. Add runtime validation for security-sensitive responses; generated TypeScript alone cannot validate network payloads. Reject undocumented operations and breaking contract changes until reviewed.

Use proposed server-only configuration such as `FLOW_API_BASE_URL`, `FLOW_PORTAL_ORIGIN` and `FLOW_CONTRACT_VERSION` only after the contract defines their semantics. The selected public origin is `https://hirzexa.com`, with application base path `/admin.flow`; keep origin and path distinct when configuring callbacks. Session secrets, if needed, are independently provisioned, never `NEXT_PUBLIC_*`. Portal processes must not inherit Supabase service keys, corporate worker secrets, CRM mail credentials or corporate signing secrets. Keep environment-specific backend allowlists and callback configuration, with production access disabled in local fixtures.

No DNS, proxy, Render service, cron, production environment or live payment provider changes are authorized in this phase. Later portal deployments need independent build roots, health checks and logs. Robots exclusions/noindex reduce discovery but are not access control. Before a future approved launch, use deployment protection and backend sandbox credentials; absent contracts/configuration must fail closed.

## Roadmap and acceptance gates

| Phase | Work | Exit criteria |
| --- | --- | --- |
| T0 — this phase | Audit, local server recovery, design, route/security proposal, capability tracker, handoff | Review package complete; existing site responds locally; no portal route or corporate business change. |
| T1 — after approval | Isolated local app and shared shell; seven sections; EN/AR; light/dark; responsive navigation and meaningful unavailable states | No backend calls or credentials; no fabricated customer data; keyboard/RTL/responsive checks; corporate build/import isolation verified. |
| T2 — approved contracts | Pin package, generate client, establish browser sessions and organization context in sandbox | Correct login/logout/expiry, CSRF and redirect rejection, corporate/customer separation, revoked membership and two-tenant negative tests pass. |
| T3 — read interfaces | Real overview, team/invitations, supported usage, audit, settings, subscription and privacy data | Loading/empty/403/error/unsupported states distinguishable; tenant-scoped pagination/filters/exports; no private content leakage. |
| T4 — supported management | Approved invitations, member/role/seat/department/policy operations | Confirmations, backend permissions, conflict/partial-failure handling, revocation and seat/owner rules tested; no payments. |
| T5 — later release review | Security, accessibility, legal and operational acceptance; separate deployment proposal | Explicit release authorization, reviewed legal links, contract compatibility, monitoring/rollback and production configuration. Not authorized now. |

Regression evidence must include customer A attempting customer B IDs; corporate-only session attempting portal access; Flow-only session attempting corporate access; role removal while a screen is open; wrong-origin writes; malicious redirects; session expiry; concurrent organization switch; unsupported policy/usage fields; partial bulk results; unavailable backend; and two users with distinct permissions. Route tests must cover the dotted root and descendants, corporate login/MFA return-path rejection of `/admin.flow`, portal rejection of `/admin`, framework assets under the mount, and no corporate fallback on a portal 404/503. These are future acceptance scenarios, not tests claimed to have passed today.
