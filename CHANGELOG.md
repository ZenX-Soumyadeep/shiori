# Changelog

## Unreleased

- Integrated the latest frontend team submission from `/home/zenx/Downloads/shiori from frnd/frontend/`; its current landing, cinema motion, Connected Home, navigation, assets and responsive implementation are the visual authority. The earlier ZIP-based restoration was rejected. No publication or deployment was performed.

No formal project release has been recorded. This file starts with the current working tree; it does not invent historical versions or release dates.

### Added

- Added authenticated member preference load/draft/complete endpoints and forward-only V6 JSONB persistence. Completion stores the preferences and onboarding flag transactionally; the frontend adapter initializes before React and the Worker forwards the API namespace.

- Added server-verified Cloudflare Turnstile to member login and registration, bounded HMAC-keyed PostgreSQL rate limiting, and one-use token replay persistence in forward-only V7. Official Cloudflare dummy credentials are restricted to development/test profiles.

### Changed

- Reconciled the verified cinematic frontend with official backend source containing V1–V8, Gmail identity reservation and onboarding write ordering in the local consolidated workspace. This is an unreleased local integration; remote branches and production are unchanged.

- Production registration accepts only an explicitly enabled, versioned terms document supplied by the operator. The frontend displays the server-provided text; missing configuration keeps registration closed. The development fixture remains isolated.

### Fixed

- Registration now rejects additional personal Gmail dot and plus variants for an occupied mailbox, including during concurrent requests. Existing logins and stored contact addresses are preserved.

- Onboarding now preserves the first committed completion across concurrent writes. Late drafts and repeat completions return the saved preferences without modifying them.

- Restore browser global descriptors after fixture use, defer cinematic rendering on direct authentication routes, and label unavailable Home collections and activity accurately.

- Stabilized the theatre opening by rendering its world shader from the first visible frame and removing scroll/cursor displacement from shader geometry; the poster grid keeps slow automatic movement without pointer input, and its viewport-anchored layout stays steady through the zoom.

- Connected plus-button hover/focus to the staggered quick-action TextRoll animation without adding an animation dependency.

- Adjusted the signed-in Home scale and responsive layout, then tightened the heading and empty-catalogue spacing after visual review.

- Cleared backend IDE diagnostics by adding metadata for member-terms/session properties and replacing nullable method references in CORS and cookie parsing.

- Fixed member Turnstile integration for official development dummy credentials without weakening production token replay checks; preserve registration/login values until the server response, reset consumed widget tokens afterward, and align widget/form ordering and field widths.

- Integrated the incoming Admin Dashboard naming/routes with the existing member Spring adapter; retained R03–R05 session/CSRF/registration behavior and V1–V5 migrations. Retired member QR UI remains replaced by the native passkey boundary; administrator TOTP enrollment QR remains intact.

- Replaced enrollment QR's broad exception catch with explicit ZXing/runtime failure types while retaining the generic, secret-safe error response.

- Addressed the reported admin security editor diagnostics with explicit null guards, public Spring bean factories, unused-import/mapper cleanup, metadata for custom configuration and current Spring Boot property names. Added profile-binding regressions; the complete 34-test backend suite passes against disposable PostgreSQL, including the real TypeScript HTTP probe.

- Renumbered the administrator migration to V3 to resolve the duplicate Flyway V2 startup failure. Preserved V1/V2 and the existing V3 migration identity and SQL contents; added an offline migration-version regression check and updated the isolated integration test count.

- Blended the member header into the page, brought the floating plus control above the footer hit area, reduced its menu to five core actions and tightened the Home hero and empty catalogue layout.

- Replaced Home's four always-visible viewing choices with the “Start a movie night” context dialog; replaced the genre radar/shared-comparison panel with a saved-genre timeline backed by the existing catalogue adapter; removed Home Blind Mode and made first-use activity states explicitly empty.

### Added

- Set up the vgpu runtime and WGSL Vite transform for future shader work; existing WebGL and Three.js renderers are unchanged.

- Connected Cinema Glass User Home with the supplied WebGL/particle atmosphere, dynamic TMDB movie orbit, saved-preference context, scroll timeline, TextRoll quick actions and honest unavailable states for unconnected member services.

- Added a pointer-local amber reflection and keyboard-aware poster spotlight to the signed-in Home catalogue shelf, adapting the supplied reference's photo-card treatment to live catalogue items.

- Director’s Cut Landing Page based on the supplied HTML, following the existing amber intro; dynamic movie artwork uses the existing catalogue adapter, bounded caching, decoded cross-fades and fixed Cinema Arena example candidates. TV Series examples remain illustrative; Anime is omitted. The Admin Dashboard remains separate from landing changes.

- Retained the earlier supplied V4 Theatre Entrance implementation and comparison evidence; the newer Director’s Cut composition is the production Landing Page.

- Development-only `/dev/admin-dashboard` preview using the existing Admin Dashboard, clearly marked sample data and disabled server actions; no real admin session or API calls.

- Separate SUPER_ADMIN/MODERATOR access with secure IDs, mandatory encrypted RFC6238 TOTP, one-time enrollment/recovery, explicit console provisioning and role/CSRF/version/expiry-protected sessions. Shared Neon remains untouched.

- Real administrative HTTP adapter, authentication category/ID/MFA/enrollment/recovery interfaces and minimal server-verified Admin dashboard; isolated PostgreSQL/HTTP and frontend lifecycle regressions plus operator/threat documentation.

- Frontend update R03: compact authentication motion/size controller and focused poster gallery caption expansion, with measured metadata overflow, line-level reveal and lifecycle regressions. Browser visual acceptance remains unverified.

- Frontend update R02: supplied-source poster gallery and landing navigation, scoped real-artwork/focus interactions, bounded native physics and reference-comparison controls with build-shipped MIT notices.

- Focused geometry/pool/gesture/section/spring/GL-allocation and lifecycle tests, including keyboard-cell identity and StrictMode/visibility/context-loss regressions.

- Frontend presentation update: bounded catalogue-backed poster hero, lightweight fallback, development-only intro/gallery/dissolve/authentication previews and focused geometry/validation/lifecycle regression tests.

- Repository documentation: product README, original local SVG banner/badges, documentation hub, setup/frontend/backend guides and expandable repository map.
- Native PR template, third-party publication-review record and dependency-free documentation validation with negative fixtures.
- Persistent knowledge-maintenance and honest acceptance rules for future approved milestones.

### Changed

- Enlarged the Home welcome greeting, removed developer-facing library notes and fixed background pause so it no longer disables foreground transitions.

- Changed the signed-in Home background to one dynamic, non-interactive Vanta Fog renderer. Removed the Galaxy shader and its selector; reduced motion, hidden tabs, dialogs and the existing pause control suspend Fog animation.

- Added shared motion ownership for routed GSAP transitions/reveals, Lenis and GSAP ticker coordination, cancellable Anime.js interactions, and a persistent authenticated Galaxy/Fog renderer. Existing landing, authentication, theatre and dashboard designs remain unchanged.

- Refined signed-in User Home with a brighter, lower-density Shiori Galaxy background and optional mutually exclusive Fog mode; added GSAP content/artwork transitions, desktop-only Lenis wheel scrolling and Anime.js quick-action row entrances while preserving native touch scrolling, TextRoll and existing module boundaries.

- Replaced the theatre screen’s rolling film-strip background with a pointer-lit Grid Motion poster wall sourced from existing catalogue artwork; retained the auditorium, SHIORI credit, opening curtain, ambient world shader and scroll transition.

- Increased theatre projection saturation and slightly reduced tile dimming so fallback and live movie artwork retain more color.

- Simplified the public landing header to an enlarged, un-underlined SHIORI brand with Sign in and Get started actions; removed section links and hid the header during the theatre entrance. Restored the theatre wordmark to its original size.

- Standardized current interface and product-documentation terms: Landing Page, Interactive Movie Gallery, Liquid Glass Navigation, User Authentication, User Preferences, User Dashboard, Administrator Authentication, Admin Dashboard and Decision Conclusion. Preserved the six approved navigation categories, protected Cinema Arena feature names, and existing implementation routes/contracts/schema.

- Renamed internal code and file references to plain descriptive terms, grouped administrator files under `frontend/src/features/admin/`, and added [Naming](docs/NAMING.md) with former labels and compatibility exceptions. The Super Admin dashboard remains separate from the existing sign-in choices; the login forms were left unchanged. Existing migration/table identifiers and legacy profile/environment aliases remain stable.

- Reduced auth spacing and made phone-region controls progressive; preserved native scrolling, validation, session authority and QR behavior. Added restrained entrance/exit/mode/group/resize feedback without glass optics or dependencies.

- Replaced routine poster gallery caption scrolling with wrapped previews and explicit full-description expansion. Preserved flight/tilt/return and isolated typing timers so early expansion cannot cancel focus readiness.

- Replaced the provisional landing spiral with the poster gallery and changed public section links to landing navigation. Earlier graphics remain development-only; authentication, Movie Preferences, member app, backend and dependencies are preserved.

- Authentication now uses dark matte surfaces instead of tilt, reflective optics and shimmer, with natural-height forms, static borders/actions, searchable native country selection and visual-viewport bounds. Validation, QR authority and server-session contracts are preserved.

- Reduced intro panel illumination 20% within existing palette/timing; retained glass hero as a mutually exclusive alternative and lazy-split public routes from member app. Updated repository handover inventory for current owner-merged backend source without modifying implementation.

- Reconciled documentation after owner merge bf3dee2: the earlier snapshot without backend source is distinguished from pinned origin/backend 1f16fe8 (Java 25 / Boot 4.2.0, PostgreSQL/session-auth source); replaced stale local source links, retained Samriddha Dey and recorded committed artwork/fallback limitations. No application source was restored in that documentation-only milestone.

- Condensed the contributor handbook while preserving useful team/issue/review guidance; unverified automation and new conventions are explicitly labelled.
- Reconciled documentation with the current member app shell, catalogue, incomplete Spring Boot bootstrap and existing database configuration.

### Removed

- Unreferenced pre-member app `MemberHomeBoundary` export from the onboarding page; live routes use the existing guarded AppShell. No existing file, adapter, preview, fallback, dependency or backend implementation was removed.

### Existing milestone scope retained

The working tree already contained the public landing, authentication, Movie Preferences and member app implementations before repository handover. Their evidence belongs in [Acceptance](docs/ACCEPTANCE.md) and the [Roadmap](docs/ROADMAP.md), not fabricated releases here. Backend integration, Movie Preferences browser acceptance, independent member app browser/device verification and licensing remain pending. The owner reported checking member app; this does not close those other tracks.
