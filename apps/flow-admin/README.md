# HIRZEXA Flow customer administration

W1 implements an independent Next.js visual shell at the `/admin.flow` base path. Its root layout, stylesheet, components, preferences and package manifest live here. It imports no corporate authentication, RBAC, database, CRM or employee modules and makes no product API requests.

## Run locally

From the website repository root, after `npm ci`:

```text
npm run dev:website
```

Open **http://localhost:3001/admin.flow**. The launcher starts the corporate website on localhost:3001 and this app on 127.0.0.1:3002. A rewrite preserves the public entry path. Both ports must be free. Stop the prior launcher with Ctrl+C before starting another one. The website and portal use separate development outputs, so production builds can run without overwriting the preview.

The launcher inherits only system environment variables into the portal process. It does not copy the root `.env.local`; do not add corporate secrets to this application. This checkout can reuse compatible root-installed packages for local development. The portal also has a pinned package manifest/lockfile for independent installation with `npm ci --prefix apps/flow-admin` when needed.

## Checks

From the website root:

```text
npm run build:flow-admin
npm run build
npm run test:flow-admin
node scripts/verify-flow-admin.mjs --browser
```

The verification script expects the local launcher to be running. Browser checks use local headless Chrome (override `CHROME_PATH` if needed), save screenshots/results under ignored `.qa/flow-admin-w1`, and never submit real login credentials or backend operations.

## Implemented paths

- `/admin.flow`: Home.
- `/admin.flow/usage`: Overview, Impact and Team Members views.
- `/admin.flow/team`: members, invitation drafts and pending invitations.
- `/admin.flow/audit-logs`: filters, event table and unavailable export controls.
- `/admin.flow/settings`: eight settings sections.
- `/admin.flow/billing`: subscription, seats, billing-period presentation, unavailable plan comparison and invoices.
- `/admin.flow/privacy`: official policy/terms links, data controls and legal-document availability.
- `/admin.flow/access`: Flow account-access state, never corporate login.
- `/admin.flow/invite/accept`: secure invitation acceptance boundary requiring Flow authentication, verified recipient email identity, and explicit confirmation (fail-closed until approved contracts arrive; never auto-accepts or accepts auth tokens in query strings).
- `/admin.flow/states`: development-only review of loading, empty, error, restricted and unavailable states; returns 404 in production.

Unknown portal routes remain inside the portal's not-found experience. Preferences use non-authentication cookies `hirzexa_flow_locale` and `hirzexa_flow_theme`, scoped to `/admin.flow`. Invitation drafts are validated and deduplicated locally in the open dialog and cleared when closed. They are never sent or persisted.

## Integration boundary (W2 preparation)

Contract-neutral frontend boundaries live under `lib/integration/` (`types.ts`, `recipients.ts`, `adapter.ts`) and wire into `PortalContext`, `PortalShell`, `Team`, and `/admin.flow/invite/accept` through a fail-closed `disconnectedFlowAdapter`. Flow backend owns all organization membership, RBAC, invitation lifecycle operations, and Resend transactional invitation email delivery. The corporate website's Resend service is strictly isolated for corporate communications and must never be imported, called, or exposed via credentials to this app or browser JavaScript.

The organization/account menus have no fabricated organizations or identity. All metrics are unavailable, not invented zeros. Role/department/status choices, organization settings, invitation sending, resend/revoke actions, invitation acceptance, member management, exports, invoices and payments remain disabled until their approved contracts exist. Filter and tab changes affect presentation only, with the disconnected state kept visible.

The corporate ingress strips Authorization and all cookies other than portal presentation preferences before forwarding portal requests in every environment. A future reviewed authentication integration must explicitly change this allowlist; do not silently forward corporate cookies. Client-side presentation checks are not security enforcement. Backend tenant authorization, session expiry, CSRF, redirect validation and revocation remain mandatory future integration work.

## Production access

The owner approved public shell access at **https://hirzexa.com/admin.flow**. The existing Render service runs `npm run build` (both applications, sequentially) and `npm start` (both servers, supervised). The portal binds only to `127.0.0.1:3002`; the website binds to Render's `PORT`. Portal readiness is required before the public listener starts. Either process exiting unexpectedly stops the service so Render can restart it. Corporate secrets are excluded from both the portal build and its runtime environment.

Vercel preview deployments proxy the public Render portal; they do not run or preview this app's own source changes. Validate portal changes locally with the production launcher before release. No DNS change or additional hosting service is needed.

Run `node scripts/verify-flow-admin-production.mjs` after building, with port 3002 free, to check production startup, routes, assets, credential isolation and shutdown. The existing browser suite supports `FLOW_ADMIN_TEST_BASE=https://hirzexa.com` and `--production --browser` for live verification. The publicly accessible shell has no authenticated data or enabled backend writes; those remain pending the approved contracts.
