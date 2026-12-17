# member app V3 handover

Recorded 2026-12-08. **Frontend source implemented; browser acceptance deferred.** This is the approved shell/Home foundation, not full Discover/Arena/Social/Planner/Library or production authentication.

## Current frontend source (2026-12-17)

The latest team submission from the principal's designated source folder is the active visual and motion source. Its Connected Home, Home V6, `MotionProvider`, scoped animations, responsive layout and navigation are integrated. The principal has manually inspected and approved the current visual implementation. Member identity, catalogue and preference adapters retain their Spring API boundaries. See [Latest frontend integration](FRONTEND-RESTORATION.md) for direct file comparison and retained test-only differences.

## Reference provenance

The supplied folder contained component and usage text plus compiled navigation reference files. The supplied text and relevant compiled rendering code were inspected. No editable React project, separate complete member app prototype or reference-specific license was present. The [navigation reference](https://21st.dev/@pedro21062014/components/liquid-glass-tab-bar) was fetched; a separate remote reference URL was inaccessible to the web fetcher. No browser comparison is claimed.

The new code is independently authored; no compiled reference bundle is imported. The navigation's baseline constants remain 540/31 while dragging, 280/20.5 for resting position, 420/23 rising lift and 280/22 descending lift; quick-flight settle is 210ms, release projection 0.03s. Original optical principles inform a separate rounded-rectangle normal field, SVG channel displacement and CSS material layer. Supplied-source reuse rights and broader authentication/TMDB/artwork licensing remain unverified before distribution.

## Delivered foundation

| Area | Source implementation |
|---|---|
| Shell and routes | Persistent top header outside nested outlets; six `/app` modules; `/app/home` renders Home and others render honest boundaries. DEV-only `/dev/app/home` and sibling routes preview without a session. `/dev/optics` is an isolated playground. |
| Navigation | Semantic Router links/current-page state, focus and arrow-key movement; lift, magnification, exact cutout, velocity deformation, edge resistance, release projection; primary-pointer filtering, touch pan-y, modified links, cancellation/capture cleanup and duplicate-click suppression. |
| Glass materials | Clear/Smoked/Frosted/Refractive; Canvas-generated cached maps, unique SVG IDs, RGB separation, bevels and reflections; ResizeObserver/RAF coalescing. CSS-only fallback remains the default until measured enhancement eligibility. |
| Artwork theme | Existing weighted pixel sampler, primary/secondary palette, fixed semantic colors, bounded ambient channels, 64-entry extraction cache, stale-result protection and smooth registered-color transitions. Hover tint remains local. |
| Home | Available member identity and movie preference access; real popular-film spotlight with manual controls and confined removable lens; preference-based discovery, additional deduplicated shelves and glass Arena/calendar empty widgets. `/dev/app/home` additionally demonstrates the supplied HTML's local room, plan, invitation, memory, activity and collection interactions; it grants no member session and writes no account data. |
| Movie system | Lazy posters/fallbacks, details/year/metadata, hover/focus lighting, touch-visible Wishlist, trailer links and region-specific subscription/rent/buy data. Blind cards omit identity, artwork, metadata and identifying actions. |
| Global tools | Debounced cancellable Ctrl/Cmd+K search, module shortcuts, native-dialog focus containment/restoration/Escape, animated overlays, account/preference summary and honest notification/help boundaries. |
| Account authority | Fresh complete-member gate, separate administrators/incomplete members, focus/pageshow/visibility revalidation, immediate mismatch/logout invalidation and final identity checks before publishing private data. |
| Personal actions | Like/Dislike/Wishlist/Watched interfaces; production needs an injected adapter and loaded state. Preview actions are temporary memory only. Remind/Rewatch disabled; no Arena ballot coupling or invented history/reminders. |

Movie Preferences preview completion now offers entry to the member app preview. Preview storage helpers explicitly reject production calls; the isolated preview key is excluded from production assets. Existing real-member preference completion/navigation safeguards remain unchanged.

## Verification evidence

| Check | Result and scope |
|---|---|
| Automated suite | **157 PASS, 0 FAIL, 388 assertions across 11 files**, including all prior 87 preference tests. Six member app test files cover physics, handler gestures, glass geometry/cache, palettes, preference mapping, catalogue/error states, account races and static semantics. Static/handler tests are not native browser evidence. |
| TypeScript | **PASS**, `bun run typecheck`; production command also type-checks frontend, Vite and middleware. |
| Production build | **PASS**, `bun run build -- --outDir /tmp/shiori-member-verified` with a non-secret credential admin security. No dependency/package/lockfile changes. |
| Production isolation | Generated assets exclude `/dev/optics`, playground implementation, `/dev/app/home`, local catalogue proxy prefix, preview preference key, credential variable name and the build admin security. No environment file was read or modified in this milestone. |
| Preservation | Before/after hashes cover 55 existing source/backend files. Existing changes are limited to App routing, the catalogue model/adapter, the preview completion link and production guard in the preview storage helper. Landing/authentication/backend files match; public-shell source is preserved. No Git operation. |
| Independent reliability review | Reproduced and fixed capture-transfer cancellation, resize cancellation, read-retry suppression, old durable writes overtaking new state, logout-on-dismiss invalidation and rejected upstream-body cleanup. Final service/gesture/current-byte probes report no remaining substantive blocker in reviewed scope. |
| Live catalogue transport | Popular, filtered multi-genre/language/runtime/region discover, movie detail, YouTube video metadata and regional provider requests use the existing proxy. Discovery/video/provider probes returned HTTP 200; an initial discover 502 is recorded, followed by successful scoped repeats. Transport checks do not prove UI rendering. |
| Browser acceptance | **UNVERIFIED**. Interceptor preflight exits 2: `interceptor not found on PATH`. No browser capture, optical paint, native pointer ordering, focus/keyboard walkthrough, screen-reader, responsive/device, motion smoothness or runtime frame-rate claim. |

Focused corrections resolved a prior single-genre-only proxy test expectation, test-fixture setup/attribute-order assumptions and a handler harness import matcher after formatting. No product requirement was removed to pass tests.

## Fallback and performance limits

SVG refraction is conservatively attempted on eligible desktop Chromium with CSS URL-filter support; eligibility is not a paint test. Unsupported engines, narrow screens, reduced motion, forced fallback and exhausted filter budget use CSS Frosted/Clear/Smoked presentation. Content-heavy overlays remain Frosted. Lens decoration is hidden for coarse pointers, touch/constrained widths and reduced motion; essential controls stay outside its draggable zone.

Maps have at most a 384px axis, 32 cached geometry entries and three concurrent SVG surfaces. Texture generation occurs on coalesced geometry changes, not pointer frames. A 30-iteration Bun CPU probe of a 98,304-pixel field measured **2.6ms median / 9.2ms p95**; this is not browser Canvas encoding/compositing or device FPS. Artwork uses bounded 32px sampling, responsive w780/w1280 featured backdrops and lazy w342 posters. Data uses the existing five-minute bounded cache; recommendations cap language-specific requests at three and rank against all collected languages. Moods are not invented TMDB filters.

Measured minified lazy chunks were approximately 13.1kB AppShell (4.9kB gzip) and 12.5kB Home (4.4kB gzip), plus shared modules/CSS. Existing landing/index and Three.js chunks remain approximately 610kB and 940kB; Vite's size advisory and React Router directive warning remain nonfatal. Mobile paint cost and frame smoothness need browser evidence before performance acceptance.

## Integration and configuration

The existing ignored local TMDB token configuration remains unchanged. Start development from `frontend/` using `bun run dev`; preview paths above are local development paths, not deployed share URLs. The running local service used port 5178 during transport checks. There is no production catalogue proxy.

Production must inject the existing AuthAdapter, OnboardingPreferenceAdapter and MovieCatalogAdapter plus the new AppAccountAdapter/PersonalMovieAdapter. Agree actual server contracts; no Spring endpoints, sessions, profile, plans, rooms, notifications, schedule, AI answers or saved account state were invented. The backend must own identity, authorization, expected-identity logout, durable acknowledgements, revisions/idempotency, cross-tab ordering and revocation. Completed-preference editing and real saved-list/history data remain account-contract work.

TMDB notice and official logo are retained in shell Credits. Regional availability explicitly attributes JustWatch, separates subscription/rent/buy from selected-provider preferences and links to TMDB. SHIORI does not stream movies or imply guaranteed availability. [Official provider attribution requirements](https://developer.themoviedb.org/reference/movie-watch-providers) remain applicable.

## Connected Cinema Glass Home

Recorded 2026-12-15 IST. The supplied Connected Cinema Glass/TextRoll HTML was inspected and implemented only in authenticated `/app/home` and the existing `/dev/app/home` preview. The AppShell, six top navigation links, landing page, authentication, onboarding, administrator surfaces and other member module pages were not redesigned. No backend, database, dependency, or Git operation was part of this milestone.

| Home area | Implementation and current data boundary |
|---|---|
| Viewing context and discovery | Solo/Friends/Partner/Family choices open from “Start a movie night”; they are not permanent hero buttons and do not create a room or plan. Current saved genres/moods/runtime and catalogue records use existing services; moods are context only because TMDB has no mood filter. |
| Movie artwork | Real MovieCatalogAdapter movie records only, with ID/title/art relationship retained. A bounded 18-entry image decode cache is used and selected artwork changes only after decode; image failures retain stable poster geometry and SHIORI fallback. Existing catalogue failure states remain visible. |
| Cinema Arena and Planner | Home status cards and links to existing module routes. Room/invitation/voting progress and movie-night events/actions remain unavailable because their server contracts are not present. |
| Shared preference comparison | Removed from Home. No sample friends, shared wishlist, preference overlap or group taste history is displayed. |
| Cinema Journey | Honest empty state with a movie-discovery action. No timeline event is fabricated; current account activity/history service cannot supply events. |
| Genre branches | The Cinema DNA timeline is generated only from selected genres. Selecting a branch requests catalogue matches through the existing adapter. No compatibility percentage, taste score or viewing statistics are invented. |
| Library | Wishlist/Watched/Liked/Disliked filters and route to Library. The existing personal action adapter supports individual movie reads/writes but cannot list full collections or counts, so Home shows an honest unavailable state. |
| Surprise Me | Selects a title from the current catalogue list and is not described as an account-backed personalized recommendation. Blind Mode is removed from Home. |
| Quick actions and AI Concierge | The bottom-right plus menu contains five actions: Create a room, Join a room, Invite friends, Start a movie night and AI Concierge. The first three link to existing module routes; movie night opens the local context selector. These actions do not claim to create server state. AI Concierge replies are scripted only on DEV and its input is disabled elsewhere. The menu remains keyboard accessible and its fixed control stays above the shell credits at the end of the page. |
| Atmosphere | Home now uses only animated Vanta Fog in Shiori colors. The renderer has no pointer, touch or gyro response; it suspends for hidden tabs, reduced motion, manual pause or open dialogs, with the static CSS atmosphere visible underneath. |

## Connected Home verification

See [Connected Cinema Glass Home acceptance](ACCEPTANCE.md#connected-cinema-glass-home) for the fresh automated checks, six requested viewport measurements, menu/dialog interactions, native WebGL loss/recovery, reduced-motion check, screenshots and the unavailable live-artwork comparison. Visual parity with the reference movie posters could not be established because the local `/__dev/catalog` service returned HTTP 503 during inspection; no sample poster was substituted. Screenshots are in ignored `.playwright-mcp` output and are not project source or Git content.

The first visual pass missed final size overrides later in the supplied HTML. A follow-up corrected Home typography, control and panel scale, mobile headline wrapping, available content width and tablet card layout; see the dated follow-up in [Acceptance](ACCEPTANCE.md#connected-cinema-glass-home).

## Home V6: Cinema Refined

The Home refinement enlarges “Welcome back.” and removes developer-facing preview/library implementation notes from the page body. The shell continues to identify the development route as a temporary preview. Background pause is scoped to background loops so it cannot snap Home buttons or other foreground transitions.

Recorded 2026-12-16 IST. Home V6 remains scoped to the signed-in User Home. It uses the existing saved-preference and catalogue boundaries, honest unavailable states and one animated, non-interactive Vanta Fog background. Galaxy and its picker remain removed. The Home header now blends into the page, the hero and empty catalogue view use less vertical space, and the plus control stacks above the shell credits so it remains tappable at the end of the page.

Following owner feedback, the DEV-only implementation of extra local forms, sample-profile comparison, temporary activity, collection browsing and extra search controls has been removed. `/dev/app/home` now shows the same Home composition and service-unavailable states as `/app/home`; it does not establish a member session. The plus menu is reduced to five actions: create/join a room, invite friends, plan a movie night, and open AI Concierge. The links navigate to existing route boundaries; no room, invitation, plan or history state is fabricated. AI Concierge's scripted response remains clearly marked as a DEV demonstration.

GSAP owns Home reveals and catalogue artwork transitions; Lenis remains limited to fine-pointer desktop and native touch scrolling is preserved. Anime.js staggers the five quick-action rows while the approved TextRoll character treatment remains. Fog animates by default and pauses for hidden tabs, reduced motion, the motion control and dialogs. Its controls are disabled, so scrolling and pointer movement cannot steer the background. No backend contract or account data authority changed; earlier source and runtime evidence is retained in [Acceptance](ACCEPTANCE.md#final-home-html-follow-up), while the current cleanup and bottom-of-page control behavior are tracked in [Home cleanup acceptance](ACCEPTANCE.md#home-cleanup-and-footer-interaction).

## Application-wide motion ownership

`MotionProvider` owns shared scroll control, the GSAP ticker bridge and reduced-motion state. In the authenticated `AppShell`, one Vanta Fog renderer remains mounted between member modules; public landing/auth routes use shared scroll lifecycle but do not mount the member atmosphere. `PageTransition`, scoped GSAP hooks and cancellable Anime interactions provide reusable motion for implemented content. Existing authentication cards, Admin Dashboard, theatre projection geometry and incomplete module boundaries are preserved. Runtime limits and routes inspected are in [Acceptance](ACCEPTANCE.md#application-wide-motion-architecture).

## Home viewing context and genre timeline

The 2026-12-16 Home follow-up moves Solo/Friends/Partner/Family into a “Start a movie night” dialog, shared by the hero and plus menu. It changes only Home presentation; it does not create a room or planner event. The preference radar/shared comparison card is replaced by a vertically scrollable list of saved genre branches. Branches call the existing catalogue `discover(genreId)` operation and display results in the Home shelf. Home Blind Mode is removed. Empty activity panels keep their explanation and relevant route; they never display sample room, invite, plan, activity or compatibility data. See the [scoped acceptance evidence](ACCEPTANCE.md#home-viewing-context-and-genre-timeline); matching live catalogue results remain unverified because the local preview has no configured TMDB response.

## Changed file groups

New: `frontend/src/layouts/AppShell.tsx`; `components/navigation/`, `components/glass/`, `components/movies/`; `features/app/`, `features/theme/`, `features/home/`, `features/search/`; `pages/app/`; four scoped CSS files and six `tests/member.*` files.

Modified: `frontend/src/App.tsx`, `pages/onboarding/OnboardingPage.tsx`, `features/onboarding/onboarding.service.ts`, `services/movieCatalog/movieCatalog.ts` and `.types.ts`, `frontend/dev/tmdbProxy.ts`, one outdated proxy allowlist assertion, the owning project docs and `ISA.md`. No new runtime/development dependency, backend source change, deployment, commit, push or merge.
