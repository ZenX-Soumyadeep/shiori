# Acceptance and evidence

Evidence snapshot: 2026-12-08. This document separates implementation facts, approved intent, reported acceptance and unverified behavior. It does not repeat the earlier 81-requirement audit.

## Status vocabulary

| Label | Meaning |
|---|---|
| PASS, source-confirmed | The named inspection or executable check passed in the inspected checkout; not a browser/backend claim |
| Reported PASS | Acceptance reported by the project owner; retain scope and provenance without inventing logs or screenshots |
| Approved specification | Required intent; implementation is not implied |
| FAIL / discrepancy | A specific check failed or source contradicts the claimed state |
| Pending / UNVERIFIED | Evidence or implementation is missing; never counted as a pass |

## Established milestone record

| Track | Recorded status | Evidence and limits |
|---|---|---|
| Public landing | Implementation and visual approval completed, as reported | Development Workflow V2 states completion; matching landing modules exist. No new browser audit performed here. |
| PRISM manual acceptance | Reported PASS, all 12 final manual checks | Development Workflow V2 reports animations, validation, QR interfaces, administrator portal, accessibility, responsiveness and final build. Exact 12-item checklist, capture set and accepted source revision were not supplied with this report; do not fabricate them. |
| Current PRISM source parity | Discrepancy; reconciliation pending | Concrete checkout markers below differ from the approved correction direction. Reported acceptance is retained, not recast as fresh verification of this checkout. |
| Operational authentication | Pending / UNVERIFIED | Frontend adapter remains unconfigured; separate origin/backend 1f16fe8 has session-auth source, not a verified integrated service. Form validation, branch declarations or success UI do not establish operational authentication. |
| Browser behavior | Reported manual acceptance retained; independent current-checkout verification UNVERIFIED | No new motion, focus, screen-reader, mobile-keyboard or cross-browser evidence gathered for this docs task. |
| Component licensing | Pending / UNVERIFIED | ATLAS adds the previously missing [notices record](../frontend/THIRD_PARTY_NOTICES.md); it does not verify AuthGlass's asserted MIT adaptation or provide missing original licence evidence. |
| Production readiness | Pending / UNVERIFIED | No production service, deployment, security, load or full device verification in this milestone. |

## Focused checkout discrepancies

These findings came from limited source checks during the documentation bootstrap, not a reopened full audit. That task changed no authentication code; Cinema DNA subsequently changes only the member destination selection, not PRISM's forms or optics.

| Approved direction | Source found on 2026-12-08 |
|---|---|
| Approximately 600–700ms mode transition | [AuthDialog.tsx](../frontend/src/features/auth/AuthDialog.tsx) uses 1020ms completion; [auth.css](../frontend/src/styles/auth.css) uses 1020ms fragment/flare/ripple animations |
| Remember me preference | [AuthForm.tsx](../frontend/src/features/auth/AuthForm.tsx) shows identifier copy instead; [auth.types.ts](../frontend/src/features/auth/auth.types.ts) has no persistence-preference field |
| Distinct awaiting phone approval | QrStatus currently has waiting/scanned/confirmed/expired only; see [API-CONTRACTS](API-CONTRACTS.md) |
| Control Room administrator heading | AuthDialog currently says Administrator access. |

Locate the accepted PRISM version or authorize a focused source reconciliation before asserting parity. A documentation task or Cinema DNA implementation is not permission to apply an older correction bundle or redesign PRISM.

## Documentation bootstrap checks (historical milestone)

| Criterion | Result / probe |
|---|---|
| Eight requested guides exist and have distinct ownership | PASS: 8/8 exist, have titles/useful content and remain below 100 lines each |
| Local Markdown links resolve to repository files | PASS: all 78 local links across the guides and three existing documents resolve |
| Approved rules, pending decisions and evidence provenance are retained | PASS: focused coverage assertions include product, design, Arena rules, unresolved policies and source/report separation; 17 documentation checks passed overall |
| Existing useful documentation remains intact with conflict notices | PASS: all three existing documents match their original content after removing only the newly inserted context notice |
| Application source, backend and dependency files are unchanged | PASS: 42 before/after SHA-256 fingerprints match; source-file inventory is unchanged |
| Frontend type check / build / validation suite | Not run for this documentation-only milestone; no fresh application-test pass claimed |

These are the prior bootstrap's deterministic documentation checks, not renewed product/browser acceptance. That bootstrap performed no Git command, dependency installation, backend edit, application redesign or onboarding implementation.

## Cinema DNA: Milestone 03 evidence

Implemented on 2026-12-08 against the supplied four-act specification. **Frontend source implementation and three live catalogue transport probes pass; browser acceptance remains UNVERIFIED.** No production authentication/catalogue/preference adapter is configured by this milestone.

| Requirement / check | Result and limit |
|---|---|
| Four acts, optional tour/favourites/habits and deterministic reveal | Implemented; preference/navigation and static React markup checks pass. Static rendering does not prove visual quality or actual keyboard interaction. |
| Retained selections, skip, isolated preview resume and honest write failures | Focused model/storage/service tests pass. Account persistence remains an injected, unconnected boundary. |
| Member/admin routing and completion safeguards | Tests prove fresh member confirmation, completed-member/admin bypass, no anonymous navigation, identity rechecks and serialized save/complete ordering under explicit fixtures. Real server behavior remains unverified. |
| TypeScript | PASS: frontend, catalogue middleware and Vite configuration type-check. A development-only @types/node package resolved missing Node declarations. |
| Production build | PASS with lazy onboarding chunk; existing large landing/3D chunk advisories and React Router directive warning are nonfatal. |
| Focused automated suite | 87 tests passed across five files, covering preferences, catalogue mapping/failures, proxy restrictions, static markup and persistence/routing races. Fixtures are isolated tests, not live TMDB responses or real sessions. |
| Independent security review | Two reproduced races were corrected and independently re-probed: session switch during load/save, and aborted older save overwriting completion. Backend still must enforce authoritative ordering/version protection. |
| Development runtime transport | On port 5178, app-shell requests and official logo return 200; unconfigured catalogue returns 503; forbidden query parameters return 400; POST returns 405; direct dev-server source access returns 403. HTTP delivery is not browser/SPA-flow verification. |
| Production isolation / credential protection | Eleven focused boundary checks pass, including sentinel absence from generated client assets, absence of dev route/proxy/preview storage in production, empty env example and ignored local-env pattern. No real key was printed or embedded. |
| Existing work preservation | A 27-file baseline detects no unexpected PRISM, landing or backend changes. Reconstruction confirms auth service changes only approved member destinations and GlassPanels only extracts the existing pixel bucket sampler; optical conversion/shaders remain unchanged. |
| Pointer/hover/selection/tour/progress/reveal/completion animation | Implemented in CSS/SVG/React; rendered motion and interaction quality remain UNVERIFIED. No new Three.js scene or runtime/animation dependency. |
| Mobile, keyboard, reduced motion and overflow | Responsive, semantic, focus and motion alternatives implemented; actual browser/device/screen-reader behavior UNVERIFIED because Interceptor preflight reports no executable. |
| Live genres/search/provider data | PASS at the API transport boundary on 2026-12-08 after the locally configured token was corrected and Vite restarted: genre list HTTP 200/19 records, Arrival search HTTP 200/20 records, India provider list HTTP 200/90 records; all expected response arrays present. No token value was inspected or printed. Browser search interaction, poster rendering and other upstream operations are not verified by these three probes. |
| TMDB attribution | Required notice and official unmodified logo are included in Credits; logo was downloaded from the official attribution page and viewed as a rasterized asset. Intended-use licensing/artwork obligations and existing PRISM component licensing remain separate pending items. |

Source/file groups changed: `src/features/onboarding/`, `src/pages/onboarding/`, `src/services/movieCatalog/`, `src/utils/artworkColor.ts`, `src/styles/onboarding.css`, `dev/tmdbProxy.ts`, `vite.config.ts`, `.env.example`, `tests/`, App routing, the two scoped existing source changes above, package/lock/typecheck configuration and the owning project docs/ISA. No backend source or Git operation was involved. Run from `frontend/`: `bun run test`, `bun run typecheck`, `bun run build`. Preview path: `/dev/onboarding` on the development Vite origin, not a deployed public URL.

Before production, agree and connect AuthAdapter, OnboardingPreferenceAdapter and the Spring Boot-backed MovieCatalogAdapter; verify ownership, persistence, monotonic completion, retries/unknown write outcomes, real identity transitions and host SPA rewrites. At the DNA milestone `/app/home` was a guarded handoff; AURA subsequently replaces that notice within its approved scope.

## AURA V3: Milestone 04 evidence

See [the focused handover](AURA-V3.md) for implementation inventory, automated probes, independently reproduced reliability corrections, live catalogue transport evidence and browser/performance limitations. Browser acceptance is deferred: Interceptor preflight exits 2 because its executable is not on PATH. No source/static/unit-test result is described as optical, keyboard, motion or device acceptance. Backend integration, licensing and production readiness remain separate.

## SHIORI ATLAS: repository milestone

ATLAS follows the owner-selected written visual specification. The [handover](ATLAS.md) records current read-only inspection, one unused-export cleanup, preservation of the dirty tree/backend and the independent documentation/standalone-SVG review. Fresh frontend typecheck/build pass; all 157 frontend tests and 9 documentation-validator fixtures pass. Documentation validation checks 22 documents, 367 relative links, 99 important source/tool paths and 8 owned SVGs in the recorded run.

The owner reported AURA visual checking in the ATLAS request; this is **reported acceptance**, not independent browser/device/security/production proof. Cinema DNA's earlier pending browser checks remain pending. ATLAS's standalone assets were rendered/viewed; actual GitHub/browser rendering is UNVERIFIED because the Interceptor preflight reports no executable. Reference-component/poster rights and production services remain separate blockers. Concurrent root Neon work is preserved under explicit owner instruction and is not an ATLAS implementation or integration claim.

## Post-merge documentation reconciliation

Snapshot: merged frontend **bf3dee2**, separate local remote-tracking **origin/backend 1f16fe8**. Main-line **08a9949** removes backend implementation; the reason is unconfirmed. Read-only POM/source inspection verifies branch Java **25**, Boot **4.2.0**, PostgreSQL/JPA/Flyway and registration/session-auth foundations. No source was restored, backend run or production integration claimed. [The branch guide](../backend/README.md) records observed interfaces and gaps.

Owner-reported post-merge validation is retained as **157 frontend tests, zero failures; TypeScript/build PASS**. This task does not rerun that application audit. Fresh **docs:check PASS** covers 28 Markdown documents, 365 local links, 97 local important sources and 8 SVG assets; **docs:test PASS** is 9 tests / 17 assertions. The nine original missing-path errors are resolved. Tracked-file hashes confirm frontend application source, validation scripts, manifests/locks and backend implementation state are unchanged; only Markdown and the Java documentation badge changed. Git refs/index remain unchanged. No source was restored, staged or committed.

| Committed repository item at bf3dee2 | Evidence / limitation |
|---|---|
| frontend/bun.lock | PRESENT, verified in HEAD tree/blob; current Bun lockfile is committed |
| frontend/.env.example | PRESENT; only TMDB_API_KEY with empty value. Values were not printed; real local environment files were not inspected. |
| TMDB credit logo | PRESENT under frontend/public/credits, with existing notices; not general artwork-rights clearance |
| Four curated movie images | ABSENT from committed public assets despite metadata references; local ignored copies do not establish reproducibility or rights |
| Missing-artwork / GPU fallback source | PRESENT: GlassPanels keeps artwork mix at zero on failed load, HeroFallback plus hero-scene.css supplies a static background, onboarding Poster and app MovieCard render placeholders on image failure |
| Fallback browser behavior / permitted artwork | Runtime appearance not retested; no permission-cleared curated image set established. Resolve assets/rights or accept the fallback experience explicitly before publication. |

Samriddha Dey is included from incoming commit 2f0eb86. Original ATLAS, PRISM, Cinema DNA and AURA evidence is preserved with its original scope. Backend contracts/runtime acceptance, licensing, main-removal rationale and independent browser/device verification remain open.

## Evidence required for future implementation completion

For a frontend code milestone, record actual commands/results for `bun run typecheck`, `bun run build` and focused assertions against repository source. `bun run test` discovers the current suite in frontend/tests, now eleven files. Scope previous results by milestone/version; a scratch proposal passing tests does not prove that applied source passed.

For visual/interaction work, separately record browser, viewport, motion-preference, keyboard/focus, error/loading, overflow and tall/mobile-keyboard checks and any available captures. A build or CSS keyframe is insufficient. For live authentication/domain work, add server-side identity/authorization, recovery, real QR approval and authoritative transition tests. Track licensing independently.
