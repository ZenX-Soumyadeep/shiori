# Design system

## SENTINEL administrative interface

The approved SENTINEL task replaces active administrator email login with category, case-sensitive text ID, individual password and mandatory authenticator verification. Super Admin uses Solar Amber; Moderator uses cyan. Shared R03 matte surfaces, 280ms entrance/180ms dismissal, 240ms staged switching, 300ms natural-size adaptation and runtime reduced motion remain. No public admin registration/OAuth/member QR, decorative shine, tracking or tilt. Enrollment QR is real local server-produced data with a quiet zone/manual alternative. Recovery codes wrap in natural content rather than a permanently nested textarea scroller. The Control Room is a sparse authoritative security boundary, not a business dashboard. [SENTINEL](SENTINEL.md) records source evidence and unavailable browser acceptance; historical administrator-email requirements below are superseded only for this realm.

## ECLIPSE R03: focused matte motion and captions

Approved R03 supersedes earlier “no measured-height animation” language for authentication: natural content remains authoritative, with a bounded 300ms outer-size transition, 280ms entrance, 180ms dismissal, 240ms directional mode/QR switch, 35ms group stagger and 160ms disclosure/error reveal. No tilt, cursor glare, shine, hover movement or glow returns. Native select popups remain platform-controlled. Email keeps region controls compact; phone context and manual disclosure preserve country selection. Dialog remains the only auth scroll owner.

Focused PHANTOM title/year use a shrinkable grid and safe wrapping. Normal previews grow without a scroll container; full-text measurements govern Read more. Expanded metadata alone may scroll within the existing cinematic card. Typewriter/focus/tilt/return and gallery physics remain. Caret/backing cannot widen the text box. [R03 evidence](ECLIPSE-R03.md) separates source/tests from unverified browser fit/motion.

## ECLIPSE Revision 02: PHANTOM × WATERLINE

The approved revision supersedes the provisional spiral hero and plain public section links only. The public hero now follows the supplied Phantom perspective-curved infinite grid, not a helix. Desktop cell/padding/gap 200/10/12, arc .6/28°, edge fade .25, spotlight 340px and stage perspective 1000px are retained. Clean tiles retain an empty 14.4px metadata-strip reserve for framing; real title/year/synopsis appear in the focused 1:1.25 card. Focus movement/transform remain 550/600ms, with scoped 1400px focus perspective and the original typewriter/caret cadence. Palette/wordmark/headline, PRISM V3 and all lower landing sections remain.

The public HOME / FEATURES / HOW IT WORKS links now use Nimbus Waterline. This is an explicit exception to the older public plain-navigation direction; AURA navigation remains unchanged. Preserve leading/trailing springs, SDF droplets/recombination, ripples, meniscus, Fresnel highlights and caustics. Neutral glass and restrained amber replace blue tint; Poppins and readable platinum remain. CSS fallback stretches with the same body state but cannot reproduce shader caustics/refraction. Touch retains native vertical scrolling; reduced motion disables nonessential deformation/parallax/typewriter/ambient motion. [Revision handover](ECLIPSE-R02.md) records exact adaptations and browser-fidelity limits.

## ECLIPSE / PRISM V3 current override

The 2026-12-10 approved ECLIPSE specification supersedes the historical PRISM V2 decorative optics below for authentication only. Auth now uses Obsidian Matte: natural-size surfaces, subtle static borders, consistent radii, solid amber actions, stationary controls and visible focus/validation. The restricted admin interface retains cyan. No auth tilt, cursor glare, reflective border, magnification, shimmer or optical distortion remains. Brief opacity transitions protect focus and outgoing controls; there is no measured-height animation.

The introductory flat amber panels receive a 20% Obsidian tonal mix; branding, timing and palette tokens remain unchanged. Source inspection found no separate splash glow/bloom layer to reduce. The primary landing visual is a bounded scroll-driven poster helix; existing glass remains selectable. Decorative static layers move by at most 24px and stop under reduced motion. DEV-only dither is a short amber threshold dissolve, not a production effect or cursor trail. Readability comes from stable foreground copy and dark compositing gradients. Actual rendered appearance remains unverified; [ECLIPSE](ECLIPSE.md) owns evidence and acceptance gaps.

Approved design intent, recorded 2026-12-08. Existing token values are source-confirmed in [theme.css](../frontend/src/styles/theme.css); visual acceptance and checkout differences belong in [ACCEPTANCE](ACCEPTANCE.md).

## Identity and tokens

| Role | Approved value |
|---|---|
| Obsidian | `#090D11` |
| Graphite | `#141B22` |
| Solar Amber | `#FFC247` |
| Platinum | `#F4F5F7` |
| Titanium | `#9CA3AF` |
| Amber gradient | `#FFE7AC` → `#FFC247` → `#C58A24` |
| Administrator optical accent | Cyan `#39D9FF` |
| Typography | Poppins, existing imported weights 400/500/600/700 |

Use centralized semantic/theme tokens rather than repeating palette literals. Artwork-derived panel tint is implemented in GlassPanels.tsx; preserve image recognizability, glass edges and contrast instead of applying arbitrary global recoloring. Glass effects are selective and interactions meaningful. All surfaces need accessible, responsive and reduced-motion alternatives.

## Public landing: preserve the approved experience

The public navbar is minimal/editorial, with brand left, section navigation centrally and account actions right; mobile uses the compact CTA/disclosure menu. The floating liquid-glass navigation belongs to the AURA application shell, not the public navbar.

Preserve the session-based cinematic intro, animated tiled PaneButton, genuine 3D overlapping ribbon, curved diagonal motion, inertia/parallax, stationary readable copy, artwork tint and cursor glyph treatment. The hero uses curated artwork and a fallback, not disconnected CSS cards or verified live-trending claims. Hero copy: “Different tastes. One great movie.” Supporting text: “Discover together. Decide together. Make every movie night count.” Existing lower landing sections and the isolated Arena preview remain approved work.

## PRISM Authentication V2: approved requirements

Reference direction combines `vesper-glass-auth.tsx` optical architecture and `qr-code-scan-login.tsx` into one shared experience; it is not two unrelated cards. Reference licensing remains unverified.

- Render a centered popup over the existing dimmed/blurred landing background, with SHIORI 栞 branding, diagonal top-left/bottom-right clipping, detached fragments, apparent thickness, rear rim, SVG geometry, bevels, layered reflections and supported refraction. An ordinary static blur/border card is insufficient. Provide a graceful unsupported-effect fallback.

- Pointer-responsive perspective tilt and glare use stationary-container measurements, smoothly interpolated movement and natural neutral return. Avoid per-frame React state. Stabilize tilt while editing; disable it for touch and reduced motion.

- Mode switching dissolves content, converges fragments toward the center, adds restrained flare/ripple, swaps content, morphs size, reveals content with a subtle stagger and returns fragments. Target **600–700ms**, with overlapping transitions, duplicate submissions and disappearing-control interaction prevented.

- Support compact login, taller registration, smaller recovery, wider two-column desktop QR and vertically stacked mobile QR. Approximate prototype widths 420px/650px are targets, not fixed requirements. Animate height/width without clipping; allow tall-content scrolling and mobile-keyboard access.

- Preserve modal entrance/dismissal, accessible password toggles, live identifier feedback, country selection, visible focus, submit shimmer, pending/error/status feedback, scanner/countdown and QR refresh/expiry/scanned/approval/confirmed feedback. Reduced motion changes presentation without removing essential status information.

Member authentication uses amber. Separate `/admin/login` reuses the optics with cyan, a restricted-access indicator, **Control Room** heading, admin email/password, MFA boundary and member-return navigation. No admin registration, QR, social sign-in or role picker is approved.

Native dialog semantics, trapped/restored focus, Escape dismissal, labelled forms, keyboard access, screen-reader feedback, adequate contrast, touch targets, inert background and no horizontal overflow are acceptance requirements, not claims proven by CSS alone.

Member validation, verification ownership and required QR states are detailed in [API-CONTRACTS](API-CONTRACTS.md). Do not add Tailwind, shadcn, a new animation library or an additional auth Three.js scene just to follow a reference prompt. Never simplify approved interaction quality to reduce implementation effort.

## Cinema DNA: approved Milestone 03

A dedicated full-screen four-act page uses a minimal header, desktop act sidebar/mobile progress, persistent Back/Continue/Skip, animated central scenes and an editable reveal. Act II contains two scenes, genres then languages/moods, with favourite movies inside an optional disclosure. Act III collects optional runtime, viewing company, editable region and provider preferences. Empty choices yield open discovery, never invented personality or compatibility scores.

Preserve floating glass-ticket artwork, pointer parallax, poster-card hover/selection feedback, real-artwork-derived atmosphere, optional product tour and cinematic completion. Current implementation uses shared pixel sampling, CSS/SVG motion and no new Three.js scene or animation dependency. Poster sizes are w342, genre backdrops w780, atmosphere w1280 and provider logos w92. Real TMDB data is optional; curated welcome art and standard built-in language choices are explicitly labelled fallbacks. Rendered responsiveness, touch, keyboard and reduced-motion behavior still require browser evidence; see [ACCEPTANCE](ACCEPTANCE.md).

## AURA V3: approved Milestone 04

Six top-only navigation links use the supplied liquid lens spring baseline, amber magnified accent layer, exact pill cutout and symmetric highlights. Desktop branding/navigation/actions share a row; constrained widths put navigation in a second top row. There is no bottom navigation. Home layers artwork, fixed readable gradients, manual spotlight controls, restrained shelves and optical Arena/calendar widgets into one cinematic atmosphere.

Clear, Smoked, Frosted and Prism are shared CSS/optical materials. Independently authored Canvas normal fields drive SVG RGB displacement on eligible desktop Chromium surfaces; a three-filter budget, 384px maximum texture axis and 32-entry cache bound work. Dense overlays prioritize a dark Frosted surface. Touch/reduced-motion/constrained/unsupported contexts retain consistent CSS glass. Eligibility is not proof of actual refraction; browser paint remains unverified. DEV-only optical controls are excluded from production.

Ambient colors reuse the shared pixel sampler with a secondary-color extraction and bounded luminance; registered color properties interpolate the atmosphere. Primary actions remain amber and semantic/voting tokens are unchanged. Poster hover lighting is local. Blind Mode omits identifying artwork, text, links and action labels. No runtime animation library or additional Three.js scene was introduced. See [AURA evidence](AURA-V3.md) for reference provenance, fallback and performance limits.

## SHIORI ATLAS: repository presentation

ATLAS follows the owner-selected written specification because no approved screenshot was available. The original [SVG banner](assets/shiori-banner.svg) uses Obsidian/Graphite, restrained amber atmosphere, diagonal translucent panels, SHIORI/amber 栞, the tagline and editorial subtitle. It is self-contained with system-font fallbacks; GitHub Markdown cannot enforce application Poppins. No external font, script, tracking or third-party artwork is embedded.

Seven separate local technology SVG badges wrap naturally in Markdown; React/TypeScript/Vite/Bun/Java/Spring Boot/TMDB are badged with branch context below. PostgreSQL has no badge; its source progress versus integration status is explained in text. Native Markdown links/tables/details and Mermaid provide GitHub-compatible hierarchy without custom JavaScript tabs. The README stays concise; detailed inventories belong in the collapsible map. SVG rendering and GitHub browser rendering remain separate evidence.

After merge bf3dee2, Java/Spring badges describe separate origin/backend source, not an implementation in the frontend checkout. The Java label is **25**, verified from the pinned branch POM at 1f16fe8; source declarations are not runtime/build proof. PostgreSQL/JPA/Flyway progress is now source-confirmed on that branch, while connectivity and integration remain unverified. ATLAS banner, palette, layout and other badges are preserved.
