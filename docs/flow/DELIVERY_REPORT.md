# HIRZEXA Flow website delivery

27 November 2026 · `feat/flow-product-transformation` · local implementation, not deployed.

**Latest follow-up:** [Public-page cleanup](PUBLIC_PAGE_CLEANUP.md) removes the remaining agency/portfolio pages, rebuilds Contact, and updates booking for Flow. Its routing and browser results supplement the original transformation checks below.

The public website now presents HIRZEXA Flow as the flagship voice productivity product. The implementation combines cream editorial layouts, pink and blue accents, cinematic photography, original moving text paths, Arabic-first demonstrations, and the authentic Flow identity. Existing company operations remain available behind the product experience.

## Completed pages

| Route | Delivered experience |
| --- | --- |
| `/` | Dictation hero, moving text processing ribbon, cinematic speed section, four-stage sticky story, everyday writing scene, eight professional portraits, FAQ, final campaign |
| `/notetaker` | Animated transcript, summary/decision/task demonstration, four original meeting photographs, implemented-feature descriptions, upcoming-feature notice, actual application screenshot |
| `/business` | Team photography, productivity and support stories, enterprise capability boundaries, existing demo-booking destination |
| `/pricing` | Planned Free/Pro/Business presentation, monthly/annual control, comparison table, no invented prices or checkout |
| `/lab` | Arabic language, speech, context, meeting intelligence and future work; secondary AEGIS link |
| `/download` | Browser-local platform detection, availability status, consent-based release-interest inquiry connected to the existing contact API |
| `/integrations` | Compatible fields, audio capture, local calendar, and clearly distinguished upcoming integrations |
| `/security` | Product-specific storage, processing, insertion safety and enterprise-control disclosures |
| `/help` | Current development guidance, shortcut, troubleshooting, meeting setup and support |
| `/about` | Product-first company narrative, original founder/team component, secondary corporate resources |
| `/careers` | New editorial entry point with the existing live jobs directory and application paths |
| `/privacy` | Website inquiries, recruitment, booking, preferences, product processing and data-request information |
| `/terms` | Current availability, illustrative demos, output review and commercial-term status |

All 13 pages have English and Arabic content, `lang`/`dir`, mirrored navigation, localized metadata, canonical URLs and language alternates. Language selection persists through the existing locale cookie. English uses Cormorant Garamond and Inter; Arabic uses Amiri and IBM Plex Sans Arabic, with connected shaping and no artificial Arabic tracking. Genuine application screenshots remain in their original English UI and are labeled accordingly. The sitemap, organization structured data, Open Graph image, manifest and icons are updated.

## Assets and exact placement

22 separate original photographs were generated, optimized as WebP, and installed in the page components. The primary photo files total 1,598,030 bytes. Each has a 480px derivative; Next Image additionally supplies responsive optimized delivery. No photo contains a generated product interface.

| Files under `public/images/flow/` | Placement |
| --- | --- |
| `dictation/01-speed.webp` | Homepage dark “Speak faster” scene |
| `dictation/02-natural.webp` | Homepage story stage 1: natural speech |
| `dictation/03-editing.webp` | Homepage story stage 2: refine writing |
| `dictation/04-engineer.webp` | Homepage story stage 3: compatible applications |
| `dictation/05-language.webp` | Homepage story stage 4: dialects and code-switching |
| `professionals/06-executive.webp` through `13-student.webp` | Eight separate homepage use-case portraits: executives, engineers, marketers, business leaders, entrepreneurs, support, remote teams and students |
| `notetaker/14-meeting.webp` | Notetaker dark meeting section |
| `notetaker/15-online.webp` | Notetaker focus section |
| `notetaker/16-discussion.webp` | Notetaker decisions and tasks section |
| `business/17-team.webp` | Business hero |
| `business/18-leadership.webp` | Business communication section |
| `campaign/19-city.webp` | Shared final cinematic CTA |
| `dictation/20-workday.webp` | Homepage everyday writing composition |
| `notetaker/21-review.webp` | Notetaker search, questions and note review |
| `business/22-support.webp` | Business support productivity section |
| `product/dictation.webp`, `product/notetaker.webp` | Expandable real application screenshots on their respective product pages |
| `og.png` | Shared product social preview |

The [asset manifest](asset-manifest.json) includes every exact filename, source generation output, prompt brief, placement, source dimensions and optimized byte size. Authentic Flow branding is in `public/brand/flow-*`; older brand files were retained.

## Motion and interaction

- Original SVG looping raw-speech path and dark processed-text ribbon; repeated phrases flow through the voice capsule. Arabic uses RTL direction and whole text strings to preserve shaping.
- Four workplace scenarios cycle through Saudi, Egyptian, Yemeni and Levantine examples, with temporary correction indicators, pause control and manual next-example control.
- CSS voice waveform and restrained capsule/brand motion; dark photographic section carries a separate moving text path.
- IntersectionObserver drives four sticky story scenes; feature buttons navigate to the corresponding scene.
- Desktop portrait movement follows scroll with requestAnimationFrame, subtle perspective and rotation. Mobile uses native horizontal touch scrolling and snap positions.
- Meeting transcript stages reveal source-labeled speech, a decision and a task. Source labels do not claim speaker identity recognition.
- Segmented product navigation, contrast-aware sticky header, mobile menu with Escape/focus handling, FAQ, billing presentation toggle, real screenshot disclosure, and validated inquiry success/error states.
- Reduced-motion media preference disables CSS animation and pauses SVG playback. Footer controls allow visitors to pause motion; repeating scenario timers stop when the tab is hidden.

## Screenshots and browser checks

Screenshots are in [screenshots](screenshots), named `<route>-<language>-<width>.png`. Desktop and mobile captures cover all 13 routes in English and Arabic at 1440px and 390px. Long editorial pages use full-page captures; other routes have viewport captures. Full-page images of sticky sections can contain their scrolling runway, so detail captures are included.

- [English homepage desktop](screenshots/home-en-1440.png)
- [Arabic homepage mobile](screenshots/home-ar-390.png)
- [Notetaker desktop](screenshots/notetaker-en-1440.png)
- [Notetaker decision and task detail](screenshots/notetaker-en-demo-detail.png)
- [Arabic Business mobile](screenshots/business-ar-390.png)
- [Cinematic section detail](screenshots/home-en-speed-detail.png)
- [Sticky story detail](screenshots/home-en-story-detail.png)
- [Arabic reduced-motion state](screenshots/home-ar-reduced-motion.png)

The browser script covers 13 routes × 2 languages × 8 widths: 320, 375, 390, 430, 768, 1024, 1440 and 1920. It checks document direction, headings, horizontal overflow, client exceptions, product switching, booking navigation, mobile menu, FAQ, language persistence, pricing toggle, inquiry response states and reduced motion. Additional checks cover meeting-stage visibility and global pause persistence across product navigation. Inquiry submissions are mocked at the browser boundary, so QA sends no customer messages. See [browser-results.json](browser-results.json) for the measured outcome.

Final result: **208 layout checks and 11 interaction checks passed, with zero client exceptions, horizontal-overflow failures, or observed broken images.** These checks cover Chrome at the requested viewport sizes; they do not replace physical iOS/Safari device testing.

## Build and operational regression results

| Check | Result |
| --- | --- |
| `npm run lint` / TypeScript | Passed |
| `npm run lint:eslint` | Passed, zero errors; three pre-existing image warnings in unchanged product/admin files |
| `npm run build` | Passed; homepage and Notetaker first-load JS reported as 122 kB, shared baseline 103 kB |
| Existing contact verification | Passed: departmental routing, bilingual templates, anti-spam, rate limits, webhook handling and fallback |
| Google Calendar/Meet suite | 10/10 passed using mocked external transport |
| Meeting communications suite | 11/11 passed using isolated fixtures |
| Intelligence/RBAC suite | Passed: nine-role permissions, scope boundaries, employee lifecycle, booking-to-event flow and English/Arabic queries |
| Security audit | 16 passed, zero failed; 36 protected APIs deny unauthenticated requests, 11 admin pages redirect |

Evidence: [contact/calendar/communications report](regressions-1795760292695.json), [intelligence/security report](regressions-1795760614837.json), and [audit scope](AUDIT.md).

Backend source handlers, database schemas, credentials and existing records were preserved. No production data changes or real external email/calendar writes were used as tests. Live Supabase behavior, production delivery credentials and physical-device browser behavior still require environment-specific verification; isolated regression success is not a claim of live service health.

## Performance measurements

Lighthouse results are recorded alongside this report as `lighthouse-*.report.json` and `.html`. Measurements use the local production build in headless Chrome with Lighthouse’s mobile simulation. They are laboratory measurements, not field Core Web Vitals or a guarantee for production hosting.

| Page | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [English Dictation](lighthouse-en.report.html) | 100 | 100 | 100 | 100 | 1.2 s | 30 ms | 0.002 |
| [Arabic Dictation](lighthouse-ar.report.html) | 98 | 100 | 100 | 100 | 1.4 s | 10 ms | 0.090 |
| [English Notetaker](lighthouse-notetaker.report.html) | 100 | 100 | 100 | 100 | 1.4 s | 30 ms | 0.000 |

The initial audits identified contrast problems in supporting copy and unrevealed meeting text, a skipped meeting heading level, and a metadata-head issue. Those were corrected and the affected audits rerun. A 100 accessibility audit score is not a claim of complete manual accessibility certification.

Metadata is included in the initial document head for every client via the supported [`htmlLimitedBots` configuration](https://nextjs.org/docs/app/api-reference/config/next-config-js/htmlLimitedBots). This trades metadata streaming for consistent initial head content; metadata generation only reads the locale and local copy.

## Launch dependencies and owner decisions

1. Supply and approve public installers, signing, checksums, supported-platform policy and release channel before enabling downloads. Current release-interest registration is an inquiry, not an account or automatic beta admission.
2. Approve prices, currency, taxes, quotas, tier entitlements, cancellation/refund terms and billing implementation before enabling paid subscriptions.
3. Approve final product legal/privacy language, processors, retention periods and regional terms before public commercial enrollment. Current pages explain the verified development state.
4. Confirm operational contact delivery and booking credentials in the intended staging/production environment. Mocked regression suites cannot establish live email or calendar health.
5. Google/Microsoft product calendar sync, audio recording imports, custom vocabulary, external workflow actions, enterprise SSO and centralized administration are not represented as generally available. Product work and release verification remain necessary before promoting them.
6. Provide the three referenced recordings if exact scene-by-scene comparison is required; they were absent from the supplied attachments. No claim of matching those recordings is made.
7. Review the visual screenshots and authorize production deployment separately. No deployment, merge or production publishing was performed.

## Reproduce locally

```powershell
npm run build
npm start -- -p 3210
# In another terminal:
node scripts/verify-flow-browser.mjs http://127.0.0.1:3210
node scripts/run-flow-regressions.mjs verify-contact.mjs verify-google-calendar-oauth.mjs verify-meeting-communications.mjs verify-intelligence.mjs verify-security-audit.mjs
```

The browser runner uses locally installed Chrome; set `CHROME_PATH` if it is elsewhere. Asset regeneration requires the original generation outputs and neighboring Flow repository; normal development and builds use the repository asset files and do not require them.
