# Decisions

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
