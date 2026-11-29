# HIRZEXA Flow customer administration — T0 review

Updated 29 November 2026 (Europe/Istanbul). Status: **W1 implemented; public shell access approved; Render production routing enabled in source. Functional integration awaits approved contracts.** Start with the [W1 implementation delivery](W1_DELIVERY.md) for the current state. The T0 audit and proposal below remain the design record.

The confirmed customer portal entry is **`https://hirzexa.com/admin.flow`**. It must open the Flow customer administration experience and must never redirect customers to the internal HIRZEXA dashboard or its login. Maintain a separate Next.js application in this website repository with independent session handling, build configuration and deployment credentials, mounted at `/admin.flow` on the existing domain. Flow's independent backend remains authoritative for identity, organizations, memberships, permissions, policies, usage, entitlements, and subscriptions.

## Review package

| Deliverable | Document |
| --- | --- |
| Implemented routes, working interactions, verification and remaining integration work | [W1_DELIVERY.md](W1_DELIVERY.md) |
| Repository findings, reusable components, local development verification, risks | [T0_AUDIT.md](T0_AUDIT.md) |
| Architecture, route map, security isolation, authentication requirements, roadmap | [PORTAL_ARCHITECTURE.md](PORTAL_ARCHITECTURE.md) |
| Layout, seven navigation sections, neutral themes, English/Arabic, interaction states | [DESIGN_SPEC.md](DESIGN_SPEC.md) |
| Every requested backend capability and its current integration status | [INTEGRATION_STATUS.md](INTEGRATION_STATUS.md) |
| Versioned contract request and unresolved requirements for Flow engineering | [BACKEND_HANDOFF.md](BACKEND_HANDOFF.md) |

## Confirmed URL and implementation proposal

1. Implemented the independent application under `apps/flow-admin/`, with a separate local process and no corporate service imports or credentials.
2. The owner confirmed `https://hirzexa.com/admin.flow` and approved public access. Both development and Render production mount that path and its descendants, preserving the path in the browser. `/admin` and `/admin/*` remain internal corporate routes. Production uses separate website and portal processes in the existing Render service.
3. W1 approval has been acted on: the shared layout, all seven page layouts, responsive themes, translations and explicit unavailable states are implemented. No fabricated organizations, analytics, billing status, working-looking policy switches or simulated backend success messages were introduced.
4. Wait for the approved, versioned integration package before generating an API client or implementing authentication and data operations. Live payment processing remains out of scope.

Run `npm run dev:website` to start the website and portal locally. W1 adds the customer application, local rewrite, explicit route boundaries and corporate login/MFA return-path hardening. CRM business logic, database schemas and backend operations are unchanged. See [application setup](../../apps/flow-admin/README.md) for commands and the deployment boundary.

The handoff is recorded locally for delivery to Flow engineering. It has not been sent through another service or written into the other repository.
