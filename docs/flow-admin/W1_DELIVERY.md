# W1 implementation delivery

Date: 29 November 2026 (Europe/Istanbul). **Implemented locally. Not deployed. Functional backend integration remains blocked on the approved contract package.**

## Actual implementation

The portal is an independent Next.js application under `apps/flow-admin/`, served through the website's development-only `/admin.flow` rewrite. Open `http://localhost:3001/admin.flow` after `npm run dev:website`. The URL stays on port 3001; the portal process listens on loopback port 3002. The corporate application remains at `/admin` with its existing business logic.

| Area | Delivered behavior |
| --- | --- |
| Shell | Existing HIRZEXA monochrome mark, organization selector, account popover, collapsible desktop sidebar, mobile drawer, breadcrumb, theme and language controls, skip link and support link. |
| Home | Organization/subscription/trial presentation, member/seat/invitation/join-request summaries, usage chart area, shortcuts and disconnected data states. |
| Usage | Overview/Impact/Team Members tabs, date/application filters, custom-date inputs, unavailable member/department filters, chart areas, table and export control. No fabricated chart series. |
| Team | Member/seat summaries, searchable-input layout, role/department/status filters, member/invitation tabs, bulk-selection layout and pagination. Multi-email dialog validates and deduplicates local drafts; sending stays disabled. |
| Audit Logs | Date/custom-date fields, event/outcome filters, event table, pagination, CSV/JSON export controls disabled pending contract. |
| Settings | General, Security, Member policies, Dictation, Notetaker, Sharing, Integrations and Retention sections; organization requirements and individual preferences distinguished. Unsupported controls cannot save. |
| Billing | Current plan/trial/renewal presentation, seats, monthly/annual selection, unavailable plan comparison, invoice table and download control. No prices, trial promises or payments. |
| Privacy | Official Privacy Policy/Terms links, unavailable data/retention/privacy controls and verified-agreement availability. No invented agreements or certification claims. |
| States | Next route loading/error boundaries, no-data and restricted-access components, customer-specific 404; local `/states` review route excluded in production. |

## Isolation and security preparation

- Separate application root and CSS; no inheritance of corporate admin chrome, account, language wrapper or marketing tracker.
- No imports of corporate auth/RBAC/CRM/Supabase/employee services; no API fetches or organization/membership database.
- Corporate middleware matches exact `/admin` segments; dotted `/admin.flow` is explicitly handled separately. Corporate login and MFA return paths reject `/admin.flow`, external URLs and encoded/traversal destinations.
- Local ingress forwards only the portal's locale/theme cookies and strips Authorization. Those cookies are preferences, not sessions.
- Portal headers include private/no-store, noindex, frame denial, restrictive referrer policy, MIME protection, minimal feature permissions and a self-only connection policy. A future authenticated release must review CSP nonces and authentication protections; W1 implements no sessions or CSRF-protected writes because there are no backend operations.
- The launcher does not inherit corporate secrets into the portal subprocess. No corporate `.env.local` is copied.
- Production website middleware returns 404 for the portal namespace, and production rewrites do not expose the portal. No deployment occurred.

The shared public origin remains a browser-level trust boundary: route separation is not protection from compromised same-origin scripts. Independent backend authorization remains required before customer data is integrated.

## Validation

- Corporate production build completed; only pre-existing image-optimization warnings in `admin-products-client.tsx` were reported.
- Portal production build completed with no application lint/type warnings in the final run. The mobile focus-ref cleanup warning was corrected during review.
- TypeScript checks passed for the corporate application and portal.
- Browser suite passed 42 layout checks: seven pages × English/Arabic × 390/768/1440px. No page overflow, broken logo images or captured runtime exceptions.
- Interactive checks covered sidebar collapse, theme persistence across reload, language/HTML direction changes, invitation validation and Escape/focus restoration, Usage tabs, Settings navigation, annual billing presentation and the mobile RTL drawer. Final keyboard checks verified Tab wrapping in both modal/drawer, and tab controls reference their content panels. Organization/account popovers and customer account navigation also passed.
- No corporate API, candidate/metrics API or marketing analytics requests were observed from portal pages.
- Eight customer routes returned 200 with no-store/noindex; unknown portal route returned its own 404. Unauthenticated corporate `/admin` still redirected to corporate login, and the corporate team API returned 401.
- Route-boundary tests reject cross-namespace, external and traversal return URLs. Source checks detect corporate service imports or guessed API calls in the portal, and brand assets match the existing source files.
- Portal dependency lockfile audit reported zero vulnerabilities after carrying over the website's existing PostCSS override.
- A separately started local production server on an unused loopback port returned 404 with `private, no-store` and no redirect for `/admin.flow`, `/admin.flow/team` and `/admin.flow/usage`. The temporary production server was stopped after verification.
- Final browser report: 42 layout checks, 10 check groups, zero runtime exceptions, zero failed network requests and zero corporate/analytics requests. Final local entry check returned 200.

Evidence: `scripts/verify-flow-admin.mjs` and ignored `.qa/flow-admin-w1/results.json` plus screenshots. The screenshots for Home/Team light mode, Home Arabic dark mode and mobile Arabic layout were visually reviewed. This is local UI/boundary verification, not a real Flow authentication or tenant-security certification.

## Remaining backend work

All backend capabilities in `INTEGRATION_STATUS.md` remain blocked on the approved versioned package. No API client was generated from a guessed schema. Organization/account menus, roles, seats, invitations, policies, usage, exports, subscriptions and legal-agreement records need actual backend data and authorization. Native product enforcement remains owned by the independent Flow repository, which was not modified.

The Wispr reference screenshots were not available among the supplied attachments; implementation follows the approved written structure and HIRZEXA design specification. Public availability at `https://hirzexa.com/admin.flow` requires a later approved deployment phase; the live site was not changed.
