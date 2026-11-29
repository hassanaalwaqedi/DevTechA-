# HIRZEXA Flow customer administration

W1 implements an independent Next.js visual shell at the `/admin.flow` base path. Its root layout, stylesheet, components, preferences and package manifest live here. It imports no corporate authentication, RBAC, database, CRM or employee modules and makes no product API requests.

## Run locally

From the website repository root, after `npm ci`:

```text
npm run dev:website
```

Open **http://localhost:3001/admin.flow**. The launcher starts the corporate website on localhost:3001 and this app on 127.0.0.1:3002. A development-only rewrite preserves the public entry path. Both ports must be free. Stop the prior launcher with Ctrl+C before starting another one. The website and portal use separate development outputs, so production builds can run without overwriting the preview.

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
- `/admin.flow/states`: development-only review of loading, empty, error, restricted and unavailable states; returns 404 in production.

Unknown portal routes remain inside the portal's not-found experience. Preferences use non-authentication cookies `hirzexa_flow_locale` and `hirzexa_flow_theme`, scoped to `/admin.flow`. Invitation drafts are held only in the open dialog and cleared when closed. They are never sent or persisted.

## Integration boundary

The organization/account menus have no fabricated organizations or identity. All metrics are unavailable, not invented zeros. Role/department/status choices, organization settings, invitation sending, member management, exports, invoices and payments are disabled until their approved contracts exist. Filter and tab changes affect presentation only, with the disconnected state kept visible.

The corporate ingress strips Authorization and all cookies other than portal presentation preferences before forwarding local portal requests. A future reviewed authentication integration must explicitly change this allowlist; do not silently forward corporate cookies. Client-side presentation checks are not security enforcement. Backend tenant authorization, session expiry, CSRF, redirect validation and revocation remain mandatory future integration work.

Production website middleware currently returns 404 for `/admin.flow` and its descendants, and the production rewrite list contains no portal target. No hosting, DNS, payment configuration or live backend integration was introduced in W1. This is a local shell ready for contract-backed development, not an authenticated production service.
