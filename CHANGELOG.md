# Changelog

No formal project release has been recorded. This file starts with the current working tree; it does not invent historical versions or release dates.

## Unreleased

### Added

- SHIORI ATLAS product README, original local SVG banner/badges, documentation hub, setup/frontend/backend guides and expandable repository map.
- Native PR template, third-party publication-review record and dependency-free documentation validation with negative fixtures.
- Persistent knowledge-maintenance and honest acceptance rules for future approved milestones.

### Changed

- Reconciled documentation after owner merge bf3dee2: absent local backend implementation is distinguished from pinned origin/backend 1f16fe8 (Java 25 / Boot 4.2.0, PostgreSQL/session-auth source); replaced stale local source links, retained Samriddha Dey and recorded committed artwork/fallback limitations. No backend or frontend application source restored or modified.

- Condensed the contributor handbook while preserving useful team/issue/review guidance; unverified automation and new conventions are explicitly labelled.
- Reconciled documentation with the actual AURA shell, catalogue, incomplete Spring Boot bootstrap and legacy database configuration.

### Removed

- Unreferenced pre-AURA `MemberHomeBoundary` export from the onboarding page; live routes use the existing guarded AppShell. No existing file, adapter, preview, fallback, dependency or backend implementation was removed.

### Existing milestone scope retained

The working tree already contained the public landing, PRISM, Cinema DNA and AURA implementations before ATLAS. Their evidence belongs in [Acceptance](docs/ACCEPTANCE.md) and the [Roadmap](docs/ROADMAP.md), not fabricated releases here. Backend integration, Cinema DNA browser acceptance, independent AURA browser/device verification and licensing remain pending. The owner reported checking AURA; this does not close those other tracks.
