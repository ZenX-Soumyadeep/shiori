# Architecture

Source snapshot: 2026-12-08. These are inspected declarations and code boundaries, not claims that services have been deployed.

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

## Backend: inspected versus approved direction

| Area | Source-confirmed now | Approved direction / not implemented here |
|---|---|---|
| Foundation | [pom.xml](../backend/pom.xml): Java 21, Spring Boot 4.0.10, Maven, Web MVC, Actuator and Validation | Java/Spring Boot application APIs |
| Application | [ShioriApplication.java](../backend/src/main/java/com/shiori/ShioriApplication.java): bootstrap entry; no application controllers/services found in backend/src | Authoritative domain services and security |
| Identity/security | No Spring Security dependency or auth implementation found in the inspected backend | Spring Security member/admin identity, sessions and MFA |
| Data/platform | No PostgreSQL driver, Flyway, Caffeine or database/migration implementation found | Neon PostgreSQL, pgvector, Flyway and Caffeine |

The inspected application properties still declare legacy MySQL datasource/JPA settings and an environment password placeholder. The POM has no JDBC/JPA starter or database driver; configuration does not prove a connection. ATLAS documents the discrepancy in [the backend guide](../backend/README.md) without changing any backend implementation. Generated target classes are not evidence of operational services.

No backend build, database connection, provisioned Neon project or runtime endpoint was verified. Dependency absence is not evidence that an external service does not exist. Existing MySQL documentation is historical; the direction change is recorded in [DECISIONS](DECISIONS.md).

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
  Adapters -. production contract pending .-> Spring[Spring Boot service direction]
  Catalog -. production adapter pending .-> Spring
  Spring -. not implemented .-> Database[Neon PostgreSQL / pgvector / Flyway / Caffeine]
```

The actual Java bootstrap is separate from the dashed target services. Database integration, auth/persistence, HTTP contracts and deployment rewrites remain unverified. ATLAS adds only repository documentation/tools and removes one unused pre-AURA page export; it performs no application reorganization or backend refactor.

Concurrent root work added `neon.ts`, a sample `hello.ts` function, Neon config/env packages, a root npm lock and ignore entries during ATLAS. The source declares Neon auth/realtime/function/bucket/branch settings but is not wired to the existing React adapters or Java bootstrap. Preserve it as a separate unverified workstream; declarations are not proof of provisioning or an approved switch away from Spring Security. ATLAS ran no Neon, database or deployment operation.
