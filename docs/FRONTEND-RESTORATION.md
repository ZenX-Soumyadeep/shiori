# Latest frontend team submission integration

Recorded 2026-12-17. Sole authority: the exact frontend folder provided by the principal in this conversation. Its React project root is the contained `frontend/` directory; no ZIP, historical checkpoint or embedded HTML prototype was used as the design source. The source folder's root backend, `.git`, `.neon`, `.env*`, Playwright captures/logs, generated `dist/`, and dependencies were not copied.

## Source identity

The source `frontend/` inventory contains 219 non-generated project files after excluding Git metadata, environment files, `node_modules`, `dist`, coverage and `.playwright-mcp`. It contains the React/Vite/Bun manifests, `src/`, tests, public raster/SVG artwork, Vite middleware/configuration and frontend handover files.

The source `frontend/.env.example` was not copied; its SHA-256 equals the canonical template (`868d9a8c43fa5ba47759a7b0e0a4675bd10fab086336472227cfa767fc818c9a`). The legacy `package-lock.json` also matches exactly (`cd8b83a8d5d9f97125efc80fee09cdcc2db0f20a7f5534ea2552d2671676ec3f`). Neither file contributes an additional content difference.

| Distinctive team path | SHA-256 | Source identity evidence |
|---|---|---|
| `frontend/package.json` | `14c09cd6b3f84ffbc1480817075904e7979159ac808d1fbcf176298d421e20ba` | `shiori-frontend`, Bun scripts and current GSAP/Lenis/Anime/Vanta/WGSL packages |
| `frontend/src/pages/public/LandingPage.tsx` | `23871657ac420b2848677a5b0de90ece70f7b181b07da79d93a9c20115b5af57` | imports `features/landing/cinema/CinemaLanding` and `cinema-page.css` |
| `frontend/src/features/landing/cinema/CinemaLanding.tsx` | `73977d6ddca618b0a922c72385fb989f3ce5dd14317e857d56bedebbaa76a682` | composes `IntroLoader`, cinema `Navbar`, `Entrance` and `Interior`; uses Barlow Condensed and Space Grotesk |
| `frontend/src/features/landing/cinema/Entrance.tsx` | `ccb094688832d9dda8de8a755e8ec64f430c74026fd6d3f94638f7f2ef02bb65` | theatre auditorium, projection and Grid Motion poster wall |
| `frontend/src/features/landing/theatre/TheatreEntrance.tsx` | `52e0472def5a5a7462cc5226eadd5c440adb65434f10b0f2a48073a635062dbd` | submitted scroll-controlled theatre, projection reveal, dust, progress and story sources |
| `frontend/src/pages/app/HomePage.tsx` | `66bafae550e63ad11ab510e1296d00cda366cf2086ee77ee704d53cd5d143bcb` | connected member Home using team motion, catalogue and member services |
| `frontend/public/theatre/auditorium.jpg` | `b62659235b9eca979b29b824067537cf7ad69bf0720ab509f9a892e3f0624621` | exact submitted raster asset at the path consumed by theatre source |

## Direct comparison and exact differences

Comparison is bytewise against the exact named folder, by relative path, including source, tests, manifests, documentation and artwork. Every team frontend path exists in the canonical frontend. **213/219 files match exactly**; six retained file differences comprise five test-fixture updates and one rights-documentation update, plus two canonical-only test helpers. There are no retained application-code or asset differences.

| Canonical-only difference | Specific reason retained |
|---|---|
| `frontend/tests/member.gestures.test.ts` | Uses shared browser-global install/restore so `window`, `document`, media queries, ResizeObserver and RAF state do not leak into following tests. |
| `frontend/tests/member.optics-theme.test.ts` | Restores the pre-test `document` through the shared fixture helper after DOM/theme checks. |
| `frontend/tests/member.services.test.ts` | Restores global `window` in service boundary tests, including logout/session-change paths. |
| `frontend/tests/development-preview.lifecycle.test.ts` | Restores DOM constructors, observers and animation globals after lifecycle tests. |
| `frontend/tests/onboarding.persistence.test.ts` | Uses deterministic global setup/cleanup for account-switch, cancellation and persistence tests in the shared Bun process. |
| `frontend/THIRD_PARTY_NOTICES.md` | Adds the exact 14 submitted static artwork paths whose source and redistribution grants are undocumented; records the separate TMDB and project-license publication gates. No frontend implementation or artwork changed. |
| `frontend/tests/browserGlobals.ts` | Test-only helper that installs browser globals and restores original property descriptors. Not imported by application code. |
| `frontend/tests/browserGlobals.test.ts` | Tests only that shared fixture helper's restoration behavior. Not imported by application code. |

The current team version of `frontend/tests/member.markup.test.tsx` was copied exactly; its Home assertion includes the MotionProvider required by the submitted connected Home. Team tests for landing artwork, theatre scroll lifecycle/model and Connected Home were restored exactly.

## Integrated team implementation

The canonical `frontend/` matches the source landing route, CinemaLanding/Entrance/Interior/Navbar, theatre source, Grid Motion and responsive CSS, landing and theatre artwork, connected authenticated Home, AppShell, global MotionProvider, reduced-motion handling, onboarding GSAP timing, admin dashboard/preview, typography, package manifest and Bun lock. The team asset directory is `public/theatre/`; the previous incorrectly restored asset copies under `src/features/landing/theatre/assets/` were removed. No artwork or animation was created or modified. The principal has manually inspected and approved the current integrated appearance.

The `@vgpu/wgsl` Vite plugin and `vgpu` dependency are from the team's own package files and are required to preserve its frontend configuration. All packages were installed from the team's frozen Bun lock. Bun reported two blocked package postinstall scripts; Vite typecheck and production build nevertheless passed. No package or source changes were made to reduce bundle size or alter visuals.

Existing canonical auth/service/test boundaries for Spring authentication, CSRF, Turnstile, terms, sessions, onboarding and member APIs were otherwise byte-identical to the named frontend source. The application build keeps those adapters; no backend or migration files were copied.

## Recovery and backend preservation

Before replacement, current uncommitted work was archived at `frontend/.recovery/20261217T1744Z.tar.gz` (SHA-256 `b7b9452b04c048020b7096b956c280bdef3de5c9ae204ff921e25603641e2a76`). It contains the pre-replacement tracked diff, all 22 untracked files with their SHA-256 manifest, and its prior `HEAD` `80e34361a5032126450239c3585b206723ec3e14`.

The Spring backend tree has no diff against approved baseline `b72e830`. Migration sources V1–V8 remain present, including Gmail registration identity V8 and the onboarding concurrency repair. Administrator security and local operational tooling were not sourced from the team directory or changed by frontend integration. The full backend suite passed 96 tests against a disposable PostgreSQL 18.7 instance with isolated `member_test` and `admin_test` databases. Its `--rm` container was stopped and verified removed. No Neon, production database or production operation was accessed.

## Verification and manual review

Verification results are recorded in [Acceptance](ACCEPTANCE.md#latest-frontend-team-source-integration-2026-12-17). The port 5173 process from the superseded preview was stopped. A fresh Vite process launched with canonical `frontend/` as its working directory listened on `127.0.0.1:5174`; an HTTP request returned the Vite entry document and route modules matched the canonical landing and Home sources. Interceptor was not available, so no tool-generated screenshot or animation scrub is claimed. The principal has since confirmed direct visual inspection of the current preview; visual acceptance is approved without requiring an additional capture or reachable route. No public exposure or deployment was made.
