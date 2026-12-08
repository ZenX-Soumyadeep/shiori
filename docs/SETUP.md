# Developer setup

This guide owns repository-wide setup. [Frontend](../frontend/README.md) and [backend](../backend/README.md) guides own their runtime details. Commands use actual scripts/configuration, not an assumed monorepo build.

## Requirements

| Tool | Verified source / local check |
|---|---|
| Bun | Approved manager; 1.4.5 used locally; `frontend/bun.lock` is authoritative |
| Node.js | Installed Vite 7.3.8 declares `^20.19.0 \|\| >=22.12.0`; local checks used 26.13.0. No project engine pin exists. |
| Java | Backend POM targets Java 21; local JDK 21 is available |
| Maven | Backend POM uses Maven; local 3.10.0 is available; no wrapper exists |

No exact Bun/Maven minimum has been approved or pinned. Observed versions are not a guarantee for every platform.

## Frontend installation and checks

```bash
cd frontend
bun install --frozen-lockfile
bun run dev
```

The retained **frontend** `package-lock.json` is historical and differs from its manifest. Do not mix frontend package-manager installs or delete it without coordinated approval. ATLAS adds root documentation scripts; concurrent work also added root Neon dependencies/configuration and a separate root lockfile. Preserve that work without treating it as a connected production service or approved auth replacement. No root install/Neon command is needed for the documentation scripts.

Run `bun run typecheck`, `bun run test` and `bun run build` from `frontend/`. `bun run preview` serves production output with no development catalogue proxy or preview bypass. The Vite terminal reports the actual port; development binds to loopback by default.

## Optional live movie catalogue

Create `frontend/.env.local` locally using the empty names in [the example](../frontend/.env.example). Set `TMDB_API_KEY` to the **TMDB API Read Access Token**, without a `Bearer` prefix. This variable name is retained, but the proxy uses Bearer authorization in a header, not a query-string API key. Never use a `VITE_` prefix.

Restart development after local configuration changes. No token is required for fixture tests. Missing/unauthorized/rate-limited catalogue access produces honest failure states; optional preference collection remains available. Never send credentials through chat or copy real environment contents into documentation.

## Routes and production limitations

| Route | Access |
|---|---|
| `/`, `/login`, `/register`, `/forgot-password`, `/reset-password` | Public landing/auth interfaces |
| `/admin/login` | Separate administrator interface; authority is server-controlled |
| `/onboarding` | Fresh incomplete-member session; completed/admin sessions bypass |
| `/app/home` | Fresh completed-member session; Home inside persistent shell |
| `/app/discover`, `/app/arena`, `/app/social`, `/app/planner`, `/app/library` | Guarded boundaries, not complete modules |
| `/dev/onboarding`, `/dev/app/home`, sibling `/dev/app/*` modules, `/dev/optics` | Development only; no production session is created |

Production needs configured AuthAdapter, OnboardingPreferenceAdapter, MovieCatalogAdapter and account/personal-action adapters. No approved Spring endpoints are implemented here. Host SPA history rewrites remain unverified. See [API Contracts](API-CONTRACTS.md).

## Backend

The [backend guide](../backend/README.md) records Maven startup/test commands and the actual dependency/configuration mismatch. The bootstrap is not an authentication API or working database integration. ATLAS changes none of its implementation or generated output.

## Repository documentation

From the root, with no documentation dependency installation:

```bash
bun run docs:check
bun run docs:test
```

The validator checks relative links/headings, map coverage, disclosure balance and owned SVG safety/structure. It does not validate external websites, optical paint or live services. See [maintenance](README.md#maintenance).
