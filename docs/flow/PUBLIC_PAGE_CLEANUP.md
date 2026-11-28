# Flow public-page cleanup

This follow-up supersedes the original decision to retain secondary agency and portfolio landing pages. The owner authorized removing pages that do not represent HIRZEXA Flow.

## Removed pages and redirects

15 obsolete page implementations were deleted. Existing URLs permanently redirect rather than presenting an obsolete pitch or a broken link. Language query parameters remain intact.

| Retired URLs | Destination |
| --- | --- |
| `/services`, `/engineering`, `/expertise`, `/solutions`, `/applications`, `/work` | `/business` |
| `/technology`, `/ai-architect`, `/products/aegis-ai` | `/lab` |
| `/products` | `/` |
| `/partnerships`, `/investors`, `/billing`, `/orders`, `/legal` | `/contact` with the appropriate department selected |

The sitemap and Flow footer, About and Lab links now point directly to current product pages. All public routes, including missing-page states, use Flow navigation and footer. Old marketing components and database records were not broadly deleted; they are no longer mounted by the public chrome.

## Retained functionality

- `/contact` is rebuilt in the bilingual Flow design. It retains all ten departmental channels, the existing contact API contract, consent, honeypot protection, idempotency, reference confirmation and direct email fallback. The form matches server length limits.
- `/book` keeps its scheduler, booking management, CRM payload and calendar integrations. Visible branding, metadata, introduction and topic choices now describe Flow Dictation, Notetaker and teams. Existing lead-type identifiers remain unchanged.
- `/careers`, job details, application submission, interview scheduling, admin, employee management, authentication, RBAC, APIs and operational data remain in place.
- No API implementation, database schema or credentials changed in this cleanup. No production deployment was performed.

## Verification

Run against the updated local production build:

```powershell
node scripts/verify-flow-routing.mjs http://127.0.0.1:3001
node scripts/verify-flow-browser.mjs http://127.0.0.1:3001 --cleanup
node scripts/run-flow-regressions.mjs verify-contact.mjs verify-meeting-communications.mjs
```

The routing report is [routing-results.json](routing-results.json). Focused responsive and interaction results are [browser-cleanup-results.json](browser-cleanup-results.json). Contact submissions in the browser checks are stubbed; existing contact/communications suites use isolated storage and mocked external delivery.

Verified results:

- Production build and TypeScript passed. ESLint has zero errors and two existing image warnings in the untouched admin-products component.
- All 15 permanent redirects preserve language. All 15 current public pages and 18 internal links respond successfully; the Arabic 404 and unauthenticated admin protection also pass.
- 64 responsive checks across Contact, Booking, About and Lab in both languages at eight widths, plus 14 interaction checks, passed with zero client errors or horizontal-overflow failures.
- Existing contact verification passed, including all ten departments, anti-spam, rate limiting and delivery fallbacks. All 11 meeting-communications regressions passed.
- The updated production build is running locally at `http://localhost:3001` for review. It has not been deployed publicly.
