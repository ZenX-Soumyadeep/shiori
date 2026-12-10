# SHIORI 栞

> **Your Cinema. Your People.**

![SHIORI 栞. Your Cinema. Your People. A collaborative cinema experience.](docs/assets/shiori-banner.svg)

![React](docs/assets/badge-react.svg) ![TypeScript](docs/assets/badge-typescript.svg) ![Vite](docs/assets/badge-vite.svg) ![Bun](docs/assets/badge-bun.svg) ![Java 25, backend branch](docs/assets/badge-java.svg) ![Spring Boot](docs/assets/badge-spring.svg) ![TMDB](docs/assets/badge-tmdb.svg)

**[Overview](#overview) · [Architecture](#architecture) · [Structure](#structure) · [Setup](#setup) · [Roadmap](#roadmap) · [Team](#team)**

[Getting started](docs/SETUP.md) · [Documentation](docs/README.md) · [Development roadmap](docs/ROADMAP.md)

> [!NOTE]
> **Now playing:** a cinematic React experience backed by a live Java/Spring Boot service, Neon PostgreSQL and Render deployment.
>
> **Frontend:** visual experience ready · **Backend foundation:** live · **Browser authentication adapter:** next integration milestone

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
| **PRISM** | Optical glass member and administrator authentication | Frontend interfaces plus a deployed backend session-auth foundation; frontend adapter, OTP and Sentinel admin integration pending |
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
Three.js and React Three Fiber power the public hero; application optics use native CSS, SVG, Canvas and RAF.

**Backend:** this checkout contains the current **Java 25 / Spring Boot 4.2.0** implementation with PostgreSQL/JPA, Flyway, Spring Security and Actuator. Its current deployment uses Neon PostgreSQL and Render; see the [backend status](backend/README.md).

**Production direction:** Spring Security and Neon PostgreSQL with Flyway. Base backend connectivity, migrations and session authentication are verified; frontend authentication wiring, OTP, TOTP and Sentinel administration remain planned work.

See [current and target architecture](docs/ARCHITECTURE.md) and [API boundaries](docs/API-CONTRACTS.md).

## Structure

| Location | Responsibility |
|---|---|
| [frontend/](frontend/README.md) | Landing, PRISM, Cinema DNA, AURA, catalogue adapter and automated tests |
| [backend/](backend/README.md) | Java/Spring Boot API, security configuration, PostgreSQL migrations, tests and deployment status |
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

Backend checks run separately:

```bash
cd backend
mvn test
```

The application works with honest catalogue-unavailable states when no TMDB token is configured.
For live development data, configure `TMDB_API_KEY` locally as documented in [the frontend guide](frontend/README.md#local-catalogue-configuration).
Never give that variable a `VITE_` prefix or commit its value.

| Local development path | Experience |
|---|---|
| `/` | Public landing |
| `/login`, `/register`, `/admin/login` | PRISM member/administrator interfaces |
| `/dev/onboarding` | Isolated Cinema DNA preview |
| `/dev/app/home` | Isolated AURA preview |
| `/dev/optics` | Optical material playground |

Development previews are excluded from production routing. Real `/onboarding` and `/app/*` access requires server-confirmed member state.
The frontend authentication adapter is not configured yet, so running the frontend alone does not create a real authenticated session.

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

Base backend authentication, account persistence, Neon connectivity and production deployment are complete for the current foundation.
Frontend adapter wiring, email OTP, Sentinel Admin ID + Password + TOTP, role permissions and production catalogue integration remain planned work.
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
