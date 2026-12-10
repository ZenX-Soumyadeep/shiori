# SHIORI 栞

<div align="center">
  <img src="docs/assets/shiori-banner.svg" alt="SHIORI — Your Cinema. Your People." width="100%" />
  <p><strong>A cinematic command centre for choosing one great movie together.</strong><br />Discover · Decide · Connect · Experience</p>

  <p>
    <img src="docs/assets/badge-react.svg" alt="React" />
    <img src="docs/assets/badge-typescript.svg" alt="TypeScript" />
    <img src="docs/assets/badge-vite.svg" alt="Vite" />
    <img src="docs/assets/badge-bun.svg" alt="Bun" />
    <img src="docs/assets/badge-java.svg" alt="Java 25" />
    <img src="docs/assets/badge-spring.svg" alt="Spring Boot" />
    <img src="docs/assets/badge-tmdb.svg" alt="TMDB" />
  </p>

  <p>
    <a href="#overview">Explore SHIORI</a> ·
    <a href="docs/SETUP.md">Start building</a> ·
    <a href="docs/ROADMAP.md">See the roadmap</a> ·
    <a href="backend/README.md">Backend status</a>
  </p>
</div>

<table>
  <tr>
    <td width="25%"><strong>🎞️ PRISM</strong><br /><sub>Identity foundation</sub></td>
    <td width="25%"><strong>🧬 CINEMA DNA</strong><br /><sub>Taste discovery</sub></td>
    <td width="25%"><strong>🌌 AURA</strong><br /><sub>Personal home</sub></td>
    <td width="25%"><strong>🎬 ARENA</strong><br /><sub>Group decisions</sub></td>
  </tr>
  <tr>
    <td>Frontend ready<br /><sub>Backend adapter pending</sub></td>
    <td>Interactive preview<br /><sub>Persistence pending</sub></td>
    <td>Shell and home<br /><sub>Modules in progress</sub></td>
    <td>Product direction<br /><sub>Rooms and ballots next</sub></td>
  </tr>
</table>

> [!NOTE]
> **Now playing:** a React cinematic experience backed by a live Java/Spring Boot service, Neon PostgreSQL and Render deployment.

## The reel in one glance

```mermaid
flowchart LR
  Taste[Your taste] --> DNA[Cinema DNA]
  DNA --> Home[AURA Home]
  Home --> Discover[Discover films]
  Discover --> Arena[Cinema Arena]
  Arena --> Choice[One movie night]
  style Taste fill:#f5b942,color:#111,stroke:#f5b942
  style Choice fill:#36d399,color:#111,stroke:#36d399
```

<details>
<summary><strong>What is live right now?</strong></summary>

<br />

| Layer | State | Evidence |
|---|---|---|
| React experience | ✅ Live | Landing, PRISM UI, Cinema DNA and AURA shell |
| Spring Boot backend | ✅ Live | Java 25, Spring Boot 4.2, Render |
| Neon database | ✅ Live | PostgreSQL with two validated Flyway migrations |
| Base sessions | ✅ Verified | CSRF, login, `/me` and logout checks |
| Browser auth adapter | ⏳ Next | Frontend-to-backend wiring remains |
| Sentinel administration | ⏳ Planned | Admin ID, TOTP, RBAC and audit records |

</details>

<p align="center"><sub>Built for movie nights that feel less like voting and more like an event.</sub></p>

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
