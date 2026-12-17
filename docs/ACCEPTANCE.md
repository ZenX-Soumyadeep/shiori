# Acceptance and evidence

## Member email identity (2026-12-17)

On the unmodified 3dbfc84 backend with disposable PostgreSQL 17.12, mixed-case, uppercase, and uppercase-domain duplicates returned 409 and left one member and one terms record. Concurrent case variants returned one 201 and one 409. A login with different casing returned 204. Gmail plus, dot, and combined variants instead all returned 201, leaving four members and four terms records.

With V8, the same Gmail probes returned 409 and preserved the initial account. Separate HTTP and database race probes verified uniqueness. A real V7-to-V8 upgrade with two existing colliding Gmail accounts retained their contact addresses, hashes, status, onboarding and independent exact-address logins, and refused a new alias. Registration limits grouped Gmail aliases while existing login throttles remained address-scoped. The full isolated suite passed 96 tests with zero failures or skips, including the admin, session, CSRF and Turnstile regressions. Production behavior, active build, Flyway history and existing collision counts remain unverified.
## R04 combined release candidate (2026-12-17)

The local release candidate combines the verified cinematic frontend and onboarding fix. Its frontend and backend trees match their respective checkpoints, including auth and administrator code, Worker forwarding, and migrations V1–V7. Only the changelog and this acceptance record needed manual conflict resolution.

Fresh verification passed **87 backend tests** with no skips on disposable PostgreSQL **17.12**, **304 frontend tests**, typecheck, production-mode build, backend packaging and the documentation checks. In isolated Chromium 159 and Firefox 162, both member sessions completed registration, login, draft save and refresh, completion, late-draft retry, Home refresh and logout. Both member sessions were denied administrator access. The late retry returned the saved completed snapshot, which was independently confirmed in PostgreSQL.

The browser environment used a local adapter for the Worker's private backend binding, official Turnstile test credentials, test terms and a catalogue fixture. The production edge, live catalogue, production keys and physical-device frame pacing remain unverified. The local test frontend and its history contain uncleared artwork and remain private.

## R02 targeted release remediation

The isolated candidate restores the official backend boundary at checkpoint `330126a`. The package lock and built frontend were checked separately from backend source. The browser test uses disposable PostgreSQL, a catalogue fixture and Cloudflare's test credentials. A local pass does not verify the production Worker, live catalogue, or production Turnstile policy.

The full Bun suite passed 304 tests. The affected account and onboarding harnesses passed together in both execution orders. The four dormant V4 theatre JPEGs are absent from the production build. The identical mark also exists in the active landing artwork and still ships there. The active auditorium, mark and fallback images still require documented redistribution permission or approved replacements.

## Onboarding write ordering (2026-12-17)

Three baseline checks reproduced a late draft, queued draft and competing completion replacing completed preferences. Before the fix, each write read the user without a lock, then unconditionally upserted preferences. The two controlled races used independent transactions and PostgreSQL `pg_blocking_pids` to confirm the wait before releasing the winner.

Both writes now lock the active member row before any preference access. The existing response shape and validation remain in use. The first committed completion wins, valid retries return the saved snapshot, and the read endpoint uses a single statement for preferences and the account flag. V1–V7 remain byte-for-byte identical.

Disposable PostgreSQL 17.12 passed all 87 backend tests, zero failures or skips, including rollback, cross-member isolation, account suspension during a lock wait, HTTP access denial and the existing authentication regressions. The R02 candidate passed all 304 frontend tests, typecheck and production build. Isolated Chromium 159 verified registration, login, saving and refreshing an incomplete draft, completion, late draft retry, refreshed Home and logout. The run used official Turnstile test credentials with Siteverify, development-only terms and a local catalogue fixture. The disposable database independently confirmed the matching completed flag, JSON document and terms version. No production access or deployment occurred.

## Production authentication release preparation (2026-12-15)

The owner reports successful local Firefox registration (201), login (204), `/api/auth/me` (200) and redirect to `/onboarding` against development Neon PostgreSQL 17.12. This is owner-supplied evidence, not independently reproduced in this release-preparation run.

Source-confirmed changes add fail-closed production terms document/version support and authenticated member preference persistence through Flyway V6. A clean `mvn -B -o -f backend/pom.xml clean test` passed 33 tests with 34 database-gated skips and zero failures; `bun test` passed 284 tests / 15,804 assertions, `bun run typecheck`, `bun run build`, `bun run docs:check` (36 documents/652 links/197 mapped sources/10 SVGs), `bun run docs:test` (9 tests/17 assertions) and `git diff --check` passed. PostgreSQL-dependent tests were not run because this execution context has no database variables and no authorized isolated database. No Neon connection or database write occurred.

The backend package is `backend/target/backend-0.0.1-SNAPSHOT.jar` (SHA-256 `a8e4acd0b2b0c57e40df60c84c8069d5a3fb9509ecfc87c04f94a7b1d32ec3c5`); its archive contains V1–V6 and the new preferences controller. The frontend production build completed. These are local artifacts, not deployed releases. V1–V5 source hashes match HEAD byte-for-byte.

Azure VM inspection is UNVERIFIED: the installed Azure CLI could not load its existing session from the read-only profile, then returned tenant security-defaults error `AADSTS530035`. No login flow was initiated. No service restart, JAR replacement, deployment or Cloudflare publication occurred. Production's supplied 403 observations may indicate an older backend, but do not prove the deployed artifact version; systemd service, JAR checksum, active profile and cookie configuration remain unknown.

Release gate: supply the approved terms version and complete legal document through operator-managed configuration, restore an authorized Azure CLI session, inspect the VM/service artifact, review V6 application and verify production browser/session cookie behavior before deployment. No production readiness is claimed.

## Turnstile and member abuse controls (2026-12-15)

Added the official explicit-render Turnstile widget to member sign-in/registration; request adapters send a one-use token and refresh the widget after each attempt. Spring Siteverify uses a fixed Cloudflare endpoint, 2s connect/4s request limits, production hostname/action checks, atomic HMAC token replay storage, generic safe errors, and no secret/token logging. Registration fixed-window buckets and progressive login failure delays are PostgreSQL-backed, HMAC-keyed, and tested on isolated PostgreSQL. The configured client IP is the Cloudflare edge header only behind the private Worker binding; direct public origin ingress remains prohibited.

Validation: final clean backend suite passed **79/79** tests, zero skips, against disposable loopback PostgreSQL **18.7** with V1–V7 applied. It includes real HTTP registration/login/session/onboarding/logout exercises using a test-only verifier and PostgreSQL rate-limit tests; Siteverify semantics were exercised against a loopback HTTP fixture, not Cloudflare's live endpoint. Frontend suite passed **284 tests / 15,804 assertions**, typecheck and production build passed. The application flow was not exercised in a real browser; the approved Interceptor runtime was unavailable. Production and shared Neon were not accessed. PostgreSQL 17.12 compatibility remains to be checked before applying V7 to the team's development database.

V1–V6 were not edited. V7 is new, additive persistence only. A fresh Spring Boot artifact was packaged at `backend/target/backend-0.0.1-SNAPSHOT.jar` (SHA-256 `9a481c5a719d2d5d489248247f3796827fb51f11e3d34dc69b29026358e8bb28`). Azure artifact/version/profile and production cookie observations remain unverified. Deployment requires the real production Turnstile secret, approved production terms, the public sitekey at frontend build time, and an operator-reviewed V7 migration. No deployment or Neon write occurred.

## Turnstile browser correction (2026-12-16 IST)

Confirmed cause: Cloudflare's official development pass fixture returns the same fixed token for every challenge. V7 correctly rejects replayed production tokens, but that behavior made a successful dummy registration consume the token reused by dummy login. `TurnstileService` now bypasses replay persistence only for the exact official always-pass token paired with the official first dummy secret while the explicit test-credentials flag is enabled; other tokens still use the normal Siteverify, hostname/action and replay checks, and production rejects dummy secrets. The member form now keeps its widget mounted through input edits, keeps password fields until an authoritative success, and resets/clears the one-use token only after the protected request settles. Turnstile follows terms immediately before registration submit and login options immediately before login submit; full-width name/email and equal password columns are explicit.

Chromium 159 actual browser evidence on 2026-12-16 used the official dummy sitekey/secret, development terms fixture and disposable local PostgreSQL 18.7 only: registration reached `POST /api/auth/register` **201** after terms/CSRF **200**; immediate email/password login reached **204**, then `/api/auth/me` **200** and `/onboarding`. A fresh unauthenticated `/api/auth/me` **401** preceded login as expected. The rendered 1440px registration screenshot showed full-width name/email, equal-width password fields, a dark successful widget after the fields, and no horizontal overflow; screenshots/measurements at 768px and 360px also showed no horizontal overflow. This is not Firefox or production-key evidence. An additional Chromium attempt did not complete: the test fixture widget did not return a verified token consistently, and the onboarding progression automation stopped before draft persistence/completion/dashboard/logout. Therefore those downstream browser flows, wrong-password retry retention, expired/rejected widget behavior, duplicate submission, white-flash behavior, and the reported Firefox Permissions Policy/storage/postMessage warnings remain **UNVERIFIED**. No Firefox test, production database access or deployment occurred.

Regression evidence after the correction: frontend **285 tests passed** (15,814 assertions), `bun run typecheck` and `bun run build` passed; backend **80 tests passed**, 0 failures and 0 skips, including the repeated official-dummy exception and rejection of non-dummy tokens under that fixture. The production token single-use rule and fail-closed behavior were not relaxed. Cloudflare's [testing guide](https://developers.cloudflare.com/turnstile/troubleshooting/testing/) documents the fixed dummy-token behavior.

## Backend editor diagnostics (2026-12-11)

The owner supplied 25 warning diagnostics covering five backend files. The unused
`List` import was reported by two editor providers. Five package-private Spring
bean factories were flagged as unused, four null-flow warnings concerned
`current`/`login`, one mapper row-number parameter was unused, eight custom
properties lacked metadata, four Spring property names were deprecated, and one
test import was unused.

Removed both unused imports, made Spring bean factory entry points public, added
explicit null guards while retaining generic credential failures, and used an
unnamed Java 25 lambda parameter for the unused row index. Added manually authored
`META-INF/spring-configuration-metadata.json` for the eight custom properties with
no secret defaults or new dependencies. Updated the profile to the forwarded-header
and error-property replacements confirmed in the installed Spring Boot 4.2.0
metadata. Member contracts, SQL/migrations, frontend source and dependency manifests
were preserved.

| Check | Actual evidence / limitation |
|---|---|
| Before correction | Fresh `mvn -B -o clean verify` compiled 27 main/four test sources; seven tests passed and 24 explicitly gated database tests skipped. The supplied diagnostics were editor warnings, not compiler failures. |
| Regression reproduction | Three new configuration tests failed before the configuration changes: forwarded-header strategy was not bound to the current property, current error settings were unbound, and custom metadata was absent. All three passed after correction. |
| Complete backend verification | `mvn -B -o clean verify` with explicit disposable-loopback JDBC/acknowledgement properties PASS: 34 tests, zero failures/errors/skips. Java 25.0.5.1, Maven 3.9.11, Bun 1.4.5 and a new PostgreSQL 17 container were used. Includes the actual TypeScript adapter → Spring HTTP → database probe and the existing account/MFA/session/authorization/concurrency regressions. |
| Packaged resources | Application JAR contains the eight-property configuration metadata and exactly V1 users, V2 onboarding and V3 admin security migrations. |
| Follow-up QR catch hint | Replaced the QR helper's broad `Exception` catch with explicit ZXing `WriterException` and `RuntimeException` handling, preserving the generic message without exposing encoder/authenticator details. A fresh disposable-PostgreSQL `mvn -B -o clean verify` passed all 34 tests with zero failures/errors/skips, including QR decoding and the real TypeScript HTTP probe. |
| Documentation | Validation on a tracked-files-only snapshot reports the same nine pre-existing issues: 34 documents, 560 local links, 165 important sources and 10 SVG assets. The new metadata and test are mapped. `git diff --check` passed; no validator change was made. |
| Cleanup / limits | The task's disposable container was stopped and its automatic removal verified. No shared database, account, deployment or Git write was performed. Maven/Mockito still emit existing JVM deprecation/dynamic-agent warnings. The live editor Problems counter was not directly inspected; an editor refresh may be needed to replace cached diagnostics. |

This adds fresh isolated backend evidence without replacing earlier records or
claiming production deployment or complete browser acceptance.

## Frontend build baseline (2026-12-11)

Fresh checks in the current `78eef02` checkout restored the incomplete local
frontend dependency installation with Bun 1.4.5 and
`bun install --frozen-lockfile`. The toolchain used Bun 1.4.5 and Node 24.22.2. The
frontend manifest, Bun lockfile and application/backend source were preserved.
This records the existing frontend build; it does not complete member integration
or the remaining application modules.

| Check | Actual evidence / limitation |
|---|---|
| TypeScript | `bun --no-env-file run typecheck` PASS; no diagnostics. |
| Frontend tests | `bun --no-env-file run test` PASS: 225 tests across 20 files, 7,373 assertions, zero failures. The separately Java-invoked HTTP probe was not run. |
| Production build | `bun --no-env-file run build` PASS: Vite 7.3.8 transformed 261 modules and generated `frontend/dist/`. React Router's ignored `use client` directive is a nonfatal bundler warning. |
| Documentation fixtures | `bun --no-env-file run docs:test` PASS: 9 tests, 17 assertions. |
| Documentation validation | `bun --no-env-file run docs:check` on a tracked-files-only snapshot reports the same nine existing missing-path/anchor/source-map issues: 34 documents, 556 local links, 164 important sources and 10 SVG assets. Private ignored Markdown was excluded from this check. No validator change or unrelated documentation repair was made. |
| Chromium smoke check | Built landing renders with its unavailable-artwork fallback. At 1440×900 and 390×844, direct `/login` opens the native dialog with its password field, stays within the viewport and has no document horizontal overflow. `/app/home` redirects to `/login` without a configured member session; production `/dev/app/home` renders Not Found. No uncaught JavaScript errors occurred during these route checks. |
| Browser limitations | The browser requested an absent favicon and received HTTP 404. Production catalogue/member adapters remain unconfigured. No real authentication, backend/database request, graphics parity, animation smoothness, full keyboard/screen-reader flow or alternate-engine/device acceptance was established. |

Automatic Bun environment-file loading was disabled for verification scripts;
the tests use isolated fixtures. The local preview is not a deployment. Generated
dependencies/build output are not source changes, and no Git write or backend
operation was performed.

## Flyway duplicate-version correction (2026-12-11)

The supplied Render log reports two V2 migrations in the packaged application.
The administrator migration is now `V3__SentinelRealm.sql`; byte comparison confirms its SQL is
unchanged, and Git comparison confirms V1 and onboarding V2 are unchanged.
The offline classpath migration-version test reproduced the duplicate before the
rename and passed afterward. `mvn clean verify` passed (7 tests passed, 24
explicit PostgreSQL tests skipped); the packaged JAR contains only V1, V2 and V3.

An additional disposable, loopback-only PostgreSQL 17 integration run applied all
three migrations successfully (Flyway history versions 1, 2 and 3 each successful).
Of 31 tests, 30 passed and one errored because its TypeScript-adapter subprocess
requires the unavailable Bun executable. This is not a full integration-suite pass.
Neon, shared account data and production deployment were not accessed or verified.

The documentation validator was invoked with Node because Bun is unavailable:
32 documents, 481 links, 164 sources and 10 SVGs; it reports nine existing missing
links/anchors and source-map entries outside this correction. No validator change
or unrelated documentation repair was made. `git diff --check` passed.

## Admin security implementation

Evidence collected 2026-12-11 IST. [admin security operating/security handover](ADMIN-SECURITY.md) owns the exact contracts, source inventory, configuration/provisioning/recovery procedures and threat model. This is an approved full-stack security milestone, not reopening landing/frontend updates visual design.

| Check | Actual evidence / limitation |
|---|---|
| Frontend | JavaScript source restored after a caught formatter-output incident; typecheck, 225 tests / 7,373 assertions / zero failures, and production build PASS. Includes existing 207 tests unchanged plus dedicated transport/current-component security fixtures. |
| Backend | Java25 / Boot4.2 / Security7.2; clean compile PASS. Complete explicitly isolated suite: 29 tests, zero failures/errors/skips, including RFC vectors, AES-GCM, IDs/collisions, PostgreSQL races, role/CSRF/idle/absolute/session/recovery/final-admin and independent password/MFA-recency guards. |
| Actual integration | Real TypeScript adapter → actual Spring HTTP server → disposable PostgreSQL enrollment/password/MFA/session/logout PASS. Positive MockMvc XOR-CSRF/cookie rotation and member-realm denial PASS. No fake production adapter/session. |
| Persistence/migration | PostgreSQL18.7 disposable loopback only: V1+V2 apply/validate and C-collation case/unique/constraint checks PASS. Historical V1 unchanged. No shared Neon/private record access, migration or account provisioning. Generated fixture identities are test-only. |
| QR/password cost | Local QR matrix decodes to the standard authenticator URI. Final configured cost12 probe: enrollment301.2ms/login235.8ms means over3samples, including local DB/QR. Production sizing/real authenticator scan unverified. |
| Independent review | Passive polling previously refreshed idle; cross-identity UI retained secrets. Both corrected/re-probed with regressions. No remaining concrete hole found in the focused review; not a comprehensive production security clearance. |
| Preservation | Final 159-path non-secret baseline has no missing files; existing modifications limited to five authorized frontend integration/style/config files, frontend README, backend POM and backend README. Member source/security/V1, poster gallery/landing navigation/member app/Movie Preferences and dependencies/locks otherwise match. |
| Browser / production | UNVERIFIED: Interceptor preflight exits2, executable absent. No rendered screenshot/scroll/keyboard/autofill/mobile/engine evidence or production TLS/proxy/key-custody/audit-policy acceptance. |
| Documentation / cleanup | docs:check PASS: 33 documents / 521 links / 161 sources / 8 SVGs. docs:test PASS: 9 tests / 17 assertions; git diff --check PASS. Validator unchanged; backend example placeholder-only; production preview isolation probe PASS. Final clean compile copies the upstream ZXing Apache-2.0 text into application resources. Disposable test container stopped and removal verified; branch/HEAD/index unchanged. No Git write/deployment. |

Source and isolated functional authentication are implemented. Shared deployment configuration, migration/provisioning approval, staff identity review and final visual acceptance remain separate; no production-ready claim.

## Frontend update R03: authentication motion and poster gallery captions

Evidence collected 2026-12-11 IST; [focused report](AUTH-CAPTION-UPDATES.md) owns root causes, motion, changed files, performance and reproduction protocol. Both annotated owner screenshots were found as PNG equivalents and viewed; no new browser screenshot is claimed.

| Check | Evidence / limitation |
|---|---|
| Source corrections | Compact matte forms, progressive email/phone region disclosure, one existing dialog scroll owner, bounded size motion and wrapped non-scrolling caption previews with measured Read more. Validation/session/QR boundaries unchanged. |
| Automated | TypeScript/build PASS; 207 frontend tests / 7,303 assertions / zero failures across 18 files. Resize/disclosure/runtime-motion-hook, long metadata and early Read more preserving tilt regressions pass. Geometry doubles do not prove browser dimensions. |
| Independent review | Early expansion cancelled focus readiness; dedicated typing timers and replay/regression now pass. Wrapped-title access uses actual width/height. No remaining concrete source defect found in focused review. |
| Preservation | 177-path non-secret baseline: 7 existing source files and 2 tests changed, no missing files; landing navigation/gallery physics, auth contracts/validation/QR, member app/Movie Preferences/backend/dependencies unchanged. No Git writes. |
| Browser / final visual acceptance | UNVERIFIED at all six sizes. Interceptor missing; permitted CUA fallback reports browser host unavailable. No fresh scroll measurements, before/after captures, native-keyboard/select/zoom or frame-time proof. Owner final visual acceptance pending. |
| Documentation | docs:check PASS: 31 docs / 470 links / 142 sources / 8 SVGs. docs:test PASS: 9 tests / 17 assertions; git diff --check PASS. Validator unchanged. |

This supersedes only R01/R02 auth sizing/motion and focused-caption presentation. Historical evidence and backend/licensing/device gaps remain separate.

## Frontend update R02: poster gallery and landing navigation

The owner-supplied poster gallery ZIP/source and subsequently pasted full landing navigation source were read before adaptation. Both exact component listings identify MIT; attribution/permission notices ship with the build. The new public gallery/navigation replace R01's provisional spiral/plain section links, while earlier auth/onboarding/application evidence remains historical and preserved.

| Check | Evidence / limitation |
|---|---|
| Source/physics | Supplied desktop constants, poster gallery arc/focus/typewriter and landing navigation SDF/springs/optics adopted; responsive/pooling/time/lifecycle/semantic adaptations are recorded in [R02](POSTER-GALLERY-NAVIGATION.md). |
| Automated | Fresh frontend typecheck/tests/build pass; 200 tests / 7,237 assertions / zero failures. New DOM/clock/GL/hook fixtures do not establish browser behavior. |
| Documentation / build isolation | Root docs:check passes 30 docs / 447 links / 139 sources / 8 SVGs; docs:test passes 9 tests / 17 assertions. DEV baseline/legacy graphics/proxy/credential-name/audio markers absent from compiled JS; attribution notice ships. |
| Review corrections | Keyed cell ownership plus keyboard stabilization prevent focused-label recycling; focus perspective is scoped to the gallery. Runtime suspension/cleanup and StrictMode/context-loss fixtures pass. |
| Preservation | 176-path pre-revision fingerprint comparison reports no missing files or protected changes. Authentication/Movie Preferences/member app/backend/dependencies match; no Git write, deployment or admin security implementation. |
| Browser / exact fidelity | UNVERIFIED: missing Interceptor, no screenshots, frame-timing captures, browser-engine or requested six-size acceptance. CSS detection is not refraction proof. |
| Publication | MIT-listed source notices retained; TMDB/artwork rights, older reference provenance and production integration remain separate obligations. No production-readiness claim. |

Evidence snapshot: 2026-12-08. This document separates implementation facts, approved intent, reported acceptance and unverified behavior. It does not repeat the earlier 81-requirement audit.

## Frontend presentation update evidence (2026-12-10)

The owner-approved authentication V3 matte refactor supersedes V2 decorative optics; earlier acceptance/discrepancies below remain historical. Current source has darker splash panels, primary lazy helical gallery/static fallbacks, retained glass alternative, DEV-only dither and content-driven matte auth. See [frontend updates](FRONTEND-UPDATES.md) for reference inspection, measured bundles and limitations.

| Evidence | Status / scope |
|---|---|
| TypeScript / tests / build | PASS: fresh `bun run typecheck`, `bun run test` (172 tests, 6,062 assertions, zero failures), `bun run build` |
| Existing catalogue transport | PASS: development popular catalogue returns HTTP 200, 20 results and poster paths. No browser or artwork-rights claim. |
| Regression/source checks | Independent review found and corrected glass observer mount, DEV auth reopen/password fallback and canvas-readiness issues. Current-source handler tests cover glass mount, reopening, QR fallback and interrupted transitions; no browser pass inferred. |
| Backend / contracts / dependencies | Preserved: integration checkout contains owner-merged backend source; no backend implementation, auth service/types/validation, production QR authority, catalogue transport or dependency changes. |
| Production isolation / performance | DEV laboratory/route/dither controls and proxy/credential variable names absent from compiled JS. Entry chunk 610.15 → 265.31 kB; all-JS totals 1,634.68 → 1,639.42 kB raw. member app static import closure excludes landing/Three/R3F. Existing large graphics chunk warning remains; GPU/device timing unverified. |
| Browser acceptance | DEFERRED-VERIFY: Interceptor executable absent, preflight exit 2. No captures at requested six sizes; visual quality, focus/zoom/keyboard/virtual-keyboard/dropdown/QR-motion/GPU acceptance remains unverified. |
| Licensing / real authentication | Pending independently of source checks; no production session or new licence clearance claimed. |

No commits, deployment, backend restoration or database operation was performed. Documentation checks pass: 29 documents, 411 local links, 123 important-source entries and 8 SVGs; validator tests pass 9 tests/17 assertions. These counts describe this final documentation inventory, not historical snapshots below.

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
| authentication manual acceptance | Reported PASS, all 12 final manual checks | Development Workflow V2 reports animations, validation, QR interfaces, administrator portal, accessibility, responsiveness and final build. Exact 12-item checklist, capture set and accepted source revision were not supplied with this report; do not fabricate them. |
| Current authentication source parity | Discrepancy; reconciliation pending | Concrete checkout markers below differ from the approved correction direction. Reported acceptance is retained, not recast as fresh verification of this checkout. |
| Operational authentication at 2026-12-08 bootstrap | Historical pending snapshot; superseded by the member integration described below | Adapter absence and the separate-branch observation applied only to that dated checkout. The current local integration branch configures the Spring adapter before render; browser authentication must still be verified independently. |
| Browser behavior | Reported manual acceptance retained; independent current-checkout verification UNVERIFIED | No new motion, focus, screen-reader, mobile-keyboard or cross-browser evidence gathered for this docs task. |
| Component licensing | Pending / UNVERIFIED | repository handover adds the previously missing [notices record](../frontend/THIRD_PARTY_NOTICES.md); it does not verify AuthGlass's asserted MIT adaptation or provide missing original licence evidence. |
| Production readiness | Pending / UNVERIFIED | No production service, deployment, security, load or full device verification in this milestone. |

## Focused checkout discrepancies

These findings came from limited source checks during the documentation bootstrap, not a reopened full audit. That task changed no authentication code; Movie Preferences subsequently changes only the member destination selection, not authentication's forms or optics.

| Approved direction | Source found on 2026-12-08 |
|---|---|
| Approximately 600–700ms mode transition | [AuthDialog.tsx](../frontend/src/features/auth/AuthDialog.tsx) uses 1020ms completion; [auth.css](../frontend/src/styles/auth.css) uses 1020ms fragment/flare/ripple animations |
| Remember me preference | [AuthForm.tsx](../frontend/src/features/auth/AuthForm.tsx) shows identifier copy instead; [auth.types.ts](../frontend/src/features/auth/auth.types.ts) has no persistence-preference field |
| Distinct awaiting phone approval | QrStatus currently has waiting/scanned/confirmed/expired only; see [API-CONTRACTS](API-CONTRACTS.md) |
| Admin dashboard administrator heading | AuthDialog currently says Administrator access. |

Locate the accepted authentication version or authorize a focused source reconciliation before asserting parity. A documentation task or Movie Preferences implementation is not permission to apply an older correction bundle or redesign authentication.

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

## Movie Preferences: Milestone 03 evidence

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
| Production isolation / credential protection | Eleven focused boundary checks pass, including admin security absence from generated client assets, absence of dev route/proxy/preview storage in production, empty env example and ignored local-env pattern. No real key was printed or embedded. |
| Existing work preservation | A 27-file baseline detects no unexpected authentication, landing or backend changes. Reconstruction confirms auth service changes only approved member destinations and GlassPanels only extracts the existing pixel bucket sampler; optical conversion/shaders remain unchanged. |
| Pointer/hover/selection/tour/progress/reveal/completion animation | Implemented in CSS/SVG/React; rendered motion and interaction quality remain UNVERIFIED. No new Three.js scene or runtime/animation dependency. |
| Mobile, keyboard, reduced motion and overflow | Responsive, semantic, focus and motion alternatives implemented; actual browser/device/screen-reader behavior UNVERIFIED because Interceptor preflight reports no executable. |
| Live genres/search/provider data | PASS at the API transport boundary on 2026-12-08 after the locally configured token was corrected and Vite restarted: genre list HTTP 200/19 records, Arrival search HTTP 200/20 records, India provider list HTTP 200/90 records; all expected response arrays present. No token value was inspected or printed. Browser search interaction, poster rendering and other upstream operations are not verified by these three probes. |
| TMDB attribution | Required notice and official unmodified logo are included in Credits; logo was downloaded from the official attribution page and viewed as a rasterized asset. Intended-use licensing/artwork obligations and existing authentication component licensing remain separate pending items. |

Source/file groups changed: `src/features/onboarding/`, `src/pages/onboarding/`, `src/services/movieCatalog/`, `src/utils/artworkColor.ts`, `src/styles/onboarding.css`, `dev/tmdbProxy.ts`, `vite.config.ts`, `.env.example`, `tests/`, App routing, the two scoped existing source changes above, package/lock/typecheck configuration and the owning project docs/ISA. No backend source or Git operation was involved. Run from `frontend/`: `bun run test`, `bun run typecheck`, `bun run build`. Preview path: `/dev/onboarding` on the development Vite origin, not a deployed public URL.

Before production, agree and connect AuthAdapter, OnboardingPreferenceAdapter and the Spring Boot-backed MovieCatalogAdapter; verify ownership, persistence, monotonic completion, retries/unknown write outcomes, real identity transitions and host SPA rewrites. At the Movie Preferences milestone `/app/home` was a guarded handoff; member app subsequently replaces that notice within its approved scope.

## Member app shell and Home: milestone evidence

See [the focused handover](MEMBER-AREA.md) for implementation inventory, automated probes, independently reproduced reliability corrections, live catalogue transport evidence and browser/performance limitations. Browser acceptance is deferred: Interceptor preflight exits 2 because its executable is not on PATH. No source/static/unit-test result is described as optical, keyboard, motion or device acceptance. Backend integration, licensing and production readiness remain separate.

## Repository documentation milestone

repository handover follows the owner-selected written visual specification. The [handover](REPOSITORY-HANDOVER.md) records current read-only inspection, one unused-export cleanup, preservation of the dirty tree/backend and the independent documentation/standalone-SVG review. Fresh frontend typecheck/build pass; all 157 frontend tests and 9 documentation-validator fixtures pass. Documentation validation checks 22 documents, 367 relative links, 99 important source/tool paths and 8 owned SVGs in the recorded run.

The owner reported member app visual checking in the repository handover request; this is **reported acceptance**, not independent browser/device/security/production proof. Movie Preferences's earlier pending browser checks remain pending. repository handover's standalone assets were rendered/viewed; actual GitHub/browser rendering is UNVERIFIED because the Interceptor preflight reports no executable. Reference-component/poster rights and production services remain separate blockers. Concurrent root Neon work is preserved under explicit owner instruction and is not an repository handover implementation or integration claim.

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

Samriddha Dey is included from incoming commit 2f0eb86. Original repository handover, authentication, Movie Preferences and member app evidence is preserved with its original scope. Backend contracts/runtime acceptance, licensing, main-removal rationale and independent browser/device verification remain open.

## Evidence required for future implementation completion

For a frontend code milestone, record actual commands/results for `bun run typecheck`, `bun run build` and focused assertions against repository source. `bun run test` discovers the current suite in frontend/tests, now eleven files. Scope previous results by milestone/version; a scratch proposal passing tests does not prove that applied source passed.

For visual/interaction work, separately record browser, viewport, motion-preference, keyboard/focus, error/loading, overflow and tall/mobile-keyboard checks and any available captures. A build or CSS keyframe is insufficient. For live authentication/domain work, add server-side identity/authorization, recovery, real QR approval and authoritative transition tests. Track licensing independently.

## Plain naming and administrator dashboard (2026-12-13 IST)

Source and documentation use ordinary names for current folders, components, routes, CSS selectors, Java packages and test files. The former project labels are listed in [Naming](NAMING.md). The Super Admin dashboard is under `frontend/src/features/admin/`; it has overview, administrator invitation, security and audit sections, with activity counts drawn from server audit events. The backend does not list existing administrator accounts, and the UI reports that gap instead of inventing rows or analytics.

The existing Super Admin/Moderator sign-in choices and forms were left unchanged. The dashboard uses the SHIORI dark, gray, amber and cyan colors. Historical migration/table identifiers, legacy configuration aliases and the saved development preference key remain unchanged for compatibility; no database schema was renamed.

Checks for this naming cleanup: `bun run docs:check` PASS (36 documents, 634 local links, 169 inventoried sources, 10 SVG assets); `bun run typecheck` PASS; `bun run build` PASS (Vite 7.3.8, 264 modules). The build reports React Router's existing ignored `use client` directive as a nonfatal bundler warning. No test suite was run. Browser appearance, responsive layout, motion and keyboard behavior remain UNVERIFIED until checked in the running application.

## Feature terminology standardization (2026-12-14 IST)

Updated current frontend labels and active product/engineering documentation to the approved vocabulary in [Naming](NAMING.md). Source checks found no former feature names in rendered frontend copy; two remaining test matches intentionally assert that old labels do not render. Other retained matches are the mapping itself, compatibility identifiers, exact third-party attribution and dated milestone evidence. Component names, filenames, selectors, routes, API contracts, storage keys, packages and schema were preserved by this terminology pass. No visual design, authentication/security behavior or product rules were changed. Browser appearance and interaction acceptance remain UNVERIFIED.

| Check | Actual result / limitation |
|---|---|
| `bun --no-env-file run typecheck` in `frontend/` | PASS; no TypeScript diagnostics. |
| `bun --no-env-file run test` in `frontend/` | FAIL: 192 pass, 25 fail and one module error across 20 files / 6,214 assertions. Failures outside the terminology edits: 24 attempts to assign read-only `globalThis` properties, one `AdminDashboard is not defined` in a lifecycle harness, and one stale `navigation` import. The changed terminology assertions for navigation/utility names, Cinema Arena names, User Preferences and Administrator Authentication passed. No test was weakened or unrelated functionality changed. |
| `bun --no-env-file run build` in `frontend/` | PASS; Vite 7.3.8 built 264 modules. React Router's ignored `use client` directive remains a nonfatal warning. |
| `bun --no-env-file run docs:check` at repository root | PASS: 36 documents, 638 local links, 169 inventoried sources and 10 SVG assets. |
| `bun --no-env-file run docs:test` at repository root | PASS: 9 tests, 17 assertions. |
| `git diff --check` | PASS. No staging, commit, push, merge or branch change was performed. |

## Frontend/admin merge integration (2026-12-14 IST)

This merge joins the existing member auth backend to the frontend/Admin naming update. Member registration, login, server session, CSRF, logout, terms behavior and V1–V5 remain unchanged. The administrator interface now has one `frontend/src/features/admin/` implementation; member QR login remains retired while administrator TOTP enrollment QR remains. Login returns 204, and test/profile configuration uses the current `shiori.admin.*` property names.

| Check | Evidence / limitation |
|---|---|
| Backend regression | `mvn -B -o -f backend/pom.xml clean test` with explicitly named disposable loopback PostgreSQL databases: 61 tests, 0 failures, 0 errors, 0 skips. PostgreSQL 18.7 was used; Neon was not accessed. |
| Frontend regression | In `frontend/`, `bun run typecheck`, `bun test`, and `bun run build` pass; 283 tests / 15,795 assertions. Vite reports the existing ignored React Router `use client` directive as a nonfatal warning. |
| Documentation | Root `bun run docs:check` passes (36 documents, 644 local links, 190 important sources, 10 SVGs); `bun run docs:test` passes (9 tests / 17 assertions). |
| Migration integrity | SHA-256 for V1–V5 exactly matches commit `1b3ae53`; no migration changes were made. |
| Browser integration | UNVERIFIED: browser access host returned unavailable. Local backend and Vite started, but no browser session could be opened. Automated real-HTTP persistence/session tests passed; they are not browser evidence. |
| Runtime scope | Both local servers use the isolated loopback PostgreSQL test database and development terms fixture. No Neon or production service was accessed. Development preview route source is guarded by `import.meta.env.DEV`; production bundle check remains source/build evidence, not a browser route attempt. |

The historical browser 403 is not declared fixed. Manual browser verification, with the local backend and Vite running, is: open `http://127.0.0.1:5173/register`; use a disposable name/email/password, accept the clearly labelled development terms fixture and submit; then open `/login`, sign in with the same credentials and verify the browser reaches `/onboarding` and `/api/auth/me` reports that account's real ID with `onboardingComplete:false`. Independently open `/dev/onboarding`, `/dev/app/home`, `/dev/app/discover` and `/dev/preview` to check the development-only previews. Logout is covered by the isolated real-HTTP integration test; the authenticated dashboard journey still requires a persisted account with onboarding complete, which this merge does not implement. After testing, stop the local Spring/Vite/PostgreSQL processes; no shared database is involved.
## Local Admin Dashboard preview (2026-12-14 IST)

The development-only route `/dev/admin-dashboard` renders the existing Super Admin dashboard with an explicitly labelled sample profile and local audit events. It does not create an administrator session or call `/api/admin`; invitation, reauthentication, recovery-code and logout actions are disabled. Dashboard card rearrangement remains in component state and is not written to the account layout key. The route is omitted from production routing. The protected `/admin/dashboard` behavior is unchanged. The later authentication update changes the shared login presentation while retaining the separate administrator role, ID and MFA flow; see the sync evidence below.

| Check | Result / limit |
|---|---|
| Frontend typecheck | PASS: `bun --no-env-file run typecheck` in `frontend/`. |
| Production build and preview isolation | PASS: `bun --no-env-file run build` in `frontend/` (Vite 7.3.8, 264 modules). The built assets contain no preview route or fixture identity. React Router's ignored `use client` directive remains a nonfatal warning. |
| Browser appearance and interactions | PASS: local Playwright inspection at 1440×1000 and 390×844; Overview, Administrators, Security and Audit log displayed. The mobile viewport had no horizontal overflow. Preview controls were disabled, and the browser recorded no `/api/admin` requests. One `/favicon.ico` request returned 404. |
| Documentation and diff | PASS: `bun --no-env-file run docs:check` (36 documents, 639 local links, 170 inventoried sources, 10 SVG assets) and `git diff --check`. No test suite was run. Browser keyboard, screen-reader and reduced-motion behavior were not separately checked. |

## V4 Theatre Entrance

### Source implementation

Implemented the supplied V4 theatre experience in `frontend/src/features/landing/theatre/` and wrapped the existing Landing Page hero in it. The original auditorium photograph and SVG mark were copied unchanged and matched to the supplied manifest; three small supplied artwork files are used only as story decoration. The existing catalogue-driven Interactive Movie Gallery remains the projected content. No sample movie catalogue, new service contract, dependency or login-card change was introduced. The standalone reference header was not substituted for SHIORI's existing public navbar.

The implementation uses the supplied image ratio, projection rectangle, desktop/tablet/reduced-motion stage heights, reveal window, camera scale/shift, parallax, dust count and six story bands. The scroll controller batches native scroll/resize work into one animation frame, suspends interaction until the projection is complete and visible, and cleans up on lifecycle changes. Reduced motion, Skip Intro and failed-image fallback paths were exercised.

### Browser evidence

On 2026-12-14, compared the supplied standalone reference and the running SHIORI application in Chromium at all 36 combinations of six entrance positions (0%, 25%, 50%, 75%, 90%, 100%) and six viewports (1920×1080; 1440×900; 1280×720; 768×1024; 390×844; 320×568). Room, projection, reveal and hero bounds matched the reference at every sampled point (maximum measured rectangle difference 0.0px at 0.1px rounding); computed reveal clipping matched exactly. Neither page overflowed horizontally at any viewport. At mobile portrait ratios the room uses the specified portrait framing/letterbox behavior.

Further browser checks at that V4 checkpoint: native wheel forward and reverse, native touch scrolling at 390×844, PageDown/PageUp, resize, Skip Intro, reduced-motion snap behavior, failed room/story image fallback, six changing story bands, and mobile navbar open/close. User Authentication at `/login` and Administrator Authentication at `/admin/login` opened and closed; their sign-in forms were not modified at that checkpoint. The later full authentication update changes shared login styling. Public navigation still reached the existing feature section. A forward/reverse motion recording and screenshots are saved under the ignored local `.playwright-mcp/` folder and are not project assets or Git changes.

Expected application/reference differences: SHIORI retains its existing Liquid Glass public navbar, Poppins typography, existing hero copy and real Interactive Movie Gallery rather than the standalone reference's demo header/type/sample cards. During this run the local development catalogue proxy returned HTTP 503 (`/__dev/catalog/movie/popular`), so real poster artwork was unavailable and the existing gallery displayed its own unavailable state. No supplied demo artwork was used as a substitute. The reference's entrance camera/projection/story composition was compared; live movie artwork composition could not be compared during the 503.

| Check | Result / limitation |
|---|---|
| `bun run typecheck` in `frontend/` | PASS; run as the first stage of the production build. |
| `bun run build` in `frontend/` | PASS; Vite 7.3.8 built 267 modules. React Router's existing ignored `use client` directive remains a nonfatal bundler warning. |
| Theatre focused tests | PASS: 9 tests, 47 assertions across `theatre.model.test.ts` and `theatre.lifecycle.test.ts`. |
| Full `bun run test` in `frontend/` | FAIL: 201 pass, 25 fail, one suite error across 226 tests / 6,261 assertions. Failures are outside the theatre tests, in existing preview/admin lifecycle and member gesture/account tests; the output includes readonly `globalThis.window` setup errors in Bun. Every theatre test passed. |
| Browser visual and interaction checks | PASS for the stated local Chromium viewports/positions and behaviors. Physical device, other browser engines, screen-reader output, and production catalogue delivery remain UNVERIFIED. |
| Catalogue artwork | UNAVAILABLE in this run: local Vite catalogue request returned HTTP 503. Existing error handling appeared; catalogue service configuration was not changed. |
| `bun run docs:check` at repository root | PASS: 36 documents, 657 local links, 177 inventoried sources and 10 SVG assets. |
| `git diff --check` | PASS. No Git write operation was performed. |

## Director’s Cut Landing Page

Evidence collected 2026-12-15 IST.

This landing evidence predates the full authentication sync below; current login presentation is recorded separately.

### Source implementation

At this landing milestone, the production Landing Page rendered the owner-supplied HTML experience as React components in `frontend/src/features/landing/cinema/`. The existing amber IntroLoader still ran first. The auditorium and SHIORI emblem remained fixed supplied assets; the nine supplied film stills remained illustrative fallback material. That landing change did not alter backend source, endpoints, credentials, the Admin Dashboard, or administrator login forms. `/dev/landing-final` is a development-only route to repeat the intro while reviewing the same Landing Page.

The existing `MovieCatalogAdapter.popular()` service feeds the rolling film strips, floating artwork and interior cinema backgrounds. Each movie’s ID, title, poster and backdrop remain one record. Selections are deduplicated and bounded; the landing refreshes on a five-minute window, retains at most nine recent records for up to 24 hours, decodes incoming poster/backdrop files before updating, and cross-fades while preserving current art. The scroll/projection animation remains mounted while artwork changes. Current catalogue support is movies only. The TV Series category remains with supplied illustrative scenes until the existing service supports TV; Anime is removed from this landing per the owner’s final scope. Arena example candidates remain fixed once voting/alignment starts and change only on explicit round reset.

### Browser evidence and fidelity notes

Compared the supplied standalone HTML and the app composition in Chromium. At 1440×900, theatre screen and landing-plane bounds matched at the 0%, 25%, 50%, 75% and 100% scroll positions (0.0px difference at 0.1px rounding). Also inspected `/dev/landing-final` at 1440×900, 780×1024 and 390×844: the existing intro appeared first, the theatre reached its entered state, local assets loaded, and document width did not exceed the viewport at any sampled size. The Discover filters showed All, Movies and TV Series; Anime was absent. Selecting TV Series showed its two illustrative examples and an explicit catalogue-support status. At `/login` and `/admin/login`, the prior form fields and Super Admin/Moderator role choices remained present; neither route overflowed horizontally. The existing `/dev/admin-dashboard` preview still opened at 390×844, showed its Super Admin Overview, and made no `/api/admin` requests. Local Cinema Arena voting enabled Vote Lock only after both choices were made; the same two candidates appeared in Final Cut and vote controls became disabled after locking.

The development catalogue request returned HTTP 503 (`/__dev/catalog/movie/popular`) because live TMDB was not configured in this run. The landing displayed supplied fallback artwork and all sampled image requests loaded; live movie artwork and production catalogue delivery remain unverified. The supplied font metrics were wider than the standalone reference’s browser fallback, so the desktop hero heading uses `clamp(18px, 6.4cqw, 96px)` instead of `clamp(18px, 7.4cqw, 112px)` to retain the same three-line composition. This measured typography adjustment is the recorded visual deviation. Browser checks do not establish physical-device, alternate-engine, screen-reader or production acceptance. The complete frontend test suite was not rerun for this milestone. No screenshot files were added to the project.

| Check | Result / limit |
|---|---|
| `bun run typecheck` in `frontend/` | PASS. |
| `bun run build` in `frontend/` | PASS: Vite 7.3.8 transformed 264 modules. React Router’s ignored `use client` directive remains a nonfatal warning. |
| Focused artwork tests | PASS: `bun test tests/landingArtwork.test.ts`, 4 tests and 9 assertions. |
| Browser review | PASS for the described local Chromium routes, three viewport sizes, intro/entrance state, fallback artwork, no horizontal overflow and the local vote lock flow. Other browser/device and accessibility acceptance remains UNVERIFIED. |
| Live catalogue | UNAVAILABLE in this run: local development proxy returned HTTP 503; fallback rendering was observed. |
| `bun run docs:check` at repository root | PASS: 36 documents, 700 local links, 196 inventoried sources and 10 SVG assets. |
| `git diff --check` | PASS. No staging, commit, push, pull, merge or other Git write was performed. |

## Full authentication and local design sync (2026-12-15 IST)

Adopted the complete Zenx update from `upstream/main` at `de57222` on `feat/auth-and-landing-sync`. The branch fast-forwarded from local `main`; the existing landing/dashboard/docs work was preserved in a Git stash and reapplied. Text conflicts in `.gitignore`, this document and [Architecture](ARCHITECTURE.md) were resolved by retaining both sets of current facts and updating superseded authentication claims. `App.tsx` combined automatically. No source changes were discarded.

The synced update includes the member Spring registration/session/terms source, updated member authentication UI, frontend passkey support and related admin shared-style changes. Member QR sign-in is removed; administrator TOTP enrollment QR and separate role/ID/MFA handling remain. WebAuthn server endpoints are not present in the current contract, so member passkey entry is not operational. The production Admin Dashboard remains separate. The local Director’s Cut landing and development-only dashboard preview were retained.

| Check | Result / limitation |
|---|---|
| Frontend typecheck | PASS: `bun run typecheck` from `frontend/`. |
| Frontend production build | PASS: `bun run build`; Vite transformed 271 modules. The existing ignored React Router `use client` directive remains a nonfatal warning. |
| Documentation | PASS: root `bun run docs:check` reported 37 documents, 770 local links, 217 inventoried sources and 10 SVG assets. |
| Browser presentation | PASS at 390×844 in an isolated local browser context: `/login` showed email/password and the passkey option; `/admin/login` showed Super Admin/Moderator, Administrator ID/password, identity verification and recovery controls. Neither page exceeded the viewport width; no browser console errors were reported. |
| Authentication operations | NOT TESTED: no credentials were submitted; this check does not prove Spring runtime/database connectivity, real member sessions or WebAuthn server support. |
| Automated tests | NOT RUN for this local sync. Upstream’s earlier acceptance report is historical evidence, not a fresh run against this combined tree. |
| Screenshot/artifact scope | No screenshot or `.png` file was added to the project. Browser snapshots and logs remain in the ignored local Playwright directory. |

Browser/device/accessibility coverage beyond the stated local viewport and production acceptance remain UNVERIFIED. The full upstream auth update is source-integrated; this does not establish deployed backend behavior.

## Backend editor diagnostics (2026-12-15 IST)

Addressed the 15 supplied Java/Spring diagnostics: one CORS nullness warning, ten unknown-property hints for the member-terms and member-security settings, and four `HttpCookie` method-reference nullness warnings. Replaced the CORS `String::trim` method reference and cookie getter method references with lambdas, and added IDE metadata entries for the five custom member/security properties. Runtime values and security defaults were not changed.

| Check | Result / limitation |
|---|---|
| `mvn -B -o -f backend/pom.xml -DskipTests test-compile` | PASS: 32 main and 8 test source files compiled; tests were not executed. |
| Spring configuration metadata | PASS: JSON parsed; all five custom property names, types, descriptions and defaults are present. |
| Root `bun run docs:check` | PASS: 37 documents, 771 local links, 217 inventoried sources and 10 SVG assets. |
| `git diff --check` | PASS. |
| IDE diagnostic refresh | UNVERIFIED: the Java/Spring language server was not available to re-publish its Problems panel after these edits. |

## Public landing header update (2026-12-15 IST)

The owner clarified that the larger SHIORI text belongs in the navbar, not the theatre credit. The theatre wordmark was restored to its original size. The navbar brand is larger and has no underline; the entire navbar, including Sign in and Get started, remains hidden during the theatre entrance and appears after the detailed landing page is entered. Section links and their active-section/lens behavior are removed at all viewport sizes. The landing sections, account routes and authenticated application are outside this change.

| Check | Result / limitation |
|---|---|
| `bun run typecheck` in `frontend/` | PASS. |
| `bun run build` in `frontend/` | PASS: Vite 7.3.8 transformed 271 modules. React Router’s ignored `use client` directive remains a nonfatal warning. |
| Chromium browser layout at 1440×900 and 390×844 | PASS: the complete navbar was hidden at the theatre opening and shown after entering the detailed landing page. SHIORI branding measured 22px desktop / 18px mobile with no underline; Sign in and Get started remained available. No section links rendered and document width matched viewport. Theatre wordmark returned to the original computed sizes (52.9px desktop / 17px mobile at the opening). |
| Browser console | Existing local catalogue request returned HTTP 503 and `/favicon.ico` returned 404; the landing fallback remained visible. Neither response is related to the header change. |
| `bun run docs:check` at repository root | PASS: 37 documents, 771 local links, 217 inventoried sources and 10 SVG assets. |
| `git diff --check` | PASS. Browser screenshots remained in the ignored local Playwright output and were not added to the project. |

## Connected Cinema Glass Home

Recorded 2026-12-15 IST. The owner-supplied `SHIORI_Home_Connected_Glass_TextRoll.html` was inspected and integrated into authenticated User Home only. The existing AppShell/navigation remains intact. Home uses actual saved preferences, existing movie-catalogue services and personal movie-action reads/writes; it does not fabricate rooms, friends, planner events, activity history, library counts, scores or production AI answers. See [API Contracts](API-CONTRACTS.md#connected-user-home-boundaries) for data-dependent panels that still need contracts. The local catalogue proxy returned HTTP 503, so the real-poster reference comparison remains incomplete.

Follow-up recorded 2026-12-16 IST. Rechecked the supplied HTML's final effective size rules against the running Home and corrected the undersized first pass: desktop headline up to 106px, 17px desktop/16px phone body copy, 14px desktop controls, 25px panel corners with 28px desktop padding, full content width, and the reference's narrow mobile headline wrap and tablet grid. Chromium screenshots were compared at 1440×900 and 390×844; the 768×1024 tablet layout was also inspected. Document and body widths matched all checked viewports from 320px through 1920px. The catalogue still returned HTTP 503, so movie artwork comparison remains UNVERIFIED.

Additional quick-action check recorded 2026-12-16 IST. Hovering and keyboard-focusing the plus control both open the existing menu and start its staggered label roll; browser inspection confirmed the trigger state and both roll animations. Leaving the control removes its roll state, and the menu closes after its existing grace period. No animation package was added.

| Check | Result / limitation |
|---|---|
| `bun run typecheck` in `frontend/` | PASS. |
| `bun run test` in `frontend/` | PASS: 302 tests, 0 failures, 15,894 assertions across 30 files. Six focused Connected Home markup/motion tests cover the current menu and motion markup; the full suite also covers member first-time/returning routing and catalogue adapter behavior. |
| `bun run build` in `frontend/` | PASS: Vite 7.3.8 transformed 270 modules. React Router's ignored `use client` directive remains a nonfatal warning. |
| Chromium viewport checks | PASS after the scale correction at 1920×1080, 1440×900, 1280×720, 1024×768, 768×1024, 390×844 and 320×568. At every size, document/body width matched viewport width; no horizontal overflow. The larger headline and panel copy computed to the intended sizes. |
| Native WebGL and fallback | PASS in Chromium: WebGL rendered; `WEBGL_lose_context` switched visible rendering to the Canvas fallback; restoring the context returned to WebGL. |
| Reduced motion | PASS: with `prefers-reduced-motion: reduce`, orbit CSS animation computed to `none`; control transition duration was `0.00001s`. |
| Quick actions | PASS: pinned menu exposes five actions and makes Home content inert; Escape closes it, restores focus to the plus control and removes inert. Hovering or focusing the plus control opens the menu and rolls every label at the 35ms character stagger; item hover/focus remains supported. Moving away closes after the 220ms grace period. |
| AI Concierge preview | PASS at `/dev/app/home`: native dialog opens, scripted response is marked `DEMO RESPONSE` and explicitly says it is not a movie recommendation; Escape closes the dialog. This does not test a production AI service. |
| Reference comparison | Final HTML override sizes, the nine-character mobile headline wrap, wider content, tablet card layout, and major atmosphere/orbit/section placement were compared at desktop, phone and tablet sizes. The integrated page had no catalogue artwork because the local proxy returned 503, while the HTML reference displays illustrative posters; live TMDB artwork transitions, ambient artwork palette and image parity are therefore UNVERIFIED. |
| Scope/preservation | Source review confirms changes are limited to User Home, its tests and owning docs. Existing pre-task dirty landing-navbar and changelog/design/acceptance edits were preserved. No backend, auth, onboarding, landing, AppShell/navigation or admin implementation files were changed. |
| Artifacts and Git | Desktop app/reference screenshots are saved in ignored `.playwright-mcp` output only. No screenshot/assets were added to source. No staging, commit, push, merge, branch change or other Git write was performed. |
| `bun run docs:check` at repository root | PASS: 37 documents, 783 local links, 221 inventoried sources and 10 SVG assets. |
| `bun run docs:test` at repository root | PASS: 9 tests, 17 assertions. |
| `git diff --check` | PASS. |

Browser evidence is limited to the listed local Chromium viewport and interactions. Real catalogue artwork and production member services remain unavailable; touch hardware, screen-reader use, alternate browsers, AI connectivity and production acceptance were not tested.

## Grid Motion theatre screen

Recorded 2026-12-16 IST.

The React Bits Grid Motion tile wall now replaces the two rolling film-strip bands inside the actual theatre projection. It uses up to 24 unique movie backdrops from the existing landing catalogue adapter, decodes the incoming set before swapping visible tiles, retains the current art when a replacement fails, and uses the supplied landing fallback images. Alternating rows drift continuously and brighten around the pointer. The existing auditorium image, SHIORI credit, ambient world shader, projection light, opening curtain and scroll-to-landing sequence remain in place. The development route `/dev/landing-final` shows the same application composition and repeatable intro.

### Browser evidence

Checked the live Vite page at `http://127.0.0.1:5173/dev/landing-final` in Chromium. At 1280×720 with reduced motion disabled, the theatre projection measured 1024×392 and rendered 84 tile elements from nine local fallback images. During a 600ms interval, a row's horizontal transform changed from approximately −456px to −463px; a pointer move increased the nearest tile spotlight value to 0.365. At the midpoint of the entrance scroll range (522 of 1044px), the existing approach progress read 0.5 and the grid remained visible under the original projection fade. The supplied auditorium remained loaded. At 390×844, four rows and 84 tiles rendered, all image requests loaded, and document width remained 390px. No screenshot was added to the repository; temporary browser images remain under ignored `.playwright-mcp/`.

The development catalogue request returned HTTP 503 (`/__dev/catalog/movie/popular`), so only the existing fallback artwork was visible. Live TMDB artwork decoding/replacement was not observed in this browser run. The timing continuity across an actual live catalogue refresh is supported by the component lifecycle and source inspection; that refresh could not be exercised. Reference-source behavior was adapted from the React Bits page, not pixel-compared against its hosted preview. Touch hardware, alternate browsers, screen readers and production deployment remain UNVERIFIED.

## Theatre opening shader and scroll

Recorded 2026-12-16 IST. The opening issue came from the world shader starting only after theatre progress passed `.50` and using raw `window.scrollY` in its pulse. A follow-up pointer check found the cursor was also shifting the shader lens and nudging the rotated poster rows, in addition to tilting the floating card. The shader now renders from the first visible opening frame; time controls its geometry, and pointer position controls local lighting only. Theatre scroll controls the camera/projection. Poster rows drift automatically, cards keep their passive float, and the existing projection/tile light responses remain active without cursor-driven geometry changes.

Checked the public root route in local Chromium at 1280×720. At `http://127.0.0.1:5173/`, the world canvas was active at scroll 0 / opening progress 0; Enter reached scroll 1044 / progress 1, and returning to scroll 0 restored progress 0 and the 1024×392 projection. A diagonal pointer move left room transform and screen bounds unchanged. The projection highlight remained active at opacity 1. In a stable 400ms sample, all four poster rows moved 3.79–4.93px in alternating directions from their automatic drift; their positions no longer react to pointer movement. A separate shader instrument check confirmed world drawing at progress 0; source inspection confirms pointer affects only a localized glow. With poster animation disabled to isolate hover, its transform stayed identical between pointer-out and `:hover`. Temporary screenshots remain under ignored `.playwright-mcp/`; none were added to the project.

| Check | Result / limitation |
|---|---|
| `bun run typecheck` in `frontend/` | PASS. |
| `bun run build` in `frontend/` | PASS: Vite 7.3.8. Existing chunk-size advisory and ignored React Router `use client` directive warning remain. |
| Root `bun run docs:check` | PASS: 37 documents, 820 local links, 232 inventoried sources and 10 SVG assets. |
| `git diff --check` | PASS. No Git write operations were performed. |

The development catalogue proxy returned HTTP 503 and the browser reported a missing `/favicon.ico`; supplied fallback artwork loaded. Live catalogue updates, mobile/touch hardware, alternative browsers, sustained frame-rate performance and 120Hz-device behavior remain UNVERIFIED.

### Scroll and poster-light follow-up

Recorded 2026-12-16 IST. Reproduced the remaining diagonal response in Chromium at `http://127.0.0.1:5173/`: with the pointer held at the projection center, wheel scrolling changed the projected tile `--spot` values because the theatre screen moved beneath the stationary pointer. Tile rows themselves were not translated by pointer input.

The poster tile light now clears immediately on scroll, stays disabled during scroll and while the theatre camera is between its stable start/end positions, and waits for a new pointer move after the scroll settles before lighting tiles again. Browser check at 1280×720 observed a `.494` max tile-light value at the stable start; after using Enter to reach scroll 1044 / approach 1, the value was `0` until a fresh pointer move, which restored it to `.744`. Scrolling farther into the landing content cleared it to `0` again. The check measured live inline tile-light values; no screenshot was added to the repository.

### Poster grid pointer removal

Recorded 2026-12-16 IST. The owner clarified that the poster gallery must not react to pointer movement during scroll zoom but should remain dynamic. Removed pointer tracking and tile lighting, restored slow automatic row drift, and based layout on viewport dimensions so the projection’s changing bounds do not rebuild the gallery during zoom. Chromium at 1280×720 confirmed rows drift without pointer input; no tiles had active light values. At 390×844, four rows rendered with no horizontal page overflow. The theatre camera remains scroll-driven. No screenshots were added to the repository.

Color follow-up recorded 2026-12-16 IST. The owner said the poster wall looked too dull. Increased projection saturation from `.72` to `.90` on desktop and `.78` to `.92` on mobile, raised brightness slightly, and returned tile dimming from `.42` to `.35`. Chromium at 1280×720 showed the local poster colors more clearly; all 84 tiles remained loaded and the screen composition remained unchanged. The live catalogue still returned HTTP 503.

| Check | Result / limitation |
|---|---|
| `bun run typecheck` in `frontend/` | PASS. |
| `bun run build` in `frontend/` | PASS: Vite 7.3.8 transformed 272 modules. React Router's ignored `use client` directive remains a nonfatal warning. |
| Chromium desktop and phone preview | PASS for the stated theatre screen size, continuous row movement, pointer spotlight, fallback images and no horizontal overflow. |
| Live catalogue | UNAVAILABLE in this run: development proxy returned HTTP 503; fallback images loaded. |
| `bun run docs:check` at repository root | PASS: 37 documents, 792 local links, 223 inventoried sources and 10 SVG assets. |
| `git diff --check` | PASS. No Git write operations were performed. |

## Home V6: Cinema Refined

Recorded 2026-12-16 IST. This is the initial Home V6 implementation snapshot. The later [Home background/quick-action follow-up](#home-background-and-quick-actions) supersedes its Galaxy/Fog selection and five-action menu. The Galaxy canvas was initially primary with optional Fog; its former settings and browser checks below are retained as historical evidence only.

### Browser evidence

Checked the local DEV preview `/dev/app/home`; the page labels itself “Development preview · no member session.” At 1280×720 and 390×844, the Galaxy canvas filled the viewport, Home remained readable, and document/body width matched the viewport. The phone quick-action control remained visible at the bottom edge. The optional Fog control switched to one Vanta canvas while unmounting Galaxy; switching back restored a single Galaxy canvas. No screenshot or artwork was added to source.

The plus menu opened on hover, exposed all five actions and used the existing TextRoll. Pinning the menu made Home content inert; selecting AI Concierge opened its labelled DEV dialog and set Home motion paused. Escape closed it and restored motion. With `prefers-reduced-motion: reduce`, TextRoll/orbit animations resolved to near-zero duration; Galaxy stopped its animation loop and Fog removed its canvas. Restoring no-preference recreated the selected Fog renderer. Touch scrolling remains native by source configuration (`syncTouch: false`, desktop fine-pointer media gate); physical touch hardware was not available for this browser check.

### Checks and limits

| Check | Result / limitation |
|---|---|
| `bun run typecheck` in `frontend/` | PASS. |
| `bun run build` in `frontend/` | PASS: Vite 7.3.8 transformed 336 modules. Home chunk is 224.96 kB (83.25 kB gzip); Fog-only Vanta/Three chunks load only after selecting Fog. Vite reports the Three.js chunk over its 500 kB advisory threshold (753.31 kB / 192.54 kB gzip); this remains an optional-mode bundle warning. React Router's ignored `use client` directive is also nonfatal. |
| `bun run docs:check` at repository root | PASS: 37 documents, 800 local links, 225 inventoried sources and 10 SVG assets. |
| `git diff --check` | PASS after documentation updates. |
| Browser console | Fresh route load reported only four development catalogue requests returning HTTP 503. No Home JavaScript exception appeared in the fresh load log. |
| Live catalogue | UNAVAILABLE: the local development proxy returned HTTP 503, so dynamic movie art and its transitions could not be visually checked. Existing unavailable states remained visible. |
| Backend/authentication | Not exercised. DEV preview does not create a member session; no backend or authentication behavior was changed. |
| Git/assets | No screenshots were added to the repository. No staging, commit, push, merge or branch operation was performed. |

Browser acceptance remains limited to local Chromium in the stated sizes. Real member-session integration, live TMDB transitions, physical touch scrolling, assistive technology, alternate browsers and production behavior remain UNVERIFIED.

## Application-wide motion architecture

Recorded 2026-12-16 IST. Integrated the owner-approved shared motion architecture in the React application. `MotionProvider` owns reduced-motion preferences, one GSAP ticker, eligible Lenis smooth scrolling, overlay/dialog pauses, route scroll positions and the authenticated background lifecycle. Scoped GSAP hooks drive member page transitions, Home reveals, onboarding transitions and the existing theatre/Arena motion surfaces. Anime.js remains scoped to the supplied quick-action TextRoll/plus menu interaction and development-only Arena vote feedback. The renderer-selection details in this historical check are superseded by the [Home background/quick-action follow-up](#home-background-and-quick-actions). No backend, authentication authority, session or business rule was changed.

### Browser evidence

Checked the local DEV Home at `/dev/app/home`; it is explicitly labelled as a preview without an authenticated session. A Home scroll position of 900px was saved before route changes. Cinema Arena opened at 0px, Back restored Home to 900px and Forward returned to Arena at 0px. The same `.home-background` DOM element and one Galaxy canvas remained mounted across the Home/Arena route transition. Switching to Fog removed Galaxy's canvas and produced one Vanta canvas; Vanta remained mounted across the module transition. Three consecutive AI Concierge dialog open/close cycles paused and resumed the selected atmosphere. Emulated reduced motion paused the atmosphere and removed Vanta's canvas; restoring motion recreated the selected renderer. At 390×844, document and body widths matched the viewport. The same checks used the development preview and do not establish a real member session.

The existing quick-action check confirms hover and keyboard focus trigger the 35ms TextRoll stagger; all five actions remain available. Earlier Home evidence confirms the existing AI Concierge dialog, inert page state and Escape/focus restoration. At `/admin/login`, the existing Super Admin/Moderator card remained visible with Administrator ID, password, verification and recovery controls; it fit a 390×844 viewport. `/dev/admin-dashboard` still showed its labelled local sample Overview. Source review confirms the public landing design, login-card and Super Admin dashboard designs, member data/service rules and backend files were not redesigned or otherwise changed for this motion work. The application root is wrapped in React StrictMode. A forced WebGL context-loss/restore check and a simulated visibility-change check were run after integration; native browser tab suspension could not be made observable in the available remote browser context.

The frame sampler initially included page-load and shader-startup stalls, which caused quality to drop too quickly. Adaptive quality now evaluates median intervals over short windows, waits for consecutive slow windows, and, if the lowest quality still misses the target, leaves a full-resolution still Galaxy frame so the foreground can recover its frame budget. On the final 1280×720 Chromium run, Galaxy at its lowest animated tier (576×324 backing store) measured 56.3 fps mean, 16.7ms median and 33.3ms p95 against the browser's 60Hz ceiling. A stress check injected a 30ms block into each `requestAnimationFrame` callback; it reached the `static` tier at 1600×900, and after removing the injected delay the page measured 60 fps mean (16.66ms) / 16.7ms median. This stress result checks fallback behavior; it is not a physical GPU benchmark. Stronger devices may remain at full animated quality. A fixed 120 fps result was not measurable or guaranteed in this 60Hz environment.

The theatre opening was checked at progress 0, 0.5, 0.96 and back to 0. The projection started at 1024×391.7px in the 1280×720 viewport, the same `--approach` progress and original image-plane transform updated in both directions, and the Enter control reached progress 1 at scroll position 1044px. Source review confirms its projection equations are unchanged; ScrollTrigger now invalidates the same layout from the shared GSAP ticker instead of maintaining a second scroll-linked RAF. The Lenis html class was present on fine-pointer desktop, GSAP animation targets were attached to member page transitions, and Anime.js TextRoll character transforms were observed during hover. The check confirms runtime execution in local Chromium only. Vanta's optional Three.js chunk remains 753.31 kB raw / 192.54 kB gzip and is lazy-loaded only when Fog is selected. No screenshot files were added to the project; browser captures remain under ignored `.playwright-mcp/`.

| Check | Result / limitation |
|---|---|
| `bun run typecheck` in `frontend/` | PASS. |
| `bun run test` in `frontend/` | PASS: 302 tests, 0 failures, 15,899 assertions across 30 files. |
| `bun run build` in `frontend/` | PASS. The main JS chunk is 420.24 kB raw / 142.51 kB gzip. Vanta's Three.js chunk is 753.31 kB / 192.54 kB gzip and lazy-loaded only for Fog; Vite emits the existing 500 kB advisory warning. React Router's ignored `use client` directive remains a nonfatal warning. |
| Root `bun run docs:check` | PASS: 37 documents, 820 local links, 232 inventoried sources and 10 SVG assets. |
| Root `bun run docs:test` | PASS: 9 tests, 17 assertions; the validator was not changed. |
| `git diff --check` | PASS. No stage, commit, push, pull, merge, branch or other Git write was performed. |
| Browser motion | PASS for the stated route-history, persistent background, mode switch, three dialog cycles, reduced-motion toggle, simulated visibility change, WebGL context loss/restore, theatre forward/reverse timeline, TextRoll and desktop/phone overflow checks. Actual native-tab suspension, nested scroll containers and touchscreen scrolling remain UNVERIFIED. |
| Performance target | The remote Chromium context runs at a 60 Hz ceiling. Animated Galaxy at its lowest adaptive tier measured 56.3 fps mean / 16.7ms median / 33.3ms p95; a forced-stall check reached a crisp static Galaxy fallback and recovered to 60 fps after the injected delay was removed. 120 Hz hardware performance, sustained long-session behavior and physical-device results remain UNVERIFIED. |
| Authentication/admin and backend | Source scope preserved; no credentials were entered and no server integration or backend operation was exercised. Production auth, member sessions, administrator access and backend connectivity remain UNVERIFIED. |

Follow-up research recorded 2026-12-16: the owner asked that [vgpu.sh](https://vgpu.sh/) be consulted before every future SHIORI website/UI task. Its current [examples](https://vgpu.sh/examples) include physical UI, 3D scenes, shaders and [Adaptive Quality](https://vgpu.sh/examples/adaptive-quality), whose device/FPS signals are advisory. The full 14-page owner-provided 3D Updated Guide PDF was read and visually reviewed. It presents a focused product scene built from procedural geometry and physical materials, studio lighting, a scroll-directed camera, ordered assembly, interaction and adaptive quality. Its Next.js starter, package-size statement and headless-frame-rate statement are guide-specific examples/claims; they do not describe or authorize changes to SHIORI's current Vite/React architecture. At the time of that documentation-only follow-up, no vgpu package or feature had been implemented. Future shader work requires accessibility and fallback review, licensing/browser checks, bundle review and real-device performance measurement. The 120 Hz request remains a target on capable displays; a fixed 120 FPS guarantee is not technically supportable across devices.

vgpu setup recorded 2026-12-16. Added `vgpu` and `@vgpu/wgsl` 0.6.0, the official Vite WGSL transform and `.wgsl` module typing. `npx vgpu --help` and its required getting-started documentation were inspected; `npx vgpu doctor --pretty` returned `healthy` on the local radv/Mesa adapter and rendered/read back a 16×16 target. Frontend typecheck/build and repository docs checks pass. This installs the rendering toolchain only; no existing SHIORI shader has been migrated and no browser page uses vgpu yet.

## Home background and quick actions

Recorded 2026-12-16 IST. Follow-up to the initial Home V6 implementation and shared-motion integration. The owner requested Fog-only atmosphere and the supplied Home feature set inside the existing bottom-right plus menu. Galaxy source and the Galaxy/Fog picker are removed. The member shell now mounts one Vanta Fog renderer, with mouse, touch and gyro controls disabled. After the owner found motion too slow to identify, Fog speed was raised to `2` (twice Vanta's normal speed) and the CSS fog drift to a 5-second cycle. Both animate independently of page scrolling and pointer input. The existing pause control remains. Reduced motion, hidden-tab state, open dialogs and manual pause suspend the Vanta canvas and pause the CSS fog drift while retaining the static CSS atmosphere.

The plus menu retains the same trigger and TextRoll/Anime.js motion. It now provides Cinematic spotlight, Cinema Arena create/join, Cinema DNA, Social invitations, Planner, Library memories, Start a movie night, Recent activity and AI Fusion. Cinematic spotlight opens the selected catalogue movie details when available, or scrolls to the Home orbit if the catalogue has no selection. Start a movie night brings Solo/Friends/Partner/Family choices into view; it does not create a room or plan. Recent activity opens the existing Notifications utility, and AI Fusion opens the existing labelled DEV Concierge demonstration. Other entries use existing Discover/Arena/Social/Planner/Library routes and their current placeholder/service boundaries. The menu uses a bounded internal scroll region on shorter screens.

### Browser evidence

Checked local Chromium on `/dev/app/home`, explicitly a development preview without a member session. At 1280×720 and 390×600, the Fog canvas filled the background; at 390px width the document stayed 390px wide and the plus button stayed within the viewport. In runtime, Vanta reported `mouseControls`, `touchControls` and `gyroControls` false. At 390×600, the menu was 450px tall with 635px of content and scrolled internally; at 1280×720 it was 538px tall with 635px of content. All ten menu items were present in the accessibility tree. Start a movie night placed its group choices around 112px from the viewport top. With no catalogue response, Cinematic spotlight returned to the visible Home orbit fallback.

Motion follow-up after the owner reported that Fog looked static: the initial `.22` speed advanced Vanta's clock but produced motion too subtle to see. A subsequent request asked for more speed. Vanta now runs at speed `2` and the soft CSS fog layer drifts across the viewport on a 5-second cycle. A 1-second Chromium sample showed the Vanta shader time advance about 2 seconds. The overlay is independent of pointer and scroll; reduced motion disables its animation, and manual pause suspends it. Physical-device motion and performance remain unverified.

Recent activity opened the existing Notifications dialog and set `data-paused="true"`; AI Fusion opened the labelled scripted DEV Concierge dialog and paused Fog. Closing overlays restored Home. Toggling the manual motion control removed the Fog canvas and restored it on resume. Emulated `prefers-reduced-motion: reduce` also removed the canvas while leaving the CSS atmosphere visible. The preview is not an authenticated session. Browser screenshots were kept in ignored `.playwright-mcp/` output and were not added to project source.

### Checks and limits

| Check | Result / limitation |
|---|---|
| `bun run typecheck` in `frontend/` | PASS. |
| `bun run build` in `frontend/` | PASS: Vite transformed 343 modules. Vanta Fog is split from the main bundle and loads for the authenticated member shell; the Three.js chunk remains 753.31 kB raw / 192.54 kB gzip with the existing 500 kB advisory. React Router's ignored `use client` directive remains a nonfatal warning. |
| Root `bun run docs:check` | PASS: 37 documents, 821 local links, 232 inventoried sources and 10 SVG assets. |
| `git diff --check` | PASS. |
| Browser console | No Home JavaScript exception was observed. TMDB development catalogue calls returned HTTP 503; the unrelated favicon request returned 404. |
| Catalogue detail data | UNAVAILABLE: the local proxy returned 503, so opening selected live movie details and dynamic catalogue artwork could not be confirmed. |
| Backend/member session | Not exercised. The DEV preview grants no member session; no backend/service behavior changed. |
| Physical devices / 120 Hz | UNVERIFIED. Rendering motion was confirmed in remote Chromium, but physical touch, long-session performance and 120Hz hardware were not available. |
| Git/assets | No screenshots or artwork were added to project source. No Git write operation was performed. |

## Final Home HTML follow-up

Recorded 2026-12-16 IST. The supplied `SHIORI_Final_Home.html` was checked control by control. Its Home features are represented in the existing member Home, with local interactions available only on the DEV-only `/dev/app/home` preview. The preview includes temporary room drafts and unverified code entry, plan create/edit/remove, unsent invitation drafts, memory capture, activity and collection filters, collection browsing, a preference-picked shelf, catalogue search with genre/runtime controls, sample-profile comparison and scripted catalogue-based assistant prompts. The plus menu opens these local forms. Sample profiles are labeled; room codes are not checked; invitations are not sent; no ballots, AI results or account history are fabricated. Preview actions remain temporary. The separate Galaxy switch was not adopted because the approved Home uses Fog only.

Adapted one additional visual interaction on the real movie shelf: an amber pointer reflection, with other posters softly desaturated while a poster is hovered or keyboard-focused. This follows the supplied poster-grid direction and [React Bits' Chroma Grid](https://reactbits.dev/get-started/index) pattern without adding a canvas or dependency. The existing glass capsule controls and scroll-progress beam continue to provide the reference's other interaction patterns. [vgpu examples](https://vgpu.sh/examples) were reviewed; a GPU scene does not serve this catalogue interaction, so no vgpu renderer was added.

Dynamic artwork and search use SHIORI's current catalogue adapter; the HTML's embedded movie/poster dataset was not copied. The local catalogue proxy returned HTTP 503 during this check, so live search results, poster cards and runtime filtering against catalogue records remain **UNVERIFIED**.

In Chromium at `/dev/app/home`, the create-room form produced a local draft and explicitly stated that room membership and voting were not connected. The plan form saved a local event, which appeared in the Recent Activity timeline beside the room draft. A memory was saved and appeared in the timeline; the plus-menu Memory and Invite actions opened their local forms, and an invitation draft was saved. Catalogue search rendered title/genre/runtime/provider controls, but the live catalogue returned an unavailable response. At 390×844, every Home section remained within the viewport width and document/body width stayed 390px. These checks do not establish production data, physical touch behavior or assistive-technology acceptance. No screenshot or artwork was added to project source.

| Check | Result / limitation |
|---|---|
| `bun run typecheck` in `frontend/` | PASS. |
| `bun run build` in `frontend/` | PASS: Vite transformed 344 modules. Existing nonfatal React Router `use client` and large Three.js chunk warnings remain. |
| Root `bun run docs:check` | PASS: 37 documents, 822 local links, 233 inventoried sources and 10 SVG assets. |
| `git diff --check` | PASS after final check. |
| Local room, plan and memory flows | PASS in the DEV preview; stayed local and performed actions appeared in the timeline. |
| Plus-menu memory and invite entries | PASS: both opened their local forms; an invitation draft was saved without sending it. |
| Mobile width | PASS at 390×844 across every Home section; no horizontal overflow. |
| TMDB catalogue/search/poster data | UNAVAILABLE: local `/__dev/catalog` returned HTTP 503; live cards, search results and runtime filtering remain UNVERIFIED. |
| Production/backend integration | Not exercised. No backend or Git write operation. |

## Home cleanup and footer interaction

Recorded 2026-12-16 IST after the owner reported a hard-looking header band, an unresponsive floating plus control at the shell credits, excess DEV-only features and uneven spacing. The temporary room/plan/invitation/memory forms, sample-profile comparison, activity insertion, collection browsing and added catalogue-search controls have been removed. The streamlined Home keeps its current catalogue, preferences, discovery, status and honest unavailable states. The plus menu contains five actions: create a room, join a room, invite friends, plan a movie night and open AI Concierge. The first four open their existing route boundaries; they do not create data.

The shell header is transparent over the animated page atmosphere. The member content layer now stacks above the credits footer, fixing the actual intercepting element rather than only raising the button inside its previous stacking context. Desktop hero typography is two lines at the checked 1920px width. When catalogue data is missing, the empty orbit hides nonfunctional controls and decorative rings and takes less vertical space. The live catalogue was unavailable during this check, so artwork-backed layout remains **UNVERIFIED**.

| Check | Result / limitation |
|---|---|
| Playwright desktop hit test | At the document end, `elementFromPoint` resolves to the plus button; an actual Playwright click succeeds. The menu opens with exactly five items. |
| Playwright mobile | At 390×844, the fixed button remains hit-testable at document end, the menu opens and fits inside the viewport, and document/body width remain 390px. |
| Header / spacing | Browser computed header background is transparent. At 1920×1080 the Home headline uses two lines; the empty-catalogue orbit is compact. This is a focused check of `/dev/app/home`, not production acceptance. |
| Catalogue / console | Dynamic posters were unavailable because the local catalogue proxy returned HTTP 503. No replacement artwork was added. Existing console errors are tied to unavailable local requests; no new Home runtime error was observed during the menu interaction. |
| TypeScript / build / docs | PASS: `bun run typecheck`; `bun run build` (343 modules, with existing React Router directive and 500 kB Three.js chunk warnings); root `bun run docs:check` (37 documents, 822 local links, 232 mapped sources, 10 SVGs); `git diff --check`. |
| Git / screenshots | No Git write operation. Playwright captures stay in ignored `.playwright-mcp` output; no PNG, screenshot or generated artifact was added to project source. |

## Home viewing context and genre timeline

Recorded 2026-12-16 IST after the owner requested the Home feature changes. The four viewing contexts are no longer permanent hero buttons. The hero action and the plus menu's “Start a movie night” action both open a native context dialog. Selecting Friends updates the Home copy; the dialog says this does not create a room or schedule a plan. The plus menu still has five actions.

The genre radar and shared-preference comparison panel are removed. “Cinema DNA” shows only saved genre IDs that resolve through the existing catalogue genre response. Each branch selects its genre and requests matching titles through the existing `MovieCatalogAdapter.discover(genreId)` method, then scrolls to the catalogue shelf. No new endpoint or sample branch/title is introduced. A first-use state explains how to set preferences. Blind Mode is removed from Home. Empty Home activity remains empty and links to movie discovery; its old decorative progress line/marker is removed too. Room, invitation, plan, history and compatibility data are not fabricated. Personal wishlist actions remain separate.

| Check | Result / limitation |
|---|---|
| `bun run typecheck` in `frontend/` | PASS. |
| Local Chromium, `/dev/app/home` | The context dialog opened, Friends became selected, the Home copy updated and the dialog closed. No room/plan request was made. |
| Quick actions | Five menu actions remain; the “Start a movie night” item opens the same context dialog. |
| Narrow viewport | At 390×844, page/body widths remained 390px and the dialog measured 352px inside the viewport. |
| Scrolled Home DOM | Progress, DNA, journey/library and catalogue sections appeared. Radar and Blind Mode were absent; no shared comparison/wishlist-overlap/compatibility text was present. Empty activity remained empty. |
| Saved genre branch results | UNVERIFIED: the local development catalogue is unconfigured/unavailable (genre response says live TMDB is not configured; movie catalogue also reports unavailable). No saved genre branches or matching titles were available to exercise a real selection. |
| Console | Four existing local-preview errors were present during unavailable catalogue loading; the tested dialog interaction added no runtime error. |
| Build/docs checks | PASS: `bun run typecheck`; `bun run build` (343 modules; existing nonfatal React Router `use client` and 500 kB Three.js chunk warnings); root `bun run docs:check` (37 documents, 823 links, 232 mapped sources, 10 SVG assets); `git diff --check`. |
| Git/artifacts | No Git write operation. Browser captures remain in ignored `.playwright-mcp`; no screenshot/artwork was added to project source. |

## Home motion and copy refinement

Recorded 2026-12-16 IST. The Home greeting now reads “Welcome back.” in the development preview and is larger. Empty library text no longer exposes preview lifecycle or adapter implementation details. Background pause CSS no longer zeroes all descendant transitions; only orbit rings and the catalogue loading animation pause.

| Check | Result / limitation |
|---|---|
| Chromium at 1440×900 | Greeting measured 28.8px. All four scroll-revealed Home sections settled to opacity 1, visible, with identity transform after scrolling into view. |
| Chromium at 390×844 | Greeting measured 23px; document width stayed 390px. |
| Pause/resume | CTA transition duration remained 0.3s/0.32s before, during and after background pause. |
| Viewing-context dialog | Opened with its accessible title and closed; Home pause state returned to false. |
| Browser console | No JavaScript exception. Four catalogue requests returned HTTP 503 because the local TMDB development catalogue is unavailable; artwork-dependent behavior remains UNVERIFIED. |
| Backend/session | Not exercised; development route remains a temporary unauthenticated preview. |

## Unified workspace consolidation

Recorded 2026-12-17 in the canonical local workspace. The verified official baseline is `b72e83052568225c389098e24c2d15292100252a`; the cinematic candidate is the local merge parent `450d5424a66c11bf8459df4ab6cf80560440e34d`. The merge keeps the complete candidate frontend and the official backend tree at b72, including Gmail identity V8, onboarding write ordering, Turnstile, sessions and the separate administrator realm. Original source repositories and checkpoints remain archived outside the canonical tree. No remote branch, release, Neon database or production service was changed.

| Check | Result / limit |
|---|---|
| Disposable PostgreSQL | PASS: PostgreSQL 17.12; full backend suite 96 tests, zero failures/errors/skips. Migration tests cover clean V1–V8, V7→V8, existing Gmail collision preservation, alias uniqueness, transaction and concurrency behavior. |
| Old release binary on V8 | PASS: exact V3 rollback JAR started against disposable V8 and left schema unchanged; V8 JAR migrated fresh disposable DB and started healthy. No Neon connection was used. |
| Frontend | PASS: frozen Bun install; 304 tests / 15,917 assertions; typecheck and production build. The build retains a 531.54 kB raw Home fog chunk (133.81 kB gzip); Home rendering still warrants physical-device performance review. |
| Documentation/Git | PASS: docs:check (38 docs, 781 links, 251 mapped sources, 10 SVGs), docs:test (9 tests / 17 assertions), and diff check. |
| Chromium member journey | PASS on local Spring/Vite and disposable PostgreSQL with Cloudflare official dummy Turnstile credentials: terms 200, registration 201, wrong password 401 with values retained, retry login 204, `/api/auth/me` 200, draft save 200, completion 200, Home refresh confirmed completion, admin dashboard API 401, logout then `/api/auth/me` 401. A Gmail plus-alias duplicate was included in backend PostgreSQL coverage; browser alias duplicate was not run. |
| Landing and Home visuals | PASS for local 1440×900 Chromium capture: theatre entrance and cinematic landing rendered; Home showed explicit catalogue-unavailable state because no TMDB credential was configured. Captures are temporary under `/tmp/shiori-browser-evidence`, not source assets. |
| Responsive/reduced motion | PASS for browser root geometry at 320, 360, 375, 390, 768, 1024, 1440 and 1920px with no horizontal overflow; browser media emulation reported `prefers-reduced-motion: reduce`. Screenshot inspected at 360px. Full virtual-keyboard, device and motion-frame behavior remains unverified. |
| Browser limitations | Chromium only. Firefox binary exists but geckodriver is absent, and the connected browser host is unavailable. No current unified Firefox journey is claimed. Headless Chromium logs WebGL-context warnings and a Cloudflare test-widget postMessage warning; the application still rendered and completed authentication, but this is not hardware/WebGL acceptance. |
| Artwork rights | BLOCKED for public source publication: active landing fallback/theatre art remains without documented redistribution clearance, and four unused theatre JPEGs remain in committed candidate history. Kept local/private; not published. |
| Legal terms | Local dev uses the explicitly labelled non-legal fixture. Production account creation stays fail-closed until approved terms are supplied. |

This record is local acceptance only. Production Turnstile, terms, Worker routing, Neon and Azure remain outside this run. Physical-device performance and Firefox browser acceptance remain open.

## Superseded publication and ZIP-based attempts (2026-12-17)

The earlier publication-preparation and ZIP-based restoration entries in this file are superseded. They used the wrong frontend source and their visual/artwork dispositions do not describe the current canonical frontend. No publication commit was created, no remote or production system was changed, and the latest submission documented below is the only current frontend design authority.

## Latest frontend team source integration (2026-12-17)

Integrated the current React project from the principal's designated team source folder into the canonical `frontend/`. Direct comparison covers 219 team files: 213 match byte-for-byte; five retained differences are test-only browser-global isolation updates, and one is the rights documentation update recording the unresolved artwork provenance. Two canonical-only helper files are test-only. Exact source hashes, differences, archive evidence and backend comparison are in [Latest frontend integration](FRONTEND-RESTORATION.md).

The current `member.markup.test.tsx` matches the team file exactly and asserts connected Home markup inside its required MotionProvider. Backend source remains byte-identical to approved baseline `b72e830`; V1–V8 and local operator tooling were not changed or imported from the team folder.

Verification: `bun test` **304 passed / 15,914 assertions**, `bun run typecheck` passed, and `bun run build` passed (Vite 7.3.8, 344 modules). Focused Spring auth/CSRF, onboarding adapter/persistence and admin transport checks passed **36 tests / 94 assertions** using isolated fixtures. The full backend Maven suite passed **96 tests, zero failures/errors/skips** against disposable PostgreSQL 18.7, with separate `member_test` and `admin_test` databases; the `--rm` container was stopped and verified removed. No Neon, production database or production service was accessed. `docs:check` passed (39 documents, 716 links, 248 mapped sources, 10 SVGs). Frozen Bun install followed the team's lock; Bun reported two blocked package postinstall scripts.

The prior preview process on port 5173 was stopped. A fresh Vite process launched from canonical `frontend/` listened on loopback port 5174; HTTP requests returned the current `LandingPage.tsx` importing `CinemaLanding` and the current `HomePage.tsx` importing `HomeQuickActions` and `MotionProvider`. The principal reports manually inspecting that preview and confirms it matches the frontend team's intended submission. Visual acceptance is approved. No additional Interceptor capture or reachable preview is required. No public exposure or deployment was made.
