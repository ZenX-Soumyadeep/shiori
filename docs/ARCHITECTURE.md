# Architecture

## Admin security

The approved full-stack admin security task adds a dedicated JDBC administrative realm beside unchanged member JPA/security. SUPER_ADMIN/MODERATOR accounts, encrypted TOTP, hashed single-use invitations/challenges/recovery codes and opaque administrative sessions are additive in V2. Legacy users/ADMIN records are retained without elevation. An ordered default-deny Spring chain ignores the member SecurityContext; current account/MFA/version/expiry checks create a request-only admin principal. The separate HttpOnly cookie and synchronizer CSRF context avoid privilege inheritance. [admin security](ADMIN-SECURITY.md) owns exact API/schema/provisioning and isolated PostgreSQL/real HTTP evidence.

`/admin/login`, `/admin/enroll` and `/admin/recover` provide Administrator Authentication through the shared matte dialog; `/admin/dashboard` is a lazy, server-verified Admin Dashboard with overview, administrator, security and audit pages. A dedicated adapter calls the implemented `/api/admin` namespace, with fixed development proxying. The member Spring adapter is configured before React renders and uses the server session contract; actual browser acceptance remains pending. The administrator security work does not redesign the Landing Page, Interactive Movie Gallery, Liquid Glass Navigation, User Dashboard or User Preferences. Historical backend absence/integration observations below remain dated evidence, not current administrator security status.

Frontend milestone snapshot: 2026-12-08; post-merge backend reconciliation: 2026-12-09 at bf3dee2 / origin/backend 1f16fe8. These are source/branch observations, not deployment claims.

Frontend update record, 2026-12-10: the current owner-created integration checkout is 14435fd and already contains backend source. Earlier backend absence statements below describe their pinned historical snapshot. That frontend update left the backend implementation and all service contracts unchanged; the [current inventory](REPOSITORY-MAP.md#backend) distinguishes both states.

## Verified frontend

The latest frontend team's current React project, supplied in the principal's designated source folder, is the sole visual and motion authority. Its `frontend/` subtree is integrated directly; the team's `.git`, environment files, captures, generated outputs and backend were not copied. Direct source identity, hashes and exact retained test differences are in [Latest frontend integration](FRONTEND-RESTORATION.md).

The active [LandingPage](../frontend/src/pages/public/LandingPage.tsx) composes the team's `IntroLoader`, `CinemaLanding`, theatre `Entrance`, `Interior` and `Navbar`, with the submitted Grid Motion, theatre assets and responsive styles. The authenticated [HomePage](../frontend/src/pages/app/HomePage.tsx), [AppShell](../frontend/src/layouts/AppShell.tsx), shared `MotionProvider`, Home V6 and quick actions are integrated from the same submission. No replacement artwork or animation was created.

The active `App.tsx`, auth adapters, account/session services, catalogue and onboarding persistence boundaries retain the server-integrated route/API behavior. Those integrations do not select a different visual implementation. Administrator authentication and dashboard behavior remain server-backed. The team's motion and preview modules are active parts of the submitted frontend.

| Surface | Current responsibility / source |
|---|---|
| Routes and authentication | [App.tsx](../frontend/src/App.tsx) keeps the authenticated, onboarding, administrator and development route boundaries; [PublicShell](../frontend/src/pages/public/PublicShell.tsx) retains the original auth dialog over the original Landing Page. |
| Public Landing Page | [LandingPage.tsx](../frontend/src/pages/public/LandingPage.tsx) uses the current team's `CinemaLanding`, `Navbar`, `Entrance`, `Interior` and `IntroLoader`. |
| Theatre and animation | Current team's cinema projection, Grid Motion, theatre assets, shared motion lifecycle and reduced-motion implementations remain intact. |
| Authenticated Home | [HomePage.tsx](../frontend/src/pages/app/HomePage.tsx) contains the connected Home design and uses existing member/catalogue service boundaries. |
| Member session | [AppShell.tsx](../frontend/src/layouts/AppShell.tsx), [auth.service.ts](../frontend/src/features/auth/auth.service.ts), and [springAuthAdapter.ts](../frontend/src/features/auth/springAuthAdapter.ts) retain server-confirmed sessions and existing Spring API contracts. |
| Onboarding | [OnboardingPage.tsx](../frontend/src/pages/onboarding/OnboardingPage.tsx) uses the current team transition implementation and retains the injected persistence/session boundary. |
| Administrator | Existing [AdminRoute](../frontend/src/features/admin/AdminRoute.tsx), [AdminAuth](../frontend/src/features/admin/AdminAuth.tsx), and server-backed dashboard remain intact. |
| Runtime and dependencies | [package.json](../frontend/package.json), [bun.lock](../frontend/bun.lock) and [Vite config](../frontend/vite.config.ts) match the team's frontend submission. |

Earlier component implementations remain dated history. The current source folder is authoritative for frontend presentation; this local integration does not publish or deploy.

## Backend: current integration checkout

This checkout contains the restored Java source under `backend/`, including member authentication and the separate `com.shiori.admin` security package. Flyway V1–V5 provide member identity/terms, onboarding status and the separate administrator schema; V6 stores validated member preferences as JSONB; V7 adds hashed member-auth throttles and single-use Turnstile token fingerprints; V8 prevents duplicate Gmail mailbox aliases while preserving existing accounts. The authenticated onboarding API derives the account ID from the server principal and commits preference completion with the users flag transactionally. Member login/registration verify Turnstile server-side; abuse controls use PostgreSQL and the trusted Worker client-IP header. [Backend README](../backend/README.md) owns the current source map and safe commands.

Source inspection does not prove a connected database, live server, production profile, deployed migration or working member browser session. The admin frontend adapter is wired to the implemented `/api/admin` source boundary; production routing and browser acceptance remain unverified. Earlier backend-absent and origin/backend snapshots remain dated history in [Repository handover](REPOSITORY-HANDOVER.md) and [Acceptance](ACCEPTANCE.md).

## Integration boundary

Keep frontend rendering and transient interaction state separate from server authority. The configured member adapter uses `/api/auth` with CSRF-protected mutations and validates `/api/auth/me` before routing. Native passkey browser support is implemented in the frontend, but WebAuthn server operations, OAuth and member recovery remain unavailable. New mocks must be isolated and explicitly labelled. The current Landing Page artwork uses the existing movie catalogue service when available and supplied illustrative fallbacks otherwise; production delivery and non-movie catalogue support remain unverified or unsupported. See [API-CONTRACTS](API-CONTRACTS.md).

## Application flow

```mermaid
flowchart TD
  Landing[Landing Page] --> UserAuth[User Authentication]
  Landing --> AdminAuth[Administrator Authentication]
  UserAuth --> Check[Fresh server-confirmed session]
  Check -->|incomplete member| Preferences[User Preferences load/resume]
  Check -->|complete member| Shell[User Dashboard persistent shell]
  Preferences -->|saved completion and fresh session| Shell
  AdminAuth -->|server-confirmed administrator| Admin[Admin Dashboard]
  Shell --> Home[Home catalogue and global tools]
  Shell --> Boundaries[Five honest module boundaries]
```

Member session checking is connected to the local Spring `/api/auth` source; a running service, browser journey, shared database and production deployment remain unverified. DEV preview branches are isolated and excluded from production access behavior.

## System architecture

```mermaid
flowchart LR
  subgraph Frontend[React frontend today]
    UI[Landing Page / User Authentication / Administrator Authentication / User Preferences / User Dashboard / Admin Dashboard] --> Adapters[Auth / preference / account boundaries]
    UI --> Catalog[MovieCatalogAdapter]
    UI --> Optics[CSS / SVG / Canvas optics and artwork palette]
  end
  Catalog -->|development only| Proxy[Vite GET allowlist proxy]
  Proxy --> TMDB[TMDB v3 and image CDN]
  Adapters --> Spring[Local Spring backend source]
  Catalog -. production catalogue integration pending .-> Spring
  Spring -. connectivity unverified .-> Database[PostgreSQL / JPA / Flyway source]
  Spring -. future .-> Future[pgvector / Caffeine]
```

The member authentication adapter is configured against the local Spring source. Database connectivity, browser acceptance, production catalogue delivery and deployment rewrites remain unverified. Personal account and movie-action persistence remains a separate unconnected boundary.

Historical concurrent root work added `neon.ts` and `hello.ts`, plus Neon config/env packages and a root npm lock. It was not wired to the React adapters or the Java backend. The original source is retained in the existing local recovery archive; the active project removes the experiment and its dependencies. No Neon, database or deployment operation was run.
