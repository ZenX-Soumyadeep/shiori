![SHIORI 栞. Your Cinema. Your People. A collaborative cinema experience.](docs/assets/shiori-banner.svg)

![React](docs/assets/badge-react.svg) ![TypeScript](docs/assets/badge-typescript.svg) ![Vite](docs/assets/badge-vite.svg) ![Bun](docs/assets/badge-bun.svg) ![Java 25, backend branch](docs/assets/badge-java.svg) ![Spring Boot](docs/assets/badge-spring.svg) ![TMDB](docs/assets/badge-tmdb.svg)

**[Overview](#overview) · [Architecture](#architecture) · [Structure](#structure) · [Setup](#setup) · [Roadmap](#roadmap) · [Team](#team)**

[Getting started](docs/SETUP.md) · [Documentation](docs/README.md) · [Development roadmap](docs/ROADMAP.md)

## Overview

### Different tastes. One great movie.

Movie night should begin with anticipation, not an endless search for something everyone will watch.
SHIORI brings individual taste and shared decisions into one collaborative cinema experience.
Discover films, understand your preferences and work toward a movie choice your people can share.

**Discover · Decide · Connect · Experience**

Developed as a final-year college project, SHIORI combines a cinematic frontend with a planned backend-authoritative collaboration system.
The implemented frontend and future product capabilities are deliberately distinguished throughout this repository.

## Core experiences

| Experience | Purpose | Current scope |
|---|---|---|
| **PRISM V3 / SENTINEL** | Obsidian Matte member access and separate administrative authentication | Member integration pending; dedicated password/TOTP administrator realm verified in isolated PostgreSQL, production acceptance pending |
| **Cinema DNA** | Four-act, preference-driven onboarding | Implemented frontend, optional live TMDB exploration and deterministic reveal; account persistence pending |
| **AURA** | Cinematic application shell and personalized Home | Six top navigation destinations, Home, search, movie details and optical materials; five full modules remain boundaries |
| **Cinema Arena** | Collective movie selection | Isolated landing demonstration and app entry point; production rooms, ballots and consensus are not implemented |

The public landing includes a cinematic intro and an interactive three-dimensional movie-artwork ribbon.
Personal Like/Dislike/Wishlist/Watched interfaces remain separate from Arena voting.
Development preview actions never establish an authenticated session or claim account persistence.

## Architecture

```mermaid
flowchart LR
  Public[Public landing and PRISM] --> Gate[Server-confirmed member boundary]
  Gate -->|incomplete member| DNA[Cinema DNA]
  Gate -->|complete member| AURA
  DNA --> AURA[AURA shell and Home]
  AURA --> Catalog[Typed movie catalogue]
  Catalog --> Dev[Development-only TMDB proxy]
```

**Frontend:** React, TypeScript, Vite, Bun, React Router, Poppins and centralized CSS tokens.
The public hero uses a perspective-curved Phantom grid and Nimbus Waterline shader; legacy Three.js/R3F visuals remain DEV-only. Application optics use native CSS, SVG, Canvas and RAF.

**This checkout:** frontend implementation and owner-merged backend source at integration commit 14435fd, with SENTINEL changes in the working tree. **Java 25 / Spring Boot 4.2.0**, PostgreSQL/JPA and Flyway are verified locally; administrative authentication passes isolated database/HTTP tests, not production acceptance.
**Historical separate backend snapshot:** `origin/backend` at `1f16fe8` records earlier member session-authentication source; [backend documentation](backend/README.md) preserves branch evidence.

**Production direction:** Spring Security and Neon PostgreSQL with pgvector, Flyway and Caffeine.
The backend branch contains part of that direction; production connectivity and React integration remain unverified. Main's backend removal at `08a9949` has an unconfirmed rationale. See [branch status](backend/README.md).

See [current and target architecture](docs/ARCHITECTURE.md) and [API boundaries](docs/API-CONTRACTS.md).

## Structure

| Location | Responsibility |
|---|---|
| [frontend/](frontend/README.md) | Landing, PRISM, Cinema DNA, AURA, catalogue adapter and automated tests |
| [backend/](backend/README.md) | Owner-merged backend source; historical branch evidence and integration gaps |
| [docs/](docs/README.md) | Product specifications, design system, decisions, setup and evidence |
| [scripts/](scripts/check-docs.ts) | Dependency-free documentation link, source-inventory and SVG checks |

The expandable [repository map](docs/REPOSITORY-MAP.md) explains important source files and nested directories.
Generated output, dependency caches and private environment files are excluded from that map.

## Setup

Use Bun for frontend dependencies. The current verified runtime and platform requirements are in [Setup](docs/SETUP.md).

```bash
cd frontend
bun install --frozen-lockfile
bun run dev
```

The application works with honest catalogue-unavailable states when no TMDB token is configured.
For live development data, configure `TMDB_API_KEY` locally as documented in [the frontend guide](frontend/README.md#local-catalogue-configuration).
Never give that variable a `VITE_` prefix or commit its value.

| Local development path | Experience |
|---|---|
| `/` | Public landing |
| `/login`, `/register`, `/admin/login` | PRISM member access and SENTINEL administrator credentials/MFA |
| `/admin/control-room` | Minimal server-verified administrative boundary |
| `/dev/onboarding` | Isolated Cinema DNA preview |
| `/dev/app/home` | Isolated AURA preview |
| `/dev/optics` | Optical material playground |
| `/dev/eclipse` | Splash/gallery/dither and non-authenticating PRISM V3 previews |

Development previews are excluded from production routing. Real `/onboarding` and `/app/*` access requires server-confirmed member state.
Backend prerequisites/validation limits are [documented separately](backend/README.md); running the frontend alone does not provide authentication. [SENTINEL](docs/SENTINEL.md) documents the real administrative integration and safe provisioning requirements. [ECLIPSE R02](docs/ECLIPSE-R02.md) records the supplied-source landing upgrade; [R01](docs/ECLIPSE.md) retains the matte-auth evidence. Browser acceptance remains explicitly unverified.

### Validate a change

From `frontend/`:

```bash
bun run typecheck
bun run test
bun run build
```

From the repository root:

```bash
bun run docs:check
bun run docs:test
```

## Roadmap

Landing, PRISM, Cinema DNA and AURA frontend milestones are implemented, with acceptance provenance recorded individually.
The frontend owner reported checking AURA's visual direction; independent device, browser, security and production verification remain separate.
Cinema DNA's outstanding browser acceptance has not been silently closed.

Member authentication, account preferences and production catalogue integration remain backend work. SENTINEL administrative authentication is implemented and isolated-test verified; deployment configuration, authorized migration/provisioning and browser acceptance remain pending.
Full Discover, Cinema Arena, Social, Planner and Library features require their own approved milestones.
Membership plans and production Arena ranking/acceptance/tie rules remain unresolved.

[Roadmap](docs/ROADMAP.md) · [Acceptance evidence](docs/ACCEPTANCE.md) · [Decisions](docs/DECISIONS.md) · [Changelog](CHANGELOG.md)

## Team

Shreejit Mondal · Rohit Chatterjee · Soumyadeep Santra · Samriddha Dey

See [Contributing](CONTRIBUTING.md) for setup, ownership, review expectations and proposed team conventions.
Implementation agents follow [AGENTS.md](AGENTS.md); repository owners perform Git write operations manually.

## Attribution and licensing

This product uses the TMDB API but is not endorsed or certified by TMDB.
Regional availability data is provided by JustWatch via TMDB. Listings may change; SHIORI does not host, distribute or stream movies.
Payments in the academic scope are simulated; no real financial integration is implied.

The README banner and badges are original, repository-hosted static SVGs with no external resources or tracking.
Reference-component, font, artwork and redistribution obligations are recorded in [third-party notices](frontend/THIRD_PARTY_NOTICES.md).
The team has not selected a project licence; ATLAS does not grant licensing clearance or add a code-of-conduct policy.
