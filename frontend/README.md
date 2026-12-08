# SHIORI frontend

React/TypeScript/Vite implements the landing, PRISM UI, Cinema DNA and AURA shell/Home. Bun is the manager. Poppins/theme tokens, CSS/SVG/Canvas optics and a lazy Three.js/React Three Fiber hero share the design language.

[Setup](../docs/SETUP.md) · [Architecture](../docs/ARCHITECTURE.md) · [Design system](../docs/DESIGN-SYSTEM.md) · [Source map](../docs/REPOSITORY-MAP.md#frontend)

## Runtime and installation

Bun 1.4.5 and Node 26.13.0 were used locally. Installed Vite declares Node `^20.19.0 || >=22.12.0`; no engine pin exists. Use [package.json](package.json) and [bun.lock](bun.lock); the npm lock is retained but historical.

From this directory:

```bash
bun install --frozen-lockfile
bun run dev
bun run typecheck
bun run test
bun run build
bun run preview
```

`dev` starts Vite; `typecheck` runs strict `tsc --noEmit`; `test` runs [the Bun suite](tests); `build` type-checks then creates `dist`; `preview` serves that output. Development and production preview are alternatives, not one required long-running sequence. Do not commit generated output/dependencies.

## Structure and routes

| Area | Architectural purpose |
|---|---|
| [src/App.tsx](src/App.tsx) | Router, public auth shell, lazy onboarding and nested application shell |
| [src/features](src/features) | Landing, authentication, onboarding, Home, app services, search and artwork theme |
| [src/components](src/components) | Reusable navigation, optical materials, movies and PaneButton |
| [src/layouts/AppShell.tsx](src/layouts/AppShell.tsx) | Persistent top navigation, session gate and lazy global overlays |
| [dev/tmdbProxy.ts](dev/tmdbProxy.ts) | Restricted development server middleware, never imported by client source |

DEV previews: `/dev/onboarding`, `/dev/app/home` with six module destinations, and `/dev/optics`. Public member/admin and recovery routes are described in [Setup](../docs/SETUP.md#routes-and-production-limitations). Production `/onboarding` and `/app/*` require server-confirmed member state. Preview routes/storage cannot create a session.

## Local catalogue configuration

The empty [example](.env.example) names only `TMDB_API_KEY`. Configure it exclusively in an ignored local environment file as described in [Setup](../docs/SETUP.md#optional-live-movie-catalogue). The value is a **TMDB API Read Access Token**, with no `Bearer` or `VITE_` prefix. Never commit, print or send it through chat.

[vite.config.ts](vite.config.ts) loads it only on the development serve path. Browser requests go to `/__dev/catalog`; the server adds an Authorization header to fixed-origin TMDB v3 GETs. The proxy validates paths/parameters and sanitizes responses, with bounded caching/retries and adult suppression. It is absent from production builds and the preview server.

Missing data/configuration remains an error or optional-content fallback, never a fabricated live response. TMDB/JustWatch attribution is preserved in the UI and [notices](THIRD_PARTY_NOTICES.md). SHIORI does not stream movies.

## Boundaries and tests

AuthAdapter starts unconfigured. Identity, email/phone ownership, QR approval, OAuth, recovery and admin authorization require backend integration. Cinema DNA separates drafts from user-scoped saved preferences. AURA actions require durable acknowledgements; DEV actions are temporary and independent of Arena ballots.

Tests cover preference state, account/write ordering, catalogue mapping/errors, proxy restrictions, physics/handler lifecycle, palette/geometry and static markup. They do not prove browser focus, touch, optical rendering or smoothness. See [Acceptance](../docs/ACCEPTANCE.md).

Onboarding selection cards and app details cards have different semantics; similar names do not justify merging them. Retain the feature architecture unless an approved milestone requires a change.
