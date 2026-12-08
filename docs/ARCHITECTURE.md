# Architecture

Frontend milestone snapshot: 2026-12-08; post-merge backend reconciliation: 2026-12-09 at bf3dee2 / origin/backend 1f16fe8. These are source/branch observations, not deployment claims.

## Verified frontend

The [manifest](../frontend/package.json) declares React/React DOM 19.3.1, TypeScript 5.9.3, Vite 7.3.8, React Router 7.18.7, Three.js 0.187.0, React Three Fiber 9.8.2, libphonenumber-js 1.13.18 and Poppins 5.3.1. Bun is the approved workflow; [bun.lock](../frontend/bun.lock) includes current dependencies. Node type definitions 22.20.7 type-check the middleware. The historical npm lock differs from the manifest and is intentionally retained pending team package-manager cleanup. [Repository map](REPOSITORY-MAP.md) owns detailed file responsibilities; [Setup](SETUP.md) owns observed runtime requirements.

| Surface | Current responsibility / source |
|---|---|
| Entry | [main.tsx](../frontend/src/main.tsx): StrictMode, Poppins imports and global CSS |
| Routing | [App.tsx](../frontend/src/App.tsx): BrowserRouter, public shell, URL-derived auth mode and not-found page |
| Public landing | [LandingPage.tsx](../frontend/src/pages/public/LandingPage.tsx): intro, navigation, hero, sections and footer |
| Hero | [HeroScene.tsx](../frontend/src/features/landing/HeroScene.tsx): lazy GlassCanvas, GPU/reduced-motion fallback and visibility lifecycle |
| Rendering | [GlassCanvas.tsx](../frontend/src/features/landing/GlassCanvas.tsx), [GlassPanels.tsx](../frontend/src/features/landing/GlassPanels.tsx), [glass shader](../frontend/src/features/landing/shaders/glass.ts): perspective panels, textures and sampled artwork tint |
| Landing preview | [ArenaDemo.tsx](../frontend/src/features/landing/ArenaDemo.tsx), [arenaDemoModel.ts](../frontend/src/features/landing/arenaDemoModel.ts): local, explicitly simulated room exercise |
| PRISM | [AuthDialog.tsx](../frontend/src/features/auth/AuthDialog.tsx), [AuthGlass.tsx](../frontend/src/features/auth/AuthGlass.tsx), [AuthForm.tsx](../frontend/src/features/auth/AuthForm.tsx), [QrSignIn.tsx](../frontend/src/features/auth/QrSignIn.tsx): shared modal, SVG optics, member/admin forms and QR UI |
| Auth boundary | [auth.types.ts](../frontend/src/features/auth/auth.types.ts), [auth.service.ts](../frontend/src/features/auth/auth.service.ts): typed adapter, unavailable-by-default service and fresh server-session requirement |
| Styling | [theme.css](../frontend/src/styles/theme.css), [global.css](../frontend/src/styles/global.css) and feature stylesheets; no auth-specific Three.js scene |
| AURA application | [AppShell.tsx](../frontend/src/layouts/AppShell.tsx): persistent header, member gate, account context and lazy overlays; [HomePage.tsx](../frontend/src/pages/app/HomePage.tsx): catalogue-backed Home |
| Optical/navigation foundation | [OpticalGlass.tsx](../frontend/src/components/glass/OpticalGlass.tsx), [LiquidGlassTabBar.tsx](../frontend/src/components/navigation/LiquidGlassTabBar.tsx): cached Canvas/SVG enhancement, frosted fallback and native RAF springs |
| Cinema DNA | [OnboardingPage.tsx](../frontend/src/pages/onboarding/OnboardingPage.tsx), [onboarding feature](../frontend/src/features/onboarding/onboarding.types.ts): lazy full-page four-act experience, local preview and session-gated production entry |
| Catalogue | [movieCatalog.ts](../frontend/src/services/movieCatalog/movieCatalog.ts): typed replaceable adapter; [Vite configuration](../frontend/vite.config.ts) / [development proxy](../frontend/dev/tmdbProxy.ts): server-only restricted TMDB v3 access |
| Preference persistence | [onboarding.service.ts](../frontend/src/features/onboarding/onboarding.service.ts): isolated preview storage, injected member adapter, identity rechecks and serialized durable writes |
| Artwork tint | [artworkColor.ts](../frontend/src/utils/artworkColor.ts): shared weighted pixel buckets extracted without changing the landing shader's color conversion |

AdminAuthForm is an export in AuthForm.tsx, not a separate module. That reuse is intentional; admin credentials use a separate service method. Design requirements belong in [DESIGN-SYSTEM](DESIGN-SYSTEM.md), including source/approval discrepancies linked through [ACCEPTANCE](ACCEPTANCE.md).

## Current routes

`/`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/admin/login`, `/onboarding` and `/app/home` are declared in App.tsx. Direct auth mode derives from pathname; location state tracks modal origin. Existing landing stays mounted behind authentication. Cinema DNA is a separate page; DEV-only `/dev/onboarding` previews it without claiming an account session. Production refresh additionally depends on host SPA rewrites, which remain unverified.

Member auth completion uses `/onboarding` for incomplete server sessions and `/app/home` for completed ones; admin destinations remain adapter-owned. AURA V3 replaces the handoff notice with Home inside the persistent `/app` shell. `/app/discover`, `/app/arena`, `/app/social`, `/app/planner` and `/app/library` are honest module boundaries. DEV-only `/dev/app/home` and sibling modules preview the same shell without creating a session; `/dev/optics` compares materials. AuthAdapter's older member destination fields remain for compatibility. No complete non-Home modules were added. [AURA handover](AURA-V3.md) records evidence and integration limits.

## Backend: checkout, branch and target

Post-merge reconciliation of **bf3dee2**: the committed `backend/` directory contains only [its status guide](../backend/README.md). Main-line removal commit `08a9949` is confirmed by Git; its rationale is unconfirmed. No source is restored from historical documentation. The local `main` and remote-tracking refs may differ; these claims are pinned to inspected commits, without a fetch or branch switch.

| Area | Separate origin/backend snapshot at 1f16fe8 | Integration limit |
|---|---|---|
| Foundation | [POM](https://github.com/ZenX-Soumyadeep/shiori/blob/1f16fe8a19f273d78d77e357baf9ef05d77769ee/backend/pom.xml): **Java 25 / Boot 4.2.0**, Maven, MVC, Validation, Actuator | No Java build in this frontend checkout; dependency resolution/build not tested |
| Identity | `auth` controller, Spring Security, BCrypt, username/email lookup and HTTP session/CSRF/logout configuration | Source present on backend branch; PRISM adapter/session contract not wired or validated |
| Persistence | PostgreSQL driver, JPA entity/repository/service, Flyway/PostgreSQL support and V1 users migration | No migration, database/Neon connection or deployment verified |
| Quality/domain | Boot/Security test dependencies and typed errors; no test source found | No backend test pass or security clearance; no Arena/catalogue/planner APIs verified |
| Target remainder | Approved pgvector/Caffeine direction and full domain services | Not implemented in the inspected branch snapshot |

The original ATLAS snapshot described an older Java 21 / Boot 4.0.10 MySQL-configured bootstrap. Preserve that dated record in [ATLAS](ATLAS.md), without treating it as today's checkout or the newer backend branch. Source declarations do not prove working services; [observed API gaps](API-CONTRACTS.md#backend-branch-observations) must be reconciled before production integration.

## Integration boundary

Keep frontend rendering and transient interaction state separate from server authority. Reuse current contracts where they fit; agree transport, persistence, errors and identity semantics before adding a real adapter. New mocks must be isolated and explicitly labelled. Current authentication has no configured backend adapter; current hero artwork is curated local data, not a live trending feed. See [API-CONTRACTS](API-CONTRACTS.md).

## Application flow

```mermaid
flowchart TD
  Landing[Public landing] --> PRISM[PRISM member or separate admin interface]
  PRISM --> Check[Fresh server-confirmed session]
  Check -->|incomplete member| DNA[Cinema DNA load/resume]
  Check -->|complete member| Shell[AURA persistent shell]
  DNA -->|saved completion and fresh session| Shell
  Check -->|administrator| Admin[Adapter-owned admin destination]
  Shell --> Home[Home catalogue and global tools]
  Shell --> Boundaries[Five honest module boundaries]
```

Session checking represents an implemented frontend boundary, not a connected auth server. DEV preview branches are isolated and excluded from production access behavior.

## System architecture

```mermaid
flowchart LR
  subgraph Frontend[React frontend today]
    UI[Landing / PRISM / DNA / AURA] --> Adapters[Auth / preference / account boundaries]
    UI --> Catalog[MovieCatalogAdapter]
    UI --> Optics[CSS / SVG / Canvas optics and artwork palette]
  end
  Catalog -->|development only| Proxy[Vite GET allowlist proxy]
  Proxy --> TMDB[TMDB v3 and image CDN]
  Adapters -. integration pending .-> Spring[Separate backend branch source]
  Catalog -. production adapter pending .-> Spring
  Spring -. connectivity unverified .-> Database[PostgreSQL / JPA / Flyway source]
  Spring -. future .-> Future[pgvector / Caffeine]
```

Java implementation is on the pinned backend branch, not in this checkout. Database connectivity, frontend auth/persistence contracts and deployment rewrites remain unverified. This reconciliation changes documentation only; the earlier ATLAS cleanup remains historical evidence.

Concurrent root work added `neon.ts`, a sample `hello.ts` function, Neon config/env packages, a root npm lock and ignore entries during ATLAS. The source declares Neon auth/realtime/function/bucket/branch settings but is not wired to the React adapters or separate Java implementation. Preserve it as a separate unverified workstream; declarations are not proof of provisioning or an approved switch away from Spring Security. No Neon, database or deployment operation was run by ATLAS or this reconciliation.
