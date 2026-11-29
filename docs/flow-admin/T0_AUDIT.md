# T0 website architecture audit

Review date: 29 November 2026 (Europe/Istanbul). Baseline commit: `bef44f5`. The working tree was clean before this audit. Findings describe this checkout, not an audit of the deployed service or the independent Flow backend.

## Architecture and route inventory

| Area | Evidence | Finding and portal implication |
| --- | --- | --- |
| Framework | `package.json`, `package-lock.json`, `tsconfig.json` | Next.js 15.5.29 installed, React 19.1.0, TypeScript strict mode, App Router, CSS files and Lucide icons. No separate portal application or workspace package exists yet. |
| Root layout | `app/layout.tsx` | All routes inherit global CSS, corporate body class, font variables, language provider, public chrome wrapper and organization metadata. A nested portal layout alone would still inherit these. |
| Public website | `app/page.tsx`, `lib/flow-config.ts`, `components/flow/` | Flow marketing pages include dictation/home, Notetaker, Business, Pricing, Download, Integrations, Help, Privacy and Terms; corporate/about/careers/contact remain. Marketing plan names are not customer entitlements. |
| Internal workspace | `app/admin/`, `components/admin-shell.tsx` | `/admin` already contains command center, CRM, applications/recruitment, jobs, interviews, employees/team, audit, settings, products and agent tools. This is not a customer organization portal. |
| Corporate APIs | `app/api/admin/`, `app/api/applications/`, `app/api/jobs/`, `app/api/metrics/` | Existing endpoints manage internal operations. In particular, `/api/admin/team` operates on corporate employees and `/api/admin/audit-logs` on internal audit records. Neither can serve Flow customer teams. |
| Database and storage | `lib/db.ts`, `lib/supabase/`, `supabase/`, `lib/intelligence/store.ts` | Website uses Supabase. Internal intelligence storage has a conditional local fallback under `.data/intelligence`; never reuse it for Flow membership or organization records. |
| Build outputs | `next.config.ts`, `package.json` | Production uses `.next`; Windows development script sets `.next-dev`. Do not run two Next processes against the same output directory. |
| Deployment | `render.yaml` | Render Node web service, `npm ci && npm run build`, `npm run start`, `/api/health`; separate corporate meeting-reminder cron. No customer deployment configuration exists. Do not give a portal service corporate worker or Supabase credentials. |
| Existing checks | `scripts/verify-*.mjs`, `scripts/run-flow-regressions.mjs` | Prior browser/routing and internal feature regression scripts exist. Some are designed for isolated fixtures and outbound mocks; do not run mutation suites against configured live services. `npm run lint` is TypeScript checking; ESLint is separate. |

## Authentication and security boundaries

Internal login submits to `/api/admin/login`. Server code authenticates through Supabase and resolves a corporate actor using `admin_users` and employee records. `lib/auth.ts` handles active status, session-version checking and MFA; `lib/rbac.ts` and `lib/authorization.ts` apply corporate module/action and record-scope permissions. Pages and APIs call `requirePermission` or `requirePermissionApi`; the layout itself is not the authorization boundary.

`middleware.ts` refreshes Supabase sessions for pathnames beginning with `/admin`. Its matcher excludes API routes and any pathname containing a dot. Therefore `/admin.flow` currently skips that middleware even though the prefix expression, public-chrome checks, visitor tracker and corporate login return-path check treat `/admin...` as the corporate namespace. `/admin/flow` would also inherit the internal admin layout. Neither should be introduced as a casual nested route.

`components/public-site-chrome.tsx` suppresses public navigation/tracking for `/admin*`, interviews and booking, but does not remove the root global styles or metadata. A new same-app `/flow-admin` route would inherit marketing chrome unless this boundary were explicitly changed.

Corporate session code uses Supabase cookies plus a separate `hirzexa_sv` cookie at `/`. Session-version signing includes legacy compatibility and fallback behavior; it is not a suitable template for customer sessions. Local configuration has the public Supabase URL/key but does not set the dedicated session signing secret or service-role key. Other signing fallbacks were not evaluated and production configuration was not inspected. Do not infer that production is using a fallback from this local finding.

Global headers in `next.config.ts` include CSP, frame denial, HSTS, content-type protection and referrer/permissions policies. Corporate admin/API responses have explicit no-store rules. Current CSP allows inline scripts, has dev-only eval, and permits Supabase connections. A separate portal needs its own reviewed policy and private-cache rules. No shared CSRF validation layer was found in the examined corporate login/logout/team handlers; Google OAuth has a separate state check. This is a reuse limitation, not a claim that every corporate endpoint was penetration-tested.

No customer or corporate credentials were exchanged, no authenticated administration was exercised, and cross-organization authorization has not been tested. Full isolation must be proven against the approved Flow backend later.

## Reusable presentation and branding

| Candidate | Decision |
| --- | --- |
| `lib/brand.ts`, `public/brand/v2/hirzexa-logo.svg`, `hirzexa-mark.svg`, PNGs/icons | Reuse the existing monochrome identity through an explicit asset copy or presentation-only package. `docs/brand-v2/MIGRATION_REPORT.md` notes these vectors were reconstructed from a raster reference; original master geometry remains unverified. Do not redraw a new identity. |
| Inter and IBM Plex Sans Arabic in `app/layout.tsx` | Reuse font choices and weights in the portal's independent root. Marketing's serif typography is not required for administration. |
| `components/language-provider.tsx`, `lib/locale.ts` | Reuse locale types and translation patterns; adapt persistence to a portal-specific setting. Existing `devtech_locale` cookie is scoped to `/`. |
| Lucide React | Reuse monochrome Home, chart, users, history, settings, card and privacy icons. |
| `components/admin-ui/primitives.tsx` | PageHeader, EmptyState, StatusBadge and compact metric layout are presentation references. They depend on `hz-*` styles. Dialogs/drawers require keyboard focus-trap/return-focus review and translated labels before extraction. |
| `components/admin-shell.tsx`, `admin-shell-chrome.tsx` | Do not reuse directly: corporate authentication, permissions, search, notifications, agent context and API calls are built in. |
| `components/team/`, `components/admin-*-client.tsx` | Behavioral references only; coupled to corporate roles and employee/recruitment/CRM data. Do not point these at customer organizations. |
| `components/flow/primitives.tsx`, `app/flow.css` | Marketing links, photos, oversized serif headings, animation and pink/blue accents are unsuitable as the portal theme. Extract only neutral, dependency-free patterns where useful. |

English/Arabic support exists on public pages through `?lang=en|ar`, middleware's locale header, cookie fallback, `html lang/dir`, and localized content. Internal admin layout currently forces English LTR. The customer portal must support both directions independently, including all forms, dialogs, tables and status text.

## Email and legal surfaces

Shared email presentation lives in `lib/email/brand.ts`. Contact, acknowledgment, corporate employee invitation and activation templates live in `lib/email-templates.ts`; recruitment, interview and CRM-meeting templates live in their own libraries. `lib/email/transactional.ts` owns existing corporate delivery and validation. Brand assets and reviewed EN/AR layout conventions can be shared with Flow engineering; invitation issuance, token lifecycle and delivery remain backend-owned. Do not reuse `/admin/activate` or send customer invitations through the corporate employee handler.

`/privacy` and `/terms` render the existing bilingual legal content. `lib/flow-legal-config.ts` records an individual operator and leaves business address, governing law and jurisdiction unset. Existing published content is not evidence of an approved customer DPA, other enterprise agreement, or certification. Legal review and any verified agreement versions remain required before exposing those items in the portal.

## Local development investigation

The verification story was: open the existing local website → render public/login UI → check unauthenticated corporate boundary → read existing database health response. It did not include customer portal integration.

Initial `curl http://localhost:3001` failed with connection refused and HTTP status `000`. No process was listening on 3001. Port 3000 belonged to an unrelated Java process; it was left untouched. The existing `dev` script did not pin port 3001. The observed cause was an absent listener, with a non-deterministic launch command; the reason a previous server stopped is unknown.

Started `npm run dev -- --hostname localhost --port 3001`. Next reported Ready in 6.1 seconds, bound to IPv6 loopback `::1:3001`, and compiled the requested routes. Added the equivalent `npm run dev:website` alias for repeatable Windows startup. Use the printed `http://localhost:3001` URL; do not substitute `127.0.0.1` when the listener is IPv6-only. No dependency installation, port eviction, firewall change, or broad cache deletion was needed.

| Request, without credentials | Observed result |
| --- | --- |
| `GET /?lang=en` | 200, HTML |
| `GET /admin/login` | 200, HTML |
| `GET /admin` | 307 to `/admin/login` |
| `GET /api/admin/team` | 401; private/no-store headers |
| `GET /api/health` | 200; `status: ok`, `database: connected`, `applications: ready` |
| `GET /admin.flow` | 404; no customer portal exists |

The health check performs existing read-only schema/connectivity requests using configured website Supabase credentials. Its success does not certify RLS, privileged operations, the Flow backend, or production health. Development logs included webpack large-string cache performance warnings, without a startup or route-compilation failure.

Headless Chrome smoke checks passed for the English homepage at 1440px, Arabic RTL homepage at 768px, internal login and unauthenticated `/admin` redirect. All four had a completed document, heading and loaded styles, with no captured runtime exceptions or failed network requests. The corporate login screenshot was also visually inspected: monochrome logo, login form and internal HIRZEXA Intelligence identity render correctly. No credentials were entered.

The browser sequence also confirmed a localization distinction: after visiting Arabic public content, `/admin/login?lang=en` retained Arabic on the root HTML while the admin wrapper remained English LTR. Corporate middleware bypasses public locale selection. This existing behavior is another reason to give the customer portal a consistent, independent locale root; it was not changed during T0.

Local scratch artifacts are stored under ignored `.qa/flow-admin-t0/`; no real user records or credentials are recorded there. Next regenerates `next-env.d.ts` to point at `.next-dev` when starting development; that generated change is excluded from the final patch. These checks verify local website rendering and unauthenticated boundaries, not authenticated workflows, portal responsiveness or Flow integration.

## Risks and blockers

| Priority | Finding | Required disposition |
| --- | --- | --- |
| Release blocker | No approved OpenAPI/auth/RBAC/model integration package found | Flow engineering supplies the versioned package; website records approval and hash before client generation. |
| Confirmed URL; implementation gate | Owner clarified `hirzexa.com/admin.flow` after the initial audit | Mount a separate customer application at that exact path; resolve dotted-path matching and broad corporate prefix checks before enabling it. Never redirect customers to corporate login or dashboard. |
| Security gate | Tenant enforcement and session revocation not yet verifiable | Two-organization and crossed-session negative tests against backend sandbox before functional sign-off. |
| Configuration gate | Same root runtime currently holds corporate integrations | Separate portal build root, credentials, logging, health checks and deployment configuration. |
| Design evidence | Only the text brief was attached; no Wispr screenshots | Review shell against written requirements; screenshot-by-screenshot comparison remains pending. |
| Brand/legal review | Vector master provenance and enterprise agreements unverified | Reuse current assets; obtain approved masters/agreements when available, without invented claims. |
| Verification limit | No real corporate login or full security regression run | Existing unauthenticated smoke checks pass; do not describe this as a full security certification. |

No CRM business logic, database table, permission matrix, payment flow, external message or production deployment was changed.
