# Decisions

## SENTINEL: approved administrative realm

The supplied SENTINEL specification explicitly authorizes relevant backend/security/migration source, superseding earlier frontend-only/SENTINEL-deferred boundaries for this milestone. Shared Neon access, shared account provisioning, deployment and Git writes remain prohibited. Preserve ordinary member identity/contracts and all approved product surfaces.

Use dedicated JDBC tables/explicit row locks with existing dependencies, request-only Spring admin authority and a separate hash-backed cookie, not client tokens/roles or legacy ADMIN elevation. Keep category immutable through this API; provision reviewed identities explicitly. Bootstrap/offline recovery are separate opt-in console programs requiring database-operator authority, never startup/public endpoints. Only one small dependency, ZXing Core3.5.4 Apache-2.0, is justified for local enrollment QR. No new frontend library.

Isolated PostgreSQL18 validates additive migration and races; no shared data was inspected. Passive polls and failed reauthentication do not extend idle; identity replacement clears client secrets/actions. [SENTINEL](SENTINEL.md) owns threat/contract/operator detail and distinguishes isolated real integration from pending browser, deployment, key-custody and audit-policy review.

## ECLIPSE R03: approved focused correction

The R03 specification and two viewed annotated screenshots establish the correction target. Retain Obsidian Matte with restrained CSS/WAAPI motion; natural child sizing and one dialog scroll owner take precedence over hiding scrollbars. Keep native country selection and progressive phone context. Preserve validation, session and administrative-email boundaries; SENTINEL remains separate.

PHANTOM keeps supplied physics and focus motion. Captions gain wrapping, full-text measurements, line expansion and Read more; expanded constrained content may use one bounded scroll owner. Dedicated typing timers cannot cancel focus readiness. No dependency or new reference-source import. [R03](ECLIPSE-R03.md) records independent review corrections and unavailable browser evidence.

## ECLIPSE R02: supplied-source fidelity

Adopt the supplied Phantom and Waterline sources under their exact MIT-labelled component listings; retain source attribution and a build-shipped permission notice. The prior independently approximated helix is replaced as the primary hero. Preserve old source as recoverable DEV-only alternatives, not concurrent production scenes. Do not recreate a generic carousel or sliding pill in their place.

Keep the original desktop constants. Justified differences: scoped hero coordinates/layers rather than global fixed body effects, keyed viewport cells instead of 400 fixed cells, time-normalized 60Hz easing, finite inertia, periodic negative indexing/rebasing, native touch pan-y, accessible keyboard focus and tracked lifecycle ownership. Small/coarse/reduced-motion contexts simplify arc/parallax/tilt; huge viewports enlarge cells only when needed to preserve coverage under 600 cells. Waterline keeps original spring coefficients and subdivides slow frames; reference sound and unrelated icon animations are removed. Native anchors own scrolling, while actual section geometry owns the active indicator.

DEV comparison uses a separate original Phantom document with real data and cleanup fixes; Waterline compares original material against SHIORI material using the hardened supplied physics. These are development comparison aids, not rendered fidelity evidence. Missing Interceptor keeps reference screenshots, engine/device frame timing and browser acceptance deferred.

## ECLIPSE: approved 2026-12-10

The supplied PROJECT ECLIPSE specification replaces PRISM V2 decorative optics with V3 Obsidian Matte. Preserve validation, fields, recovery, QR authority, admin separation and server-session safeguards. Natural dialog height and platform-native selects are preferred to measured optical shells and custom dropdown popup infrastructure. A visual-viewport bound supplements dynamic viewport units for mobile keyboards.

Independently implement a bounded scroll-driven helix with existing R3F/catalogue utilities. Retain the old glass visual as a mutually exclusive selectable alternative; constrained contexts use static posters. Demand rendering avoids a continuous decorative loop. The dither treatment stays DEV-only pending actual visual/performance acceptance. No reference component source, paid bundle or new runtime dependency is adopted.

The current integration checkout already contains backend code. Update inventory context without restoring or modifying implementation. Browser acceptance is deferred because required Interceptor tooling is unavailable; passing source/handler tests cannot close visual, motion, zoom or virtual-keyboard criteria.

Recorded 2026-12-08. Status is explicit: approved, source-confirmed, proposed or pending. This is a compact decision register, not a transcript or a substitute for the owning specification.

| ID | Status | Decision / consequence | Source / owner |
|---|---|---|---|
| D01 | Approved | Direct agent implementation replaces manual copy-paste for approved frontend milestones and project docs. No blanket backend/Git/destructive-operation authorization. | Development Workflow V2; [AGENTS](../AGENTS.md) |
| D02 | Approved | Preserve accepted landing and PRISM visual/interaction architecture; do not simplify glass effects or meaningful motion. | Supplied design specifications; [DESIGN-SYSTEM](DESIGN-SYSTEM.md) |
| D03 | Approved direction; branch progress source-confirmed | Java/Spring/Security/PostgreSQL direction retained. Current frontend checkout has no implementation; origin/backend 1f16fe8 has Java 25 / Boot 4.2.0, PostgreSQL/JPA/Flyway and session-auth source. pgvector/Caffeine and production integration remain pending. | [Architecture](ARCHITECTURE.md), pinned POM/source inspection |
| D04 | Approved | Backend authority for identities, sessions, admin access and Arena state/results. Isolated mocks are allowed only as explicit demonstrations. | Supplied auth/Arena rules; [API-CONTRACTS](API-CONTRACTS.md) |
| D05 | Approved | Core target navigation is Home, Discover, Cinema Arena, Social, Planner, Library; labels do not imply implemented modules. | Development Workflow V2; [PRODUCT](PRODUCT.md) |
| D06 | Approved; prerequisite now supplied | Cinema DNA's interactive design was supplied and approved in Milestone 03 on 2026-12-08. Implement that scope directly; other module designs remain unapproved. | Milestone 03 specification; [ROADMAP](ROADMAP.md) |
| D07 | Historical requirement conflict retained | Academic scope and the original ATLAS bootstrap referenced MySQL. The separate backend branch now has PostgreSQL/Flyway source; this does not settle academic requirement reconciliation or prove successful migration execution. No backend change is authorized here. | [PROJECT_SCOPE](PROJECT_SCOPE.md), [backend guide](../backend/README.md) |
| D08 | Reported acceptance; checkout reconciliation pending | Preserve the report of 12/12 final PRISM manual checks. Do not pretend the current checkout includes changes its source lacks; record concrete differences without applying a prior bundle in a docs-only task. | Development Workflow V2; [ACCEPTANCE](ACCEPTANCE.md) |
| D09 | Approved | Cinema DNA uses an isolated DEV preview and restricted temporary TMDB proxy; real sessions/preferences and production catalogue use approved injected adapters. No new dashboard or Spring endpoint. | Milestone 03 specification; [API-CONTRACTS](API-CONTRACTS.md) |
| D10 | Approved | AURA V3 supersedes D09's dashboard restriction only for persistent shell/Home. Six top-only links; full non-Home modules remain boundaries. Reuse catalogue/theme infrastructure and native animation; no new runtime dependency. | Milestone 04 specification; [AURA](AURA-V3.md) |
| D11 | Source-confirmed implementation; browser pending | Supplied text navigation and extracted compiled Halo files were inspected. Independent optics/gesture implementation retains the spring baseline; no Halo bundle imported. Desktop Chromium enhancement is conservative, not proof of optical paint; frosted fallback remains. | [DESIGN-SYSTEM](DESIGN-SYSTEM.md); no reference-specific license supplied |
| D12 | Approved | ATLAS uses the written visual specification; no screenshot match is claimed. Direct frontend/docs edits and read-only Git only; owner retains all Git writes and publication. | ATLAS request and explicit reference reply |
| D13 | Source-confirmed cleanup | Remove only the unreferenced pre-AURA MemberHomeBoundary export. Retain adapters, previews, distinct card semantics, diagnostics, scaffold markers and legacy lock; uncertain cleanup remains proposed. | [ATLAS ledger](ATLAS.md#cleanup-ledger) |
| D14 | Proposed team convention | Condensed contribution/PR recommendations and optional future docs CI require team approval; ATLAS installs no workflow, deployment, licence or code-of-conduct policy. | [Contributing](../CONTRIBUTING.md) |
| D15 | Owner-confirmed preservation; integration unverified | Root Neon config/sample/dependencies/lock and ignore additions appeared concurrently. Preserve as separate ongoing work; do not provision, deploy, replace Spring auth or attribute those edits to ATLAS. | Explicit owner reply during ATLAS; [handover](ATLAS.md#manual-git-handover) |
| D16 | Post-merge source reconciliation | Owner completed bf3dee2. Main-line 08a9949 removed backend code; reason unconfirmed. Use documentation-only local backend guide and commit-pinned origin/backend 1f16fe8 links; do not restore source or weaken the validator. Samriddha Dey retained from incoming contributor history. | Owner request; read-only commit/tree/POM inspection |

## Pending decisions and evidence

| ID | Status | Unresolved item | What requires agreement / evidence |
|---|---|---|---|
| P01 | Pending approval | Arena movie acceptance threshold | Exact production policy; no default inferred from the demo |
| P02 | Pending approval | Arena ranking formula | Eligibility and ordering for final review/Final Cut |
| P03 | Pending approval | Final Cut tie resolution | Exact bounded mechanism; no arbitrary host winner |
| P04 | Pending approval | Incomplete-ballot handling | Submission/deadline treatment; demo complete-ballot checks do not set production rules |
| P06 | Pending | Membership plans/prices/limits | Product definition before pricing or entitlement claims |
| P07 | Pending contract agreement | Authentication and other functional module APIs | Actual server transport, semantics and integration tests; do not invent endpoints |
| P08 | Pending evidence | PRISM/reference component licensing | Exact upstream code/license provenance and required notices; code comments do not establish a license grant |
| P09 | Pending reconciliation | Accepted PRISM version versus current checkout | Locate the accepted source version or approve a focused reconciliation milestone; no full audit by default |
| P10 | Pending scope reconciliation | Legacy academic MySQL requirement | Confirm whether the academic deliverable must retain it or may be updated to the approved PostgreSQL direction; no blocker to documentation |

No unapproved implementation proposal is selected by this register. Resolve decisions in their owning document when approved, preserving enough provenance to explain the result.

P05 was resolved by the supplied Milestone 03 specification on 2026-12-08; live API, browser acceptance and backend integration remain separate evidence tracks.
